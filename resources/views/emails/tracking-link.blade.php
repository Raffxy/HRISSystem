<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Tautan Pelacakan Lamaran</title>
</head>
<body style="font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 24px;">
    <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 24px; background: #ffffff;">
        <h2 style="margin-top: 0; color: #059669;">Lamaran Anda Telah Kami Terima</h2>
        <p>Yth. <strong>{{ $applicant->full_name }}</strong>,</p>
        <p>Terima kasih telah melamar untuk posisi <strong>{{ $applicant->jobPosting->title }}</strong> dengan kode lamaran <strong>{{ $applicant->application_code }}</strong>.</p>
        <p>Anda tidak perlu membuat akun untuk memantau status seleksi Anda. Gunakan tautan khusus di bawah ini untuk melihat progres seleksi, mengonfirmasi jadwal interview, maupun meninjau kontrak PKWT:</p>
        <p style="margin: 24px 0; text-align: center;">
            <a href="{{ $trackingUrl }}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
                Pantau Progres Lamaran
            </a>
        </p>
        <p style="font-size: 13px; color: #64748b;">Simpan tautan ini dengan baik dan jangan bagikan kepada pihak lain:<br>
            <a href="{{ $trackingUrl }}" style="color: #059669;">{{ $trackingUrl }}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">Hormat kami,<br>Tim Rekrutmen &amp; HR</p>
    </div>
</body>
</html>
