<?php

namespace App\Support;

use Carbon\Carbon;
use Carbon\CarbonInterface;

class IndonesianFormatter
{
    private const MONTHS = [
        1 => 'Januari',
        2 => 'Februari',
        3 => 'Maret',
        4 => 'April',
        5 => 'Mei',
        6 => 'Juni',
        7 => 'Juli',
        8 => 'Agustus',
        9 => 'September',
        10 => 'Oktober',
        11 => 'November',
        12 => 'Desember',
    ];

    private const DAYS = [
        0 => 'Minggu',
        1 => 'Senin',
        2 => 'Selasa',
        3 => 'Rabu',
        4 => 'Kamis',
        5 => 'Jumat',
        6 => 'Sabtu',
    ];

    public static function formatRupiah(float|int|string|null $amount): string
    {
        $numeric = (float) ($amount ?? 0);

        return 'Rp '.number_format($numeric, 0, ',', '.');
    }

    public static function formatDate(CarbonInterface|string|null $date): string
    {
        if ($date === null || $date === '') {
            return '-';
        }

        $carbon = $date instanceof CarbonInterface ? $date : Carbon::parse($date);
        $month = self::MONTHS[$carbon->month] ?? $carbon->format('F');

        return "{$carbon->day} {$month} {$carbon->year}";
    }

    public static function formatDateTime(CarbonInterface|string|null $dateTime): string
    {
        if ($dateTime === null || $dateTime === '') {
            return '-';
        }

        $carbon = $dateTime instanceof CarbonInterface
            ? $dateTime->copy()->timezone(config('app.timezone', 'Asia/Jakarta'))
            : Carbon::parse($dateTime)->timezone(config('app.timezone', 'Asia/Jakarta'));

        $dayName = self::DAYS[$carbon->dayOfWeek] ?? '';
        $dateText = self::formatDate($carbon);

        return "{$dayName}, {$dateText} pukul {$carbon->format('H:i')} WIB";
    }
}
