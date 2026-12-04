<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Slip Gaji - {{ $payslip->payslip_number }}</title>
    <style>
        @page { margin: 18mm 16mm; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5pt; color: #0f172a; line-height: 1.45; }
        .header { border-bottom: 2px solid #059669; padding-bottom: 10px; margin-bottom: 14px; }
        .header h1 { margin: 0; font-size: 13pt; color: #059669; }
        .header p { margin: 2px 0 0 0; font-size: 8.5pt; color: #475569; }
        .title-row { text-align: center; margin-bottom: 14px; }
        .title-row h2 { margin: 0; font-size: 12pt; text-transform: uppercase; }
        .meta { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 9pt; }
        .meta td { padding: 3px 4px; }
        .columns { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        .columns th { background: #f1f5f9; text-align: left; padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 9pt; }
        .columns td { padding: 5px 8px; border: 1px solid #e2e8f0; vertical-align: top; }
        .amount { text-align: right; white-space: nowrap; }
        .summary { width: 100%; border-collapse: collapse; margin-top: 8px; }
        .summary td { padding: 8px 10px; border: 1px solid #059669; font-weight: bold; }
        .thp { background: #ecfdf5; color: #065f46; font-size: 11pt; }
        .footer { margin-top: 24px; text-align: right; font-size: 9pt; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $companyName }}</h1>
        <p>{{ $companyAddress }}</p>
    </div>

    <div class="title-row">
        <h2>Slip Gaji Karyawan — {{ $payslip->payrollRun->period_label }}</h2>
        <div style="font-size: 8.5pt; color: #475569;">No. Slip: {{ $payslip->payslip_number }}</div>
    </div>

    <table class="meta">
        <tr>
            <td style="width: 18%;">NIK Karyawan</td><td style="width: 32%;">: <strong>{{ $payslip->employee->employee_code }}</strong></td>
            <td style="width: 18%;">Divisi</td><td style="width: 32%;">: {{ $payslip->employee->department?->name }}</td>
        </tr>
        <tr>
            <td>Nama</td><td>: <strong>{{ $payslip->employee->full_name }}</strong></td>
            <td>Jabatan</td><td>: {{ $payslip->employee->position?->name }}</td>
        </tr>
        <tr>
            <td>Status PTKP</td><td>: {{ $payslip->employee->marital_status }}</td>
            <td>Kehadiran</td><td>: Hadir {{ $payslip->present_days }}/{{ $payslip->working_days }} hari | Lembur {{ round($payslip->overtime_minutes_total / 60, 1) }} jam</td>
        </tr>
    </table>

    <table class="columns">
        <thead>
            <tr>
                <th style="width: 50%;">Penerimaan (Earnings)</th>
                <th style="width: 50%;">Potongan (Deductions)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>
                    <table style="width: 100%; border-collapse: collapse;">
                        @foreach($payslip->components_breakdown['earnings'] ?? [] as $item)
                            <tr>
                                <td style="border: none; padding: 2px 0;">{{ $item['label'] }}</td>
                                <td class="amount" style="border: none; padding: 2px 0;">{{ \App\Support\IndonesianFormatter::formatRupiah($item['amount']) }}</td>
                            </tr>
                        @endforeach
                    </table>
                </td>
                <td>
                    <table style="width: 100%; border-collapse: collapse;">
                        @foreach($payslip->components_breakdown['deductions'] ?? [] as $item)
                            <tr>
                                <td style="border: none; padding: 2px 0;">{{ $item['label'] }}</td>
                                <td class="amount" style="border: none; padding: 2px 0;">{{ \App\Support\IndonesianFormatter::formatRupiah($item['amount']) }}</td>
                            </tr>
                        @endforeach
                    </table>
                </td>
            </tr>
            <tr>
                <td><strong>Total Penerimaan Bruto: {{ \App\Support\IndonesianFormatter::formatRupiah($payslip->gross_salary) }}</strong></td>
                <td><strong>Total Potongan: {{ \App\Support\IndonesianFormatter::formatRupiah($payslip->total_deductions) }}</strong></td>
            </tr>
        </tbody>
    </table>

    <table class="summary">
        <tr>
            <td class="thp">GAJI BERSIH DITERIMA (TAKE HOME PAY)</td>
            <td class="thp amount">{{ \App\Support\IndonesianFormatter::formatRupiah($payslip->net_salary) }}</td>
        </tr>
    </table>

    <div class="footer">
        <p>Diterbitkan secara otomatis pada {{ \App\Support\IndonesianFormatter::formatDate($payslip->published_at ?? now()) }}</p>
        <p style="margin-top: 28px;"><strong>{{ $signerName }}</strong><br>HR &amp; Finance</p>
    </div>
</body>
</html>
