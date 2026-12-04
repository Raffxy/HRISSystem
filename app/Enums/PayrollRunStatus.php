<?php

namespace App\Enums;

enum PayrollRunStatus: string
{
    case Draft = 'draft';
    case Calculated = 'calculated';
    case Approved = 'approved';
    case Paid = 'paid';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draf',
            self::Calculated => 'Sudah Dihitung',
            self::Approved => 'Disetujui',
            self::Paid => 'Dibayarkan',
            self::Cancelled => 'Dibatalkan',
        };
    }
}
