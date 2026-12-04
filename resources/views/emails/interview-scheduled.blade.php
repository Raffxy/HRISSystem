<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Undangan Interview</title>
</head>
<body style="font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 24px;">
    <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 24px; background: #ffffff;">
        <h2 style="margin-top: 0; color: #059669;">Undangan {{ $interview->stage_name }}</h2>
        <p>Yth. <strong>{{ $applicant->full_name }}</strong>,</p>
        <p>Selamat! Anda dijadwalkan untuk mengikuti tahap <strong>{{ $interview->stage_name }}</strong> pada posisi <strong>{{ $applicant->jobPosting->title }}</strong>.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr><td style="padding: 6px 0; width: 150px; color: #64748b;">Waktu</td><td>: <strong>{{ $formattedSchedule }}</strong> ({{ $interview->duration_minutes }} menit)</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Metode</td><td>: {{ $interview->method->label() }}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">PIC</td><td>: {{ $interview->pic_name }} {{ $interview->pic_phone ? "({$interview->pic_phone})" : '' }}</td></tr>
            @if($interview->location_address)
                <tr><td style="padding: 6px 0; color: #64748b;">Lokasi</td><td>: {{ $interview->location_address }}</td></tr>
            @endif
            <tr><td style="padding: 6px 0; color: #64748b;">Tautan {{ $interview->method->value === 'offline' ? 'Google Maps' : 'Meeting' }}</td><td>: <a href="{{ $interview->meeting_or_maps_url }}">{{ $interview->meeting_or_maps_url }}</a></td></tr>
        </table>
        @if($interview->hr_notes)
            <p style="background: #f8fafc; padding: 12px; border-radius: 6px; font-size: 14px;"><strong>Catatan HRD:</strong> {{ $interview->hr_notes }}</p>
        @endif
        <p>Silakan konfirmasi kehadiran atau ajukan penjadwalan ulang melalui halaman tracking Anda:</p>
        <p style="margin: 20px 0; text-align: center;">
            <a href="{{ $trackingUrl }}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
                Konfirmasi Jadwal Interview
            </a>
        </p>
    </div>
</body>
</html>
