<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Detail Login Portal Karyawan</title>
</head>
<body style="font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 24px;">
    <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 24px; background: #ffffff;">
        <h2 style="margin-top: 0; color: #059669;">Selamat Bergabung di Tim Kami!</h2>
        <p>Yth. <strong>{{ $employee->full_name }}</strong>,</p>
        <p>Persetujuan kontrak PKWT Anda telah kami terima. Data kepegawaian Anda telah aktif dengan Nomor Induk Karyawan <strong>{{ $employee->employee_code }}</strong> ({{ $employee->position->name }} — {{ $employee->department->name }}).</p>
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0 0 8px 0;"><strong>Kredensial Portal Karyawan (ESS):</strong></p>
            <p style="margin: 4px 0;">Email Login: <strong>{{ $loginEmail }}</strong></p>
            <p style="margin: 4px 0;">Password Sementara: <strong>{{ $temporaryPassword }}</strong></p>
        </div>
        <p>Segera masuk ke sistem untuk melakukan absensi, melihat slip gaji, dan mengakses layanan mandiri karyawan:</p>
        <p style="margin: 20px 0; text-align: center;">
            <a href="{{ $loginUrl }}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
                Masuk ke Portal HRIS
            </a>
        </p>
    </div>
</body>
</html>
