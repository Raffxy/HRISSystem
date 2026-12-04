<?php

namespace App\Enums;

enum AttendanceStatus: string
{
    case Present = 'present';
    case Late = 'late';
    case HalfDay = 'half_day';
    case Leave = 'leave';
    case Sick = 'sick';
    case Permit = 'permit';
    case Absent = 'absent';
    case Holiday = 'holiday';

    public function label(): string
    {
        return match ($this) {
            self::Present => 'Hadir',
            self::Late => 'Terlambat',
            self::HalfDay => 'Setengah Hari',
            self::Leave => 'Cuti',
            self::Sick => 'Sakit',
            self::Permit => 'Izin',
            self::Absent => 'Alpha',
            self::Holiday => 'Hari Libur',
        };
    }
}
