<?php

namespace App\Models;

use App\Enums\PkwtCandidateStatus;
use App\Enums\PkwtPdfStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PkwtContract extends Model
{
    protected $fillable = [
        'applicant_id',
        'pkwt_template_id',
        'department_id',
        'position_id',
        'contract_number',
        'base_salary',
        'allowance',
        'start_date',
        'end_date',
        'work_location',
        'additional_terms',
        'rendered_html',
        'pdf_path',
        'pdf_status',
        'pdf_error',
        'candidate_status',
        'candidate_signed_name',
        'candidate_notes',
        'candidate_responded_at',
        'candidate_ip',
        'email_sent_at',
        'created_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'base_salary' => 'decimal:2',
            'allowance' => 'decimal:2',
            'start_date' => 'date',
            'end_date' => 'date',
            'pdf_status' => PkwtPdfStatus::class,
            'candidate_status' => PkwtCandidateStatus::class,
            'candidate_responded_at' => 'datetime',
            'email_sent_at' => 'datetime',
        ];
    }

    public function applicant(): BelongsTo
    {
        return $this->belongsTo(Applicant::class);
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(PkwtTemplate::class, 'pkwt_template_id');
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
