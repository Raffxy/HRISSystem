<?php

namespace App\Enums;

enum PkwtPdfStatus: string
{
    case Pending = 'pending';
    case Generating = 'generating';
    case Ready = 'ready';
    case Failed = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu Antrean',
            self::Generating => 'Sedang Diproses',
            self::Ready => 'Siap Diunduh',
            self::Failed => 'Gagal Diproses',
        };
    }
}
