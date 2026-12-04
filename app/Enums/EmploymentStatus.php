<?php

namespace App\Enums;

enum EmploymentStatus: string
{
    case Pkwt = 'pkwt';
    case Pkwtt = 'pkwtt';
    case Probation = 'probation';
    case Internship = 'internship';
    case Resigned = 'resigned';
    case Terminated = 'terminated';

    public function label(): string
    {
        return match ($this) {
            self::Pkwt => 'PKWT (Kontrak)',
            self::Pkwtt => 'PKWTT (Tetap)',
            self::Probation => 'Masa Percobaan',
            self::Internship => 'Magang',
            self::Resigned => 'Mengundurkan Diri',
            self::Terminated => 'Diberhentikan',
        };
    }
}
