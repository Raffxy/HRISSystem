<?php

namespace App\Enums;

enum InterviewResponse: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case RescheduleRequested = 'reschedule_requested';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu Konfirmasi',
            self::Confirmed => 'Konfirmasi Hadir',
            self::RescheduleRequested => 'Ajukan Reschedule',
            self::Cancelled => 'Dibatalkan',
        };
    }
}
