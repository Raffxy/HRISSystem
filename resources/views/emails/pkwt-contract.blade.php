<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Penawaran Kontrak Kerja PKWT</title>
</head>
<body style="font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 24px;">
    <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 24px; background: #ffffff;">
        <h2 style="margin-top: 0; color: #059669;">Selamat! Anda Dinyatakan Lolos Seleksi</h2>
        <p>Yth. <strong>{{ $applicant->full_name }}</strong>,</p>
        <p>Dengan senang hati kami sampaikan bahwa Anda dinyatakan diterima sebagai <strong>{{ $contract->position->name }}</strong> pada Divisi <strong>{{ $contract->department->name }}</strong>.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr><td style="padding: 6px 0; width: 160px; color: #64748b;">Nomor Surat PKWT</td><td>: <strong>{{ $contract->contract_number }}</strong></td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Periode Kontrak</td><td>: {{ $startDateFormatted }} s.d. {{ $endDateFormatted }}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Gaji Pokok</td><td>: {{ $baseSalaryFormatted }}</td></tr>
        </table>
        <p>Dokumen resmi Perjanjian Kerja Waktu Tertentu (PKWT) terlampir pada email ini dalam format PDF. Silakan tinjau isi perjanjian dan berikan persetujuan Anda melalui halaman tracking lamaran:</p>
        <p style="margin: 20px 0; text-align: center;">
            <a href="{{ $trackingUrl }}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
                Tinjau &amp; Setujui Kontrak PKWT
            </a>
        </p>
    </div>
</body>
</html>
