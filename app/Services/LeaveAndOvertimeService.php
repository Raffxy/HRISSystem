<?php

namespace App\Services;

use App\Enums\ApprovalStatus;
use App\Enums\AttendanceStatus;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\OvertimeRequest;
use App\Models\SystemSetting;
use App\Models\User;
use App\Notifications\RequestStatusNotification;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LeaveAndOvertimeService
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function submitLeave(
        Employee $employee,
        LeaveType $leaveType,
        string $startDate,
        string $endDate,
        string $reason,
        ?string $attachmentPath = null,
        ?Request $request = null,
    ): LeaveRequest {
        $start = Carbon::parse($startDate)->startOfDay();
        $end = Carbon::parse($endDate)->startOfDay();
        $totalDays = (int) $start->diffInDays($end) + 1;

        if ($leaveType->deducts_annual_quota && $employee->remainingAnnualLeave() < $totalDays) {
            throw ValidationException::withMessages([
                'start_date' => "Sisa kuota cuti tahunan Anda ({$employee->remainingAnnualLeave()} hari) tidak mencukupi untuk {$totalDays} hari.",
            ]);
        }

        $overlapExists = LeaveRequest::query()
            ->where('employee_id', $employee->id)
            ->whereIn('status', [ApprovalStatus::Pending->value, ApprovalStatus::Approved->value])
            ->whereDate('start_date', '<=', $end->toDateString())
            ->whereDate('end_date', '>=', $start->toDateString())
            ->exists();

        if ($overlapExists) {
            throw ValidationException::withMessages([
                'start_date' => 'Terdapat pengajuan cuti/izin yang tumpang tindih pada rentang tanggal tersebut.',
            ]);
        }

        $leave = LeaveRequest::query()->create([
            'employee_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
            'start_date' => $start->toDateString(),
            'end_date' => $end->toDateString(),
            'total_days' => $totalDays,
            'reason' => $reason,
            'attachment_path' => $attachmentPath,
            'status' => ApprovalStatus::Pending,
        ]);

        $this->auditLogger->log('leave.submitted', $leave, null, ['total_days' => $totalDays, 'leave_type' => $leaveType->code], $request);

        return $leave;
    }

    public function decideLeave(
        LeaveRequest $leaveRequest,
        User $approver,
        string $decision,
        ?string $rejectionReason = null,
        ?Request $request = null,
    ): LeaveRequest {
        return DB::transaction(function () use ($leaveRequest, $approver, $decision, $rejectionReason, $request): LeaveRequest {
            $locked = LeaveRequest::query()->with(['employee.user', 'leaveType'])->lockForUpdate()->findOrFail($leaveRequest->id);

            if ($locked->status !== ApprovalStatus::Pending) {
                throw ValidationException::withMessages([
                    'status' => 'Pengajuan cuti/izin ini sudah diproses sebelumnya.',
                ]);
            }

            $employee = Employee::query()->lockForUpdate()->findOrFail($locked->employee_id);
            $newStatus = $decision === 'approved' ? ApprovalStatus::Approved : ApprovalStatus::Rejected;

            if ($newStatus === ApprovalStatus::Approved) {
                if ($locked->leaveType->deducts_annual_quota) {
                    if ($employee->remainingAnnualLeave() < $locked->total_days) {
                        throw ValidationException::withMessages([
                            'status' => 'Sisa kuota cuti tahunan karyawan tidak mencukupi.',
                        ]);
                    }
                    $employee->increment('annual_leave_used', $locked->total_days);
                }

                $attendanceStatus = match ($locked->leaveType->code) {
                    'SAKIT' => AttendanceStatus::Sick,
                    'IZIN_PRIBADI' => AttendanceStatus::Permit,
                    default => AttendanceStatus::Leave,
                };

                foreach (CarbonPeriod::create($locked->start_date, $locked->end_date) as $date) {
                    Attendance::query()->updateOrCreate(
                        [
                            'employee_id' => $employee->id,
                            'attendance_date' => $date->toDateString(),
                        ],
                        [
                            'office_location_id' => $employee->office_location_id,
                            'work_schedule_id' => $employee->work_schedule_id,
                            'status' => $attendanceStatus,
                            'notes' => "{$locked->leaveType->name}: {$locked->reason}",
                        ]
                    );
                }
            }

            $locked->update([
                'status' => $newStatus,
                'approver_id' => $approver->id,
                'approved_at' => now(),
                'rejection_reason' => $newStatus === ApprovalStatus::Rejected ? $rejectionReason : null,
            ]);

            $this->auditLogger->log(
                "leave.{$newStatus->value}",
                $locked,
                ['status' => ApprovalStatus::Pending->value],
                ['status' => $newStatus->value, 'total_days' => $locked->total_days],
                $request
            );

            DB::afterCommit(function () use ($employee, $locked, $newStatus): void {
                $employee->user?->notify(new RequestStatusNotification(
                    title: $newStatus === ApprovalStatus::Approved ? 'Pengajuan Cuti Disetujui' : 'Pengajuan Cuti Ditolak',
                    message: "Pengajuan {$locked->leaveType->name} ({$locked->total_days} hari) Anda telah {$newStatus->label()}.",
                    category: 'leave',
                    actionUrl: route('ess.leaves.index'),
                ));
            });

            return $locked;
        });
    }

    public function decideOvertime(
        OvertimeRequest $overtimeRequest,
        User $approver,
        string $decision,
        ?string $rejectionReason = null,
        ?Request $request = null,
    ): OvertimeRequest {
        return DB::transaction(function () use ($overtimeRequest, $approver, $decision, $rejectionReason, $request): OvertimeRequest {
            $locked = OvertimeRequest::query()->with('employee.user')->lockForUpdate()->findOrFail($overtimeRequest->id);

            if ($locked->status !== ApprovalStatus::Pending) {
                throw ValidationException::withMessages([
                    'status' => 'Pengajuan lembur ini sudah diproses sebelumnya.',
                ]);
            }

            $newStatus = $decision === 'approved' ? ApprovalStatus::Approved : ApprovalStatus::Rejected;
            $hourlyRate = null;
            $overtimePay = null;

            if ($newStatus === ApprovalStatus::Approved) {
                $divider = max(1, (int) SystemSetting::getValue('overtime_hourly_divider', 173));
                $multiplier = (float) SystemSetting::getValue('overtime_multiplier', 1.5);
                $monthlyWage = (float) $locked->employee->base_salary + (float) $locked->employee->fixed_allowance;
                $hourlyRate = round(($monthlyWage / $divider) * $multiplier, 2);
                $overtimePay = round($hourlyRate * ($locked->duration_minutes / 60), 2);
            }

            $locked->update([
                'status' => $newStatus,
                'approver_id' => $approver->id,
                'approved_at' => now(),
                'hourly_rate' => $hourlyRate,
                'overtime_pay' => $overtimePay,
                'rejection_reason' => $newStatus === ApprovalStatus::Rejected ? $rejectionReason : null,
            ]);

            $this->auditLogger->log(
                "overtime.{$newStatus->value}",
                $locked,
                ['status' => ApprovalStatus::Pending->value],
                ['status' => $newStatus->value, 'overtime_pay' => $overtimePay],
                $request
            );

            DB::afterCommit(function () use ($locked, $newStatus): void {
                $locked->employee->user?->notify(new RequestStatusNotification(
                    title: $newStatus === ApprovalStatus::Approved ? 'Pengajuan Lembur Disetujui' : 'Pengajuan Lembur Ditolak',
                    message: "Pengajuan lembur tanggal {$locked->overtime_date->format('d/m/Y')} telah {$newStatus->label()}.",
                    category: 'overtime',
                    actionUrl: route('ess.overtimes.index'),
                ));
            });

            return $locked;
        });
    }
}
