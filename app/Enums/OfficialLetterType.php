<?php

namespace App\Enums;

enum OfficialLetterType: string
{
    case WorkCertificate = 'work_certificate';
    case AssignmentLetter = 'assignment_letter';
    case Paklaring = 'paklaring';

    public function label(): string
    {
        return match ($this) {
            self::WorkCertificate => 'Surat Keterangan Kerja',
            self::AssignmentLetter => 'Surat Tugas',
            self::Paklaring => 'Surat Pengalaman Kerja (Paklaring)',
        };
    }
}
