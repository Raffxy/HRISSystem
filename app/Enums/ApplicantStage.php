<?php

namespace App\Enums;

enum ApplicantStage: string
{
    case Applied = 'applied';
    case Screening = 'screening';
    case InterviewHr = 'interview_hr';
    case InterviewUser = 'interview_user';
    case TechnicalTest = 'technical_test';
    case Offering = 'offering';
    case Hired = 'hired';
    case Rejected = 'rejected';
    case Withdrawn = 'withdrawn';

    public function label(): string
    {
        return match ($this) {
            self::Applied => 'Lamaran Masuk',
            self::Screening => 'Seleksi Berkas',
            self::InterviewHr => 'Interview HRD',
            self::InterviewUser => 'Interview User',
            self::TechnicalTest => 'Tes Teknis',
            self::Offering => 'Penawaran / Offering',
            self::Hired => 'Diterima (PKWT)',
            self::Rejected => 'Tidak Lolos',
            self::Withdrawn => 'Mengundurkan Diri',
        };
    }
}
