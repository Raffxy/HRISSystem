<?php

namespace App\Services;

use App\Enums\EmploymentStatus;
use App\Enums\PkwtCandidateStatus;
use App\Enums\UserRole;
use App\Mail\EmployeeCredentialsMail;
use App\Models\Department;
use App\Models\Employee;
use App\Models\OfficeLocation;
use App\Models\PkwtContract;
use App\Models\SystemSetting;
use App\Models\User;
use App\Models\WorkSchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use RuntimeException;

class ApplicantConversionService
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function acceptAndConvert(
        PkwtContract $contract,
        string $signedName,
        ?string $notes,
        Request $request
    ): Employee {
        $plainPassword = Str::password(12, symbols: false);

        /** @var array{employee: Employee, user: User, contract: PkwtContract} $result */
        $result = DB::transaction(function () use ($contract, $signedName, $notes, $request, $plainPassword): array {
            $lockedContract = PkwtContract::query()
                ->with(['applicant.jobPosting', 'department', 'position'])
                ->lockForUpdate()
                ->findOrFail($contract->id);

            if ($lockedContract->candidate_status !== PkwtCandidateStatus::Pending) {
                throw new RuntimeException('Kontrak PKWT ini sudah direspons sebelumnya.');
            }

            $applicant = $lockedContract->applicant()->lockForUpdate()->firstOrFail();

            if ($applicant->converted_at !== null || Employee::query()->where('applicant_id', $applicant->id)->exists()) {
                throw new RuntimeException('Kandidat ini sudah dikonversi menjadi karyawan.');
            }

            if (Employee::query()->where('nik', $applicant->nik)->exists()) {
                throw new RuntimeException('NIK kandidat sudah terdaftar sebagai karyawan aktif.');
            }

            $lockedContract->update([
                'candidate_status' => PkwtCandidateStatus::Accepted,
                'candidate_signed_name' => $signedName,
                'candidate_notes' => $notes,
                'candidate_responded_at' => now(),
                'candidate_ip' => $request->ip(),
            ]);

            $user = User::query()->where('email', $applicant->email)->first();
            if (! $user) {
                $user = User::query()->create([
                    'name' => $applicant->full_name,
                    'email' => $applicant->email,
                    'password' => Hash::make($plainPassword),
                    'email_verified_at' => now(),
                    'is_active' => true,
                ]);
            } else {
                $user->update([
                    'name' => $applicant->full_name,
                    'password' => Hash::make($plainPassword),
                    'is_active' => true,
                ]);
            }

            if (! $user->hasRole(UserRole::Employee->value)) {
                $user->assignRole(UserRole::Employee->value);
            }

            $department = Department::query()->find($lockedContract->department_id);
            $defaultLocation = OfficeLocation::query()->where('is_active', true)->orderBy('id')->first();
            $defaultSchedule = WorkSchedule::query()->where('is_default', true)->where('is_active', true)->first()
                ?? WorkSchedule::query()->where('is_active', true)->first();
            $leaveQuota = (int) SystemSetting::getValue('default_annual_leave_quota', 12);

            $employee = Employee::query()->create([
                'user_id' => $user->id,
                'applicant_id' => $applicant->id,
                'employee_code' => $this->generateEmployeeCode(),
                'nik' => $applicant->nik,
                'full_name' => $applicant->full_name,
                'email' => $applicant->email,
                'phone' => $applicant->phone,
                'birth_place' => $applicant->birth_place,
                'birth_date' => $applicant->birth_date,
                'gender' => $applicant->gender,
                'address' => $applicant->address,
                'department_id' => $lockedContract->department_id,
                'position_id' => $lockedContract->position_id,
                'manager_id' => $department?->head_employee_id,
                'office_location_id' => $applicant->jobPosting?->office_location_id ?? $defaultLocation?->id,
                'work_schedule_id' => $defaultSchedule?->id,
                'employment_status' => EmploymentStatus::Pkwt,
                'join_date' => $lockedContract->start_date,
                'contract_end_date' => $lockedContract->end_date,
                'base_salary' => $lockedContract->base_salary,
                'fixed_allowance' => $lockedContract->allowance,
                'annual_leave_quota' => $leaveQuota,
                'annual_leave_used' => 0,
                'is_active' => true,
            ]);

            $applicant->update([
                'converted_at' => now(),
            ]);

            $this->auditLogger->log(
                action: 'pkwt.accepted_and_converted',
                auditable: $employee,
                oldValues: ['applicant_id' => $applicant->id, 'contract_id' => $lockedContract->id],
                newValues: ['employee_code' => $employee->employee_code, 'user_id' => $user->id],
                request: $request,
                actorType: 'applicant',
                actorIdentifier: $applicant->application_code,
            );

            DB::afterCommit(function () use ($user, $employee, $plainPassword): void {
                Mail::to($user->email)->queue(new EmployeeCredentialsMail($employee, $user->email, $plainPassword));
            });

            return [
                'employee' => $employee,
                'user' => $user,
                'contract' => $lockedContract,
            ];
        });

        return $result['employee'];
    }

    private function generateEmployeeCode(): string
    {
        $year = now()->format('Y');
        $prefix = "EMP-{$year}-";

        $latest = Employee::withTrashed()
            ->where('employee_code', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('employee_code');

        $nextNumber = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $nextNumber = ((int) $matches[1]) + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
    }
}
