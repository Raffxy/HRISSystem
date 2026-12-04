<?php

namespace App\Services;

use App\Enums\ApprovalStatus;
use App\Enums\AttendanceStatus;
use App\Enums\PayrollRunStatus;
use App\Jobs\GeneratePayslipPdfJob;
use App\Models\Attendance;
use App\Models\CashAdvanceInstallment;
use App\Models\Employee;
use App\Models\OvertimeRequest;
use App\Models\PayrollRun;
use App\Models\Payslip;
use App\Models\Reimbursement;
use App\Models\SystemSetting;
use App\Models\User;
use App\Notifications\RequestStatusNotification;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PayrollCalculatorService
{
    public function __construct(
        private readonly Pph21Calculator $pph21Calculator,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function calculateRun(PayrollRun $run, User $actor, ?Request $request = null): PayrollRun
    {
        if (in_array($run->status, [PayrollRunStatus::Paid, PayrollRunStatus::Cancelled], true)) {
            throw ValidationException::withMessages([
                'status' => 'Payroll run yang sudah dibayar atau dibatalkan tidak dapat dihitung ulang.',
            ]);
        }

        return DB::transaction(function () use ($run, $actor, $request): PayrollRun {
            $lockedRun = PayrollRun::query()->lockForUpdate()->findOrFail($run->id);

            $latePenaltyPerOccurrence = (float) SystemSetting::getValue('late_penalty_per_occurrence', 50000);
            $bpjsKesEmpRate = (float) SystemSetting::getValue('bpjs_kesehatan_employee_rate', 1) / 100;
            $bpjsKesCompRate = (float) SystemSetting::getValue('bpjs_kesehatan_company_rate', 4) / 100;
            $bpjsKesMaxBase = (float) SystemSetting::getValue('bpjs_kesehatan_max_base', 12000000);
            $bpjsJhtEmpRate = (float) SystemSetting::getValue('bpjs_jht_employee_rate', 2) / 100;
            $bpjsJhtCompRate = (float) SystemSetting::getValue('bpjs_jht_company_rate', 3.7) / 100;
            $bpjsJpEmpRate = (float) SystemSetting::getValue('bpjs_jp_employee_rate', 1) / 100;
            $bpjsJpCompRate = (float) SystemSetting::getValue('bpjs_jp_company_rate', 2) / 100;
            $bpjsJpMaxBase = (float) SystemSetting::getValue('bpjs_jp_max_base', 10042300);
            $pph21Enabled = (bool) SystemSetting::getValue('pph21_enabled', true);

            $workingDays = $this->countWorkingDays(
                $lockedRun->attendance_start_date->toDateString(),
                $lockedRun->attendance_end_date->toDateString(),
            );

            $employees = Employee::query()
                ->with(['employeeSalaryComponents' => fn ($q) => $q->where('is_active', true)->with('salaryComponent')])
                ->where('is_active', true)
                ->orderBy('employee_code')
                ->get();

            $totalGross = 0.0;
            $totalDeductions = 0.0;
            $totalNet = 0.0;
            $processedCount = 0;

            foreach ($employees as $index => $employee) {
                $attendances = Attendance::query()
                    ->where('employee_id', $employee->id)
                    ->whereBetween('attendance_date', [
                        $lockedRun->attendance_start_date->toDateString(),
                        $lockedRun->attendance_end_date->toDateString(),
                    ])
                    ->get();

                $presentDays = $attendances->whereIn('status', [
                    AttendanceStatus::Present,
                    AttendanceStatus::Late,
                    AttendanceStatus::HalfDay,
                ])->count();
                $lateCount = $attendances->where('status', AttendanceStatus::Late)->count();
                $lateMinutesTotal = (int) $attendances->sum('late_minutes');
                $absentDays = $attendances->where('status', AttendanceStatus::Absent)->count();
                $leaveDays = $attendances->whereIn('status', [
                    AttendanceStatus::Leave,
                    AttendanceStatus::Sick,
                    AttendanceStatus::Permit,
                ])->count();

                $overtimes = OvertimeRequest::query()
                    ->where('employee_id', $employee->id)
                    ->where('status', ApprovalStatus::Approved)
                    ->whereBetween('overtime_date', [
                        $lockedRun->attendance_start_date->toDateString(),
                        $lockedRun->attendance_end_date->toDateString(),
                    ])
                    ->get();

                $overtimeMinutesTotal = (int) $overtimes->sum('duration_minutes');
                $overtimePay = round((float) $overtimes->sum('overtime_pay'), 2);

                $reimbursements = Reimbursement::query()
                    ->where('employee_id', $employee->id)
                    ->where('status', 'approved')
                    ->whereNull('paid_in_payslip_id')
                    ->get();
                $reimbursementPay = round((float) $reimbursements->sum('amount'), 2);

                $baseSalary = (float) $employee->base_salary;
                $fixedAllowance = (float) $employee->fixed_allowance;

                $otherAllowances = 0.0;
                $otherDeductions = 0.0;
                $taxableAllowances = $fixedAllowance;
                $breakdown = [
                    'earnings' => [
                        ['label' => 'Gaji Pokok', 'amount' => $baseSalary],
                        ['label' => 'Tunjangan Tetap', 'amount' => $fixedAllowance],
                    ],
                    'deductions' => [],
                ];

                foreach ($employee->employeeSalaryComponents as $esc) {
                    $comp = $esc->salaryComponent;
                    if (! $comp || ! $comp->is_active) {
                        continue;
                    }

                    $amount = match ($comp->calculation_type) {
                        'percentage_base' => round($baseSalary * ((float) $esc->amount / 100), 2),
                        'per_attendance' => round((float) $esc->amount * $presentDays, 2),
                        default => (float) $esc->amount,
                    };

                    if ($comp->type === 'allowance') {
                        $otherAllowances += $amount;
                        if ($comp->is_taxable) {
                            $taxableAllowances += $amount;
                        }
                        $breakdown['earnings'][] = ['label' => $comp->name, 'amount' => $amount];
                    } else {
                        $otherDeductions += $amount;
                        $breakdown['deductions'][] = ['label' => $comp->name, 'amount' => $amount];
                    }
                }

                if ($overtimePay > 0) {
                    $breakdown['earnings'][] = ['label' => 'Upah Lembur Disetujui', 'amount' => $overtimePay];
                }
                if ($reimbursementPay > 0) {
                    $breakdown['earnings'][] = ['label' => 'Reimbursement Disetujui', 'amount' => $reimbursementPay];
                }

                $lateDeduction = round($lateCount * $latePenaltyPerOccurrence, 2);
                $dailyBaseRate = $workingDays > 0 ? ($baseSalary / $workingDays) : 0.0;
                $absentDeduction = round($absentDays * $dailyBaseRate, 2);

                $bpjsBase = $baseSalary + $fixedAllowance;
                $kesBase = min($bpjsBase, $bpjsKesMaxBase);
                $jpBase = min($bpjsBase, $bpjsJpMaxBase);

                $bpjsKesEmp = round($kesBase * $bpjsKesEmpRate, 2);
                $bpjsTkEmp = round(($bpjsBase * $bpjsJhtEmpRate) + ($jpBase * $bpjsJpEmpRate), 2);
                $bpjsCompany = round(
                    ($kesBase * $bpjsKesCompRate)
                    + ($bpjsBase * $bpjsJhtCompRate)
                    + ($jpBase * $bpjsJpCompRate)
                    + ($bpjsBase * 0.0054), // JKK 0.24% + JKM 0.30%
                    2
                );

                $grossSalary = round($baseSalary + $fixedAllowance + $otherAllowances + $overtimePay + $reimbursementPay, 2);

                $taxableGross = round($baseSalary + $taxableAllowances + $overtimePay + ($kesBase * $bpjsKesCompRate) + ($bpjsBase * 0.0054), 2);
                $pph21 = $pph21Enabled
                    ? $this->pph21Calculator->calculateMonthly($taxableGross, (string) $employee->marital_status)
                    : 0.0;

                $installments = CashAdvanceInstallment::query()
                    ->where('period_code', $lockedRun->period_code)
                    ->where('status', 'scheduled')
                    ->whereHas('cashAdvance', fn ($q) => $q->where('employee_id', $employee->id)->whereIn('status', ['approved', 'disbursed']))
                    ->get();
                $cashAdvanceDeduction = round((float) $installments->sum('amount'), 2);

                if ($lateDeduction > 0) {
                    $breakdown['deductions'][] = ['label' => "Potongan Keterlambatan ({$lateCount}x)", 'amount' => $lateDeduction];
                }
                if ($absentDeduction > 0) {
                    $breakdown['deductions'][] = ['label' => "Potongan Alpha ({$absentDays} hari)", 'amount' => $absentDeduction];
                }
                $breakdown['deductions'][] = ['label' => 'BPJS Kesehatan (1%)', 'amount' => $bpjsKesEmp];
                $breakdown['deductions'][] = ['label' => 'BPJS Ketenagakerjaan (JHT + JP)', 'amount' => $bpjsTkEmp];
                if ($pph21 > 0) {
                    $breakdown['deductions'][] = ['label' => 'PPh 21 (TER)', 'amount' => $pph21];
                }
                if ($cashAdvanceDeduction > 0) {
                    $breakdown['deductions'][] = ['label' => 'Cicilan Kasbon', 'amount' => $cashAdvanceDeduction];
                }

                $sumDeductions = round(
                    $lateDeduction + $absentDeduction + $bpjsKesEmp + $bpjsTkEmp + $pph21 + $cashAdvanceDeduction + $otherDeductions,
                    2
                );
                $netSalary = max(0.0, round($grossSalary - $sumDeductions, 2));

                $seq = str_pad((string) ($index + 1), 4, '0', STR_PAD_LEFT);
                $periodDigits = str_replace('-', '', $lockedRun->period_code);
                $payslipNumber = "SLP-{$periodDigits}-{$seq}";

                $payslip = Payslip::query()->updateOrCreate(
                    [
                        'payroll_run_id' => $lockedRun->id,
                        'employee_id' => $employee->id,
                    ],
                    [
                        'payslip_number' => $payslipNumber,
                        'working_days' => $workingDays,
                        'present_days' => $presentDays,
                        'late_count' => $lateCount,
                        'late_minutes_total' => $lateMinutesTotal,
                        'absent_days' => $absentDays,
                        'leave_days' => $leaveDays,
                        'overtime_minutes_total' => $overtimeMinutesTotal,
                        'base_salary' => $baseSalary,
                        'fixed_allowance' => $fixedAllowance,
                        'other_allowances' => $otherAllowances,
                        'overtime_pay' => $overtimePay,
                        'reimbursement_pay' => $reimbursementPay,
                        'gross_salary' => $grossSalary,
                        'late_deduction' => $lateDeduction,
                        'absent_deduction' => $absentDeduction,
                        'bpjs_kesehatan_employee' => $bpjsKesEmp,
                        'bpjs_ketenagakerjaan_employee' => $bpjsTkEmp,
                        'bpjs_company_contribution' => $bpjsCompany,
                        'pph21_amount' => $pph21,
                        'cash_advance_deduction' => $cashAdvanceDeduction,
                        'other_deductions' => $otherDeductions,
                        'total_deductions' => $sumDeductions,
                        'net_salary' => $netSalary,
                        'components_breakdown' => $breakdown,
                    ]
                );

                $totalGross += $grossSalary;
                $totalDeductions += $sumDeductions;
                $totalNet += $netSalary;
                $processedCount++;
            }

            $lockedRun->update([
                'status' => PayrollRunStatus::Calculated,
                'total_employees' => $processedCount,
                'total_gross' => round($totalGross, 2),
                'total_deductions' => round($totalDeductions, 2),
                'total_net' => round($totalNet, 2),
                'processed_by' => $actor->id,
            ]);

            $this->auditLogger->log(
                'payroll.calculated',
                $lockedRun,
                null,
                ['period_code' => $lockedRun->period_code, 'total_employees' => $processedCount, 'total_net' => $totalNet],
                $request
            );

            return $lockedRun;
        });
    }

    public function publishRun(PayrollRun $run, User $approver, ?Request $request = null): PayrollRun
    {
        return DB::transaction(function () use ($run, $approver, $request): PayrollRun {
            $lockedRun = PayrollRun::query()->with('payslips.employee.user')->lockForUpdate()->findOrFail($run->id);

            if (! in_array($lockedRun->status, [PayrollRunStatus::Calculated, PayrollRunStatus::Approved], true)) {
                throw ValidationException::withMessages([
                    'status' => 'Payroll harus dihitung terlebih dahulu sebelum diterbitkan.',
                ]);
            }

            foreach ($lockedRun->payslips as $payslip) {
                // Mark approved reimbursements paid
                $reimbursements = Reimbursement::query()
                    ->where('employee_id', $payslip->employee_id)
                    ->where('status', 'approved')
                    ->whereNull('paid_in_payslip_id')
                    ->lockForUpdate()
                    ->get();

                foreach ($reimbursements as $reimbursement) {
                    $reimbursement->update([
                        'status' => 'paid',
                        'paid_in_payslip_id' => $payslip->id,
                    ]);
                }

                // Mark scheduled cash advance installments deducted
                $installments = CashAdvanceInstallment::query()
                    ->with('cashAdvance')
                    ->where('period_code', $lockedRun->period_code)
                    ->where('status', 'scheduled')
                    ->whereHas('cashAdvance', fn ($q) => $q->where('employee_id', $payslip->employee_id)->whereIn('status', ['approved', 'disbursed']))
                    ->lockForUpdate()
                    ->get();

                foreach ($installments as $installment) {
                    $installment->update([
                        'payslip_id' => $payslip->id,
                        'status' => 'deducted',
                        'deducted_at' => now(),
                    ]);

                    $cashAdvance = $installment->cashAdvance;
                    $newRemaining = max(0.0, round((float) $cashAdvance->remaining_balance - (float) $installment->amount, 2));
                    $cashAdvance->update([
                        'remaining_balance' => $newRemaining,
                        'status' => $newRemaining <= 0 ? 'settled' : 'disbursed',
                    ]);
                }

                $payslip->update([
                    'is_published' => true,
                    'published_at' => now(),
                ]);

                GeneratePayslipPdfJob::dispatch($payslip->id)->afterCommit();

                DB::afterCommit(function () use ($payslip, $lockedRun): void {
                    $payslip->employee?->user?->notify(new RequestStatusNotification(
                        title: "Slip Gaji {$lockedRun->period_label} Terbit",
                        message: "Slip gaji periode {$lockedRun->period_label} ({$payslip->payslip_number}) sudah tersedia untuk diunduh.",
                        category: 'payroll',
                        actionUrl: route('ess.payslips.index'),
                    ));
                });
            }

            $lockedRun->update([
                'status' => PayrollRunStatus::Paid,
                'approved_by' => $approver->id,
                'approved_at' => now(),
                'payment_date' => $lockedRun->payment_date ?? now()->toDateString(),
            ]);

            $this->auditLogger->log(
                'payroll.published',
                $lockedRun,
                null,
                ['period_code' => $lockedRun->period_code, 'total_net' => $lockedRun->total_net],
                $request
            );

            return $lockedRun;
        });
    }

    private function countWorkingDays(string $startDate, string $endDate): int
    {
        $days = 0;
        foreach (CarbonPeriod::create($startDate, $endDate) as $date) {
            if (! $date->isWeekend()) {
                $days++;
            }
        }

        return max(1, $days);
    }
}
