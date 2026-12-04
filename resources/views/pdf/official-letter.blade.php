<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>{{ $letter->letter_number }}</title>
    <style>
        @page { margin: 24mm 20mm; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 10.5pt; color: #0f172a; line-height: 1.6; }
        .letterhead { border-bottom: 2px solid #059669; padding-bottom: 10px; margin-bottom: 20px; }
        .letterhead h1 { margin: 0; font-size: 14pt; color: #0f172a; }
        .letterhead p { margin: 2px 0 0 0; font-size: 9pt; color: #475569; }
        .title { text-align: center; margin-bottom: 20px; }
        .title h2 { margin: 0; font-size: 13pt; text-decoration: underline; text-transform: uppercase; }
        .title p { margin: 4px 0 0 0; font-size: 10pt; }
        .info { width: 100%; margin: 12px 0 18px 0; border-collapse: collapse; }
        .info td { padding: 3px 4px; vertical-align: top; }
        .signature { width: 45%; margin-left: 55%; margin-top: 36px; text-align: left; }
    </style>
</head>
<body>
    <div class="letterhead">
        <h1>{{ $companyName }}</h1>
        <p>{{ $companyAddress }}</p>
    </div>

    <div class="title">
        <h2>{{ $letter->letter_type->label() }}</h2>
        <p>Nomor: {{ $letter->letter_number }}</p>
    </div>

    <p>Yang bertanda tangan di bawah ini, menerangkan bahwa:</p>

    <table class="info">
        <tr><td style="width: 170px;">Nama Lengkap</td><td>: <strong>{{ $employee->full_name }}</strong></td></tr>
        <tr><td>NIK Karyawan</td><td>: {{ $employee->employee_code }}</td></tr>
        <tr><td>NIK KTP</td><td>: {{ $employee->nik }}</td></tr>
        <tr><td>Jabatan</td><td>: {{ $employee->position?->name }}</td></tr>
        <tr><td>Divisi</td><td>: {{ $employee->department?->name }}</td></tr>
        <tr><td>Tanggal Mulai Bekerja</td><td>: {{ \App\Support\IndonesianFormatter::formatDate($employee->join_date) }}</td></tr>
    </table>

    @if($letter->letter_type === \App\Enums\OfficialLetterType::WorkCertificate)
        <p>Adalah benar merupakan karyawan aktif di <strong>{{ $companyName }}</strong> dengan status kepegawaian <strong>{{ $employee->employment_status->label() }}</strong>.</p>
        @if($letter->destination_or_purpose)
            <p>Surat keterangan ini diterbitkan untuk keperluan: <strong>{{ $letter->destination_or_purpose }}</strong>.</p>
        @endif
    @elseif($letter->letter_type === \App\Enums\OfficialLetterType::AssignmentLetter)
        <p>Dengan ini ditugaskan untuk melaksanakan perjalanan/tugas dinas dengan rincian sebagai berikut:</p>
        <p><strong>Tujuan / Keperluan Tugas:</strong> {{ $letter->destination_or_purpose ?? $letter->subject }}</p>
        <p><strong>Periode Penugasan:</strong> {{ \App\Support\IndonesianFormatter::formatDate($letter->effective_date) }} s.d. {{ \App\Support\IndonesianFormatter::formatDate($letter->end_date ?? $letter->effective_date) }}</p>
    @else
        <p>Telah bekerja pada <strong>{{ $companyName }}</strong> terhitung sejak tanggal <strong>{{ \App\Support\IndonesianFormatter::formatDate($letter->effective_date ?? $employee->join_date) }}</strong> sampai dengan tanggal <strong>{{ \App\Support\IndonesianFormatter::formatDate($letter->end_date ?? $employee->resign_date ?? $letter->issued_date) }}</strong>.</p>
        <p>Selama masa kerja tersebut, yang bersangkutan telah melaksanakan tugas dan tanggung jawabnya dengan baik. Atas dedikasi serta kontribusinya, perusahaan mengucapkan terima kasih.</p>
    @endif

    <p>Demikian surat ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.</p>

    <div class="signature">
        Jakarta, {{ \App\Support\IndonesianFormatter::formatDate($letter->issued_date) }}<br>
        <strong>{{ $companyName }}</strong><br><br><br><br>
        <u><strong>{{ $signerName }}</strong></u><br>
        {{ $signerTitle }}
    </div>
</body>
</html>
