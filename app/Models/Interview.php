<?php

namespace App\Models;

use App\Enums\InterviewMethod;
use App\Enums\InterviewResponse;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Interview extends Model
{
    use HasFactory;

    protected $fillable = [
        'applicant_id',
        'stage_name',
        'scheduled_at',
        'duration_minutes',
        'method',
        'location_address',
        'meeting_or_maps_url',
        'pic_user_id',
        'pic_name',
        'pic_phone',
        'hr_notes',
        'candidate_response',
        'candidate_notes',
        'responded_at',
        'created_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'duration_minutes' => 'integer',
            'method' => InterviewMethod::class,
            'candidate_response' => InterviewResponse::class,
            'responded_at' => 'datetime',
        ];
    }

    public function applicant(): BelongsTo
    {
        return $this->belongsTo(Applicant::class);
    }

    public function picUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pic_user_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
