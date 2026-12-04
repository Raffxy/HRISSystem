<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Payslip extends Model
{
    protected $fillable = [
        'payroll_run_id',
        'employee_id',
        'payslip_number',
        'working_days',
        'present_days',
        'late_count',
        'late_minutes_total',
        'absent_days',
        'leave_days',
        'overtime_minutes_total',
        'base_salary',
        'fixed_allowance',
        'other_allowances',
        'overtime_pay',
        'reimbursement_pay',
        'gross_salary',
        'late_deduction',
        'absent_deduction',
        'bpjs_kesehatan_employee',
        'bpjs_ketenagakerjaan_employee',
        'bpjs_company_contribution',
        'pph21_amount',
        'cash_advance_deduction',
        'other_deductions',
        'total_deductions',
        'net_salary',
        'components_breakdown',
        'pdf_path',
        'is_published',
        'published_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'working_days' => 'integer',
            'present_days' => 'integer',
            'late_count' => 'integer',
            'late_minutes_total' => 'integer',
            'absent_days' => 'integer',
            'leave_days' => 'integer',
            'overtime_minutes_total' => 'integer',
            'base_salary' => 'decimal:2',
            'fixed_allowance' => 'decimal:2',
            'other_allowances' => 'decimal:2',
            'overtime_pay' => 'decimal:2',
            'reimbursement_pay' => 'decimal:2',
            'gross_salary' => 'decimal:2',
            'late_deduction' => 'decimal:2',
            'absent_deduction' => 'decimal:2',
            'bpjs_kesehatan_employee' => 'decimal:2',
            'bpjs_ketenagakerjaan_employee' => 'decimal:2',
            'bpjs_company_contribution' => 'decimal:2',
            'pph21_amount' => 'decimal:2',
            'cash_advance_deduction' => 'decimal:2',
            'other_deductions' => 'decimal:2',
            'total_deductions' => 'decimal:2',
            'net_salary' => 'decimal:2',
            'components_breakdown' => 'array',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function payrollRun(): BelongsTo
    {
        return $this->belongsTo(PayrollRun::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function reimbursements(): HasMany
    {
        return $this->hasMany(Reimbursement::class, 'paid_in_payslip_id');
    }

    public function cashAdvanceInstallments(): HasMany
    {
        return $this->hasMany(CashAdvanceInstallment::class);
    }
}
