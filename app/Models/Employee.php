<?php

namespace App\Models;

use App\Enums\EmploymentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'applicant_id',
        'employee_code',
        'nik',
        'npwp',
        'bpjs_kesehatan_no',
        'bpjs_ketenagakerjaan_no',
        'full_name',
        'email',
        'phone',
        'birth_place',
        'birth_date',
        'gender',
        'marital_status',
        'religion',
        'address',
        'emergency_contact_name',
        'emergency_contact_phone',
        'department_id',
        'position_id',
        'manager_id',
        'office_location_id',
        'work_schedule_id',
        'employment_status',
        'join_date',
        'contract_end_date',
        'resign_date',
        'base_salary',
        'fixed_allowance',
        'bank_name',
        'bank_account_number',
        'bank_account_holder',
        'annual_leave_quota',
        'annual_leave_used',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'join_date' => 'date',
            'contract_end_date' => 'date',
            'resign_date' => 'date',
            'employment_status' => EmploymentStatus::class,
            'base_salary' => 'decimal:2',
            'fixed_allowance' => 'decimal:2',
            'annual_leave_quota' => 'integer',
            'annual_leave_used' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function applicant(): BelongsTo
    {
        return $this->belongsTo(Applicant::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function manager(): BelongsTo
    {
        return $this->belongsTo(self::class, 'manager_id');
    }

    public function subordinates(): HasMany
    {
        return $this->hasMany(self::class, 'manager_id');
    }

    public function officeLocation(): BelongsTo
    {
        return $this->belongsTo(OfficeLocation::class);
    }

    public function workSchedule(): BelongsTo
    {
        return $this->belongsTo(WorkSchedule::class);
    }

    public function employeeSalaryComponents(): HasMany
    {
        return $this->hasMany(EmployeeSalaryComponent::class);
    }

    public function salaryComponents(): BelongsToMany
    {
        return $this->belongsToMany(SalaryComponent::class, 'employee_salary_components')
            ->withPivot(['amount', 'is_active'])
            ->withTimestamps();
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function leaveRequests(): HasMany
    {
        return $this->hasMany(LeaveRequest::class);
    }

    public function overtimeRequests(): HasMany
    {
        return $this->hasMany(OvertimeRequest::class);
    }

    public function payslips(): HasMany
    {
        return $this->hasMany(Payslip::class);
    }

    public function reimbursements(): HasMany
    {
        return $this->hasMany(Reimbursement::class);
    }

    public function cashAdvances(): HasMany
    {
        return $this->hasMany(CashAdvance::class);
    }

    public function roomBookings(): HasMany
    {
        return $this->hasMany(RoomBooking::class);
    }

    public function assetLoans(): HasMany
    {
        return $this->hasMany(AssetLoan::class);
    }

    public function officialLetters(): HasMany
    {
        return $this->hasMany(OfficialLetter::class);
    }

    public function approvalLines(): HasMany
    {
        return $this->hasMany(ApprovalLine::class);
    }

    public function remainingAnnualLeave(): int
    {
        return max(0, $this->annual_leave_quota - $this->annual_leave_used);
    }
}
