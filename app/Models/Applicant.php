<?php

namespace App\Models;

use App\Enums\ApplicantStage;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Applicant extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'job_posting_id',
        'tracking_token',
        'application_code',
        'full_name',
        'email',
        'phone',
        'nik',
        'birth_place',
        'birth_date',
        'gender',
        'address',
        'last_education',
        'institution',
        'years_of_experience',
        'expected_salary',
        'portfolio_url',
        'cover_letter',
        'cv_path',
        'cv_original_name',
        'stage',
        'hr_notes',
        'rejection_reason',
        'applied_at',
        'hired_at',
        'converted_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'years_of_experience' => 'integer',
            'expected_salary' => 'decimal:2',
            'stage' => ApplicantStage::class,
            'applied_at' => 'datetime',
            'hired_at' => 'datetime',
            'converted_at' => 'datetime',
        ];
    }

    public function jobPosting(): BelongsTo
    {
        return $this->belongsTo(JobPosting::class);
    }

    public function interviews(): HasMany
    {
        return $this->hasMany(Interview::class)->orderBy('scheduled_at');
    }

    public function pkwtContracts(): HasMany
    {
        return $this->hasMany(PkwtContract::class);
    }

    public function latestPkwtContract(): HasOne
    {
        return $this->hasOne(PkwtContract::class)->latestOfMany();
    }

    public function employee(): HasOne
    {
        return $this->hasOne(Employee::class);
    }

    public function maskedNik(): string
    {
        $nik = (string) $this->nik;

        if (strlen($nik) <= 8) {
            return str_repeat('x', strlen($nik));
        }

        return substr($nik, 0, 4).str_repeat('x', strlen($nik) - 8).substr($nik, -4);
    }

    public function maskedPhone(): string
    {
        $phone = (string) $this->phone;

        if (strlen($phone) <= 7) {
            return str_repeat('x', strlen($phone));
        }

        return substr($phone, 0, 4).str_repeat('x', strlen($phone) - 7).substr($phone, -3);
    }
}
