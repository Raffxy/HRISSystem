<?php

namespace App\Enums;

enum InterviewMethod: string
{
    case Offline = 'offline';
    case Online = 'online';

    public function label(): string
    {
        return match ($this) {
            self::Offline => 'Tatap Muka (Offline)',
            self::Online => 'Daring (Online)',
        };
    }
}
