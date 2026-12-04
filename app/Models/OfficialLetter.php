<?php

namespace App\Models;

use App\Enums\OfficialLetterType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OfficialLetter extends Model
{
    protected $fillable = [
        'employee_id',
        'letter_number',
        'letter_type',
        'subject',
        'issued_date',
        'effective_date',
        'end_date',
        'destination_or_purpose',
        'payload',
        'pdf_path',
        'issued_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'letter_type' => OfficialLetterType::class,
            'issued_date' => 'date',
            'effective_date' => 'date',
            'end_date' => 'date',
            'payload' => 'array',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function issuer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'issued_by');
    }
}
