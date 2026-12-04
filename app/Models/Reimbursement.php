<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reimbursement extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'claim_number',
        'category',
        'title',
        'description',
        'claim_date',
        'amount',
        'receipt_path',
        'status',
        'verified_by',
        'verified_at',
        'rejection_reason',
        'paid_in_payslip_id',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'claim_date' => 'date',
            'amount' => 'decimal:2',
            'verified_at' => 'datetime',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function paidInPayslip(): BelongsTo
    {
        return $this->belongsTo(Payslip::class, 'paid_in_payslip_id');
    }
}
