<?php

namespace App\Enums;

enum PkwtCandidateStatus: string
{
    case Pending = 'pending';
    case Accepted = 'accepted';
    case Declined = 'declined';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu Persetujuan Kandidat',
            self::Accepted => 'Disetujui Kandidat',
            self::Declined => 'Ditolak Kandidat',
        };
    }
}
