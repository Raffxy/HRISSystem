<?php

namespace Database\Seeders;

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\Department;
use App\Models\LeaveType;
use App\Models\MeetingRoom;
use App\Models\OfficeLocation;
use App\Models\PkwtTemplate;
use App\Models\Position;
use App\Models\SalaryComponent;
use App\Models\SystemSetting;
use App\Models\WorkSchedule;
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $departmentsData = [
            ['code' => 'HRF', 'name' => 'Human Resources & Finance', 'description' => 'Pengelolaan SDM, rekrutmen, penggajian, dan keuangan perusahaan.'],
            ['code' => 'IT', 'name' => 'Teknologi Informasi', 'description' => 'Pengembangan perangkat lunak, infrastruktur, dan keamanan sistem.'],
            ['code' => 'OPS', 'name' => 'Operasional & General Affairs', 'description' => 'Operasional harian, fasilitas kantor, pengadaan, dan manajemen aset.'],
            ['code' => 'MKT', 'name' => 'Pemasaran & Kemitraan', 'description' => 'Strategi pemasaran digital, branding, dan pengembangan bisnis.'],
        ];

        $departments = [];
        foreach ($departmentsData as $item) {
            $departments[$item['code']] = Department::query()->updateOrCreate(
                ['code' => $item['code']],
                ['name' => $item['name'], 'description' => $item['description'], 'is_active' => true]
            );
        }

        $positionsData = [
            ['dept' => 'HRF', 'code' => 'DIR-HRF', 'name' => 'Direktur Operasional & SDM', 'level' => 'director', 'min' => 22000000, 'max' => 35000000],
            ['dept' => 'HRF', 'code' => 'HRF-LEAD', 'name' => 'HR & Finance Lead', 'level' => 'manager', 'min' => 12000000, 'max' => 18000000],
            ['dept' => 'HRF', 'code' => 'HR-REC', 'name' => 'Talent Acquisition Specialist', 'level' => 'staff', 'min' => 6500000, 'max' => 9500000],
            ['dept' => 'IT', 'code' => 'IT-MGR', 'name' => 'Engineering Manager', 'level' => 'manager', 'min' => 15000000, 'max' => 24000000],
            ['dept' => 'IT', 'code' => 'IT-FSD', 'name' => 'Full-Stack Developer', 'level' => 'staff', 'min' => 8500000, 'max' => 14000000],
            ['dept' => 'IT', 'code' => 'IT-QAE', 'name' => 'Quality Assurance Engineer', 'level' => 'staff', 'min' => 7000000, 'max' => 11000000],
            ['dept' => 'OPS', 'code' => 'OPS-MGR', 'name' => 'General Affairs Manager', 'level' => 'manager', 'min' => 11000000, 'max' => 16000000],
            ['dept' => 'OPS', 'code' => 'OPS-GA', 'name' => 'General Affairs Staff', 'level' => 'staff', 'min' => 5500000, 'max' => 8000000],
            ['dept' => 'MKT', 'code' => 'MKT-MGR', 'name' => 'Marketing Manager', 'level' => 'manager', 'min' => 12000000, 'max' => 17000000],
            ['dept' => 'MKT', 'code' => 'MKT-DIG', 'name' => 'Digital Marketing Specialist', 'level' => 'staff', 'min' => 6500000, 'max' => 10000000],
        ];

        foreach ($positionsData as $pos) {
            Position::query()->updateOrCreate(
                ['code' => $pos['code']],
                [
                    'department_id' => $departments[$pos['dept']]->id,
                    'name' => $pos['name'],
                    'level' => $pos['level'],
                    'base_salary_min' => $pos['min'],
                    'base_salary_max' => $pos['max'],
                    'is_active' => true,
                ]
            );
        }

        OfficeLocation::query()->updateOrCreate(
            ['code' => 'HQ-JKT'],
            [
                'name' => 'Kantor Pusat Jakarta Selatan',
                'address' => 'Jl. Jend. Sudirman Kav. 52-53, SCBD, Jakarta Selatan 12190',
                'latitude' => -6.2246970,
                'longitude' => 106.8099210,
                'radius_meters' => 150,
                'allowed_ips' => ['127.0.0.1', '::1', '192.168.1.0/24'],
                'is_strict_ip' => false,
                'is_active' => true,
            ]
        );

        OfficeLocation::query()->updateOrCreate(
            ['code' => 'CBG-BDG'],
            [
                'name' => 'Kantor Cabang Bandung',
                'address' => 'Jl. Asia Afrika No. 88, Bandung 40261',
                'latitude' => -6.9218570,
                'longitude' => 107.6070480,
                'radius_meters' => 150,
                'allowed_ips' => ['127.0.0.1', '::1'],
                'is_strict_ip' => false,
                'is_active' => true,
            ]
        );

        WorkSchedule::query()->updateOrCreate(
            ['code' => 'REG-01'],
            [
                'name' => 'Jam Kerja Reguler (Senin - Jumat)',
                'clock_in_time' => '08:30:00',
                'clock_out_time' => '17:30:00',
                'late_tolerance_minutes' => 15,
                'early_leave_tolerance_minutes' => 0,
                'work_days' => [1, 2, 3, 4, 5],
                'is_default' => true,
                'is_active' => true,
            ]
        );

        $salaryComponents = [
            ['code' => 'TUNJ_JABATAN', 'name' => 'Tunjangan Jabatan', 'type' => 'allowance', 'calculation_type' => 'fixed', 'default_amount' => 1000000, 'is_taxable' => true, 'is_bpjs_base' => true],
            ['code' => 'TUNJ_TRANSPORT', 'name' => 'Tunjangan Transportasi', 'type' => 'allowance', 'calculation_type' => 'fixed', 'default_amount' => 500000, 'is_taxable' => true, 'is_bpjs_base' => false],
            ['code' => 'TUNJ_MAKAN', 'name' => 'Tunjangan Makan', 'type' => 'allowance', 'calculation_type' => 'per_attendance', 'default_amount' => 35000, 'is_taxable' => true, 'is_bpjs_base' => false],
            ['code' => 'POT_KOPERASI', 'name' => 'Potongan Koperasi Karyawan', 'type' => 'deduction', 'calculation_type' => 'fixed', 'default_amount' => 100000, 'is_taxable' => false, 'is_bpjs_base' => false],
        ];

        foreach ($salaryComponents as $component) {
            SalaryComponent::query()->updateOrCreate(
                ['code' => $component['code']],
                array_merge($component, ['is_active' => true])
            );
        }

        $leaveTypes = [
            ['code' => 'CUTI_TAHUNAN', 'name' => 'Cuti Tahunan', 'deducts_annual_quota' => true, 'is_paid' => true, 'max_days_per_year' => 12, 'requires_attachment' => false],
            ['code' => 'SAKIT', 'name' => 'Izin Sakit (Surat Dokter)', 'deducts_annual_quota' => false, 'is_paid' => true, 'max_days_per_year' => 14, 'requires_attachment' => true],
            ['code' => 'IZIN_PRIBADI', 'name' => 'Izin Keperluan Pribadi', 'deducts_annual_quota' => false, 'is_paid' => false, 'max_days_per_year' => 5, 'requires_attachment' => false],
            ['code' => 'CUTI_MENIKAH', 'name' => 'Cuti Menikah', 'deducts_annual_quota' => false, 'is_paid' => true, 'max_days_per_year' => 3, 'requires_attachment' => true],
            ['code' => 'CUTI_MELAHIRKAN', 'name' => 'Cuti Melahirkan', 'deducts_annual_quota' => false, 'is_paid' => true, 'max_days_per_year' => 90, 'requires_attachment' => true],
        ];

        foreach ($leaveTypes as $leaveType) {
            LeaveType::query()->updateOrCreate(
                ['code' => $leaveType['code']],
                array_merge($leaveType, ['is_active' => true])
            );
        }

        $settings = [
            ['group' => 'company', 'key' => 'company_name', 'label' => 'Nama Perusahaan', 'value' => 'PT Nusantara Digital Solusi', 'value_type' => 'string'],
            ['group' => 'company', 'key' => 'company_npwp', 'label' => 'NPWP Perusahaan', 'value' => '01.234.567.8-011.000', 'value_type' => 'string'],
            ['group' => 'company', 'key' => 'company_address', 'label' => 'Alamat Perusahaan', 'value' => 'Jl. Jend. Sudirman Kav. 52-53, SCBD, Jakarta Selatan 12190', 'value_type' => 'string'],
            ['group' => 'company', 'key' => 'pkwt_signer_name', 'label' => 'Nama Penandatangan Kontrak', 'value' => 'Nadia Kusuma', 'value_type' => 'string'],
            ['group' => 'company', 'key' => 'pkwt_signer_title', 'label' => 'Jabatan Penandatangan Kontrak', 'value' => 'HR & Finance Lead', 'value_type' => 'string'],
            ['group' => 'leave', 'key' => 'default_annual_leave_quota', 'label' => 'Kuota Cuti Tahunan Default (Hari)', 'value' => '12', 'value_type' => 'integer'],
            ['group' => 'payroll', 'key' => 'payroll_cutoff_start_day', 'label' => 'Tanggal Mulai Cut-off Absensi', 'value' => '26', 'value_type' => 'integer'],
            ['group' => 'payroll', 'key' => 'payroll_cutoff_end_day', 'label' => 'Tanggal Akhir Cut-off Absensi', 'value' => '25', 'value_type' => 'integer'],
            ['group' => 'payroll', 'key' => 'late_penalty_per_occurrence', 'label' => 'Potongan Keterlambatan per Kejadian (Rp)', 'value' => '50000', 'value_type' => 'decimal'],
            ['group' => 'payroll', 'key' => 'overtime_hourly_divider', 'label' => 'Pembagi Upah Sejam Lembur (1/173)', 'value' => '173', 'value_type' => 'integer'],
            ['group' => 'payroll', 'key' => 'overtime_multiplier', 'label' => 'Pengali Tarif Lembur', 'value' => '1.5', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_kesehatan_employee_rate', 'label' => 'BPJS Kesehatan Karyawan (%)', 'value' => '1', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_kesehatan_company_rate', 'label' => 'BPJS Kesehatan Perusahaan (%)', 'value' => '4', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_kesehatan_max_base', 'label' => 'Batas Maksimal Upah BPJS Kesehatan (Rp)', 'value' => '12000000', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_jht_employee_rate', 'label' => 'BPJS TK JHT Karyawan (%)', 'value' => '2', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_jht_company_rate', 'label' => 'BPJS TK JHT Perusahaan (%)', 'value' => '3.7', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_jp_employee_rate', 'label' => 'BPJS TK JP Karyawan (%)', 'value' => '1', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_jp_company_rate', 'label' => 'BPJS TK JP Perusahaan (%)', 'value' => '2', 'value_type' => 'decimal'],
            ['group' => 'bpjs', 'key' => 'bpjs_jp_max_base', 'label' => 'Batas Maksimal Upah BPJS JP (Rp)', 'value' => '10042300', 'value_type' => 'decimal'],
            ['group' => 'tax', 'key' => 'pph21_enabled', 'label' => 'Aktifkan Perhitungan PPh 21 Otomatis', 'value' => 'true', 'value_type' => 'boolean'],
        ];

        foreach ($settings as $setting) {
            SystemSetting::query()->updateOrCreate(
                ['key' => $setting['key']],
                $setting
            );
        }

        PkwtTemplate::query()->updateOrCreate(
            ['code' => 'PKWT-STD-01'],
            [
                'name' => 'Template Standar PKWT Karyawan',
                'is_default' => true,
                'is_active' => true,
                'html_content' => <<<'HTML'
<div style="font-family: DejaVu Sans, sans-serif; font-size: 11pt; line-height: 1.6; color: #1e293b;">
    <div style="text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 18px;">
        <h2 style="margin: 0; font-size: 14pt; text-transform: uppercase;">Perjanjian Kerja Waktu Tertentu (PKWT)</h2>
        <p style="margin: 4px 0 0 0; font-size: 10pt;">Nomor: <strong>{{nomor_surat}}</strong></p>
    </div>

    <p>Pada hari ini, dibuat dan disepakati Perjanjian Kerja Waktu Tertentu (selanjutnya disebut <strong>"Perjanjian"</strong>) oleh dan antara:</p>

    <ol>
        <li><strong>PT Nusantara Digital Solusi</strong>, berkedudukan di Jakarta Selatan, yang dalam hal ini diwakili secara sah oleh <strong>HR &amp; Finance Lead</strong>, selanjutnya disebut sebagai <strong>PIHAK PERTAMA</strong>.</li>
        <li>
            <table style="width: 100%; border-collapse: collapse; margin-top: 6px;">
                <tr><td style="width: 180px;">Nama Lengkap</td><td>: <strong>{{nama_kandidat}}</strong></td></tr>
                <tr><td>NIK (KTP)</td><td>: {{nik}}</td></tr>
                <tr><td>Tempat / Tanggal Lahir</td><td>: {{tempat_tanggal_lahir}}</td></tr>
                <tr><td>Alamat Lengkap</td><td>: {{alamat}}</td></tr>
            </table>
            Selanjutnya disebut sebagai <strong>PIHAK KEDUA</strong>.
        </li>
    </ol>

    <p>PIHAK PERTAMA dan PIHAK KEDUA sepakat untuk mengikatkan diri dalam hubungan kerja dengan ketentuan sebagai berikut:</p>

    <p><strong>Pasal 1 — Jabatan dan Penempatan</strong><br>
    PIHAK PERTAMA menerima PIHAK KEDUA untuk bekerja sebagai <strong>{{jabatan}}</strong> pada Divisi <strong>{{divisi}}</strong>.</p>

    <p><strong>Pasal 2 — Jangka Waktu Perjanjian</strong><br>
    Perjanjian kerja ini berlaku terhitung mulai tanggal <strong>{{tanggal_mulai}}</strong> sampai dengan tanggal <strong>{{tanggal_berakhir}}</strong>.</p>

    <p><strong>Pasal 3 — Kompensasi dan Tunjangan</strong><br>
    Atas pelaksanaan pekerjaannya, PIHAK KEDUA berhak menerima imbalan setiap bulan berupa:</p>
    <ul>
        <li>Gaji Pokok: <strong>{{gaji_pokok}}</strong></li>
        <li>Tunjangan Tetap: <strong>{{tunjangan}}</strong></li>
    </ul>

    <p><strong>Pasal 4 — Tata Tertib dan Kerahasiaan</strong><br>
    PIHAK KEDUA wajib mematuhi Peraturan Perusahaan, jam kerja yang berlaku, serta menjaga kerahasiaan seluruh data dan informasi milik PIHAK PERTAMA.</p>

    <p>Demikian Perjanjian ini dibuat dengan itikad baik dan memiliki kekuatan hukum yang mengikat setelah disetujui oleh kedua belah pihak.</p>

    <table style="width: 100%; margin-top: 32px;">
        <tr>
            <td style="width: 50%; text-align: center;">
                <strong>PIHAK PERTAMA</strong><br>
                PT Nusantara Digital Solusi<br><br><br><br>
                <u>Nadia Kusuma</u><br>
                HR &amp; Finance Lead
            </td>
            <td style="width: 50%; text-align: center;">
                <strong>PIHAK KEDUA</strong><br>
                Karyawan<br><br><br><br>
                <u>{{nama_kandidat}}</u><br>
                NIK. {{nik}}
            </td>
        </tr>
    </table>
</div>
HTML,
            ]
        );

        MeetingRoom::query()->updateOrCreate(
            ['code' => 'RM-GARUDA'],
            ['name' => 'Ruang Rapat Garuda', 'location' => 'Lantai 12 - Sayap Timur', 'capacity' => 14, 'facilities' => ['Proyektor 4K', 'Video Conference', 'Papan Tulis', 'AC'], 'is_active' => true]
        );
        MeetingRoom::query()->updateOrCreate(
            ['code' => 'RM-MERPATI'],
            ['name' => 'Ruang Rapat Merpati', 'location' => 'Lantai 12 - Sayap Barat', 'capacity' => 6, 'facilities' => ['Smart TV 55"', 'Whiteboard', 'AC'], 'is_active' => true]
        );
        MeetingRoom::query()->updateOrCreate(
            ['code' => 'RM-ELANG'],
            ['name' => 'Ruang Boardroom Elang', 'location' => 'Lantai 15 - Executive Suite', 'capacity' => 20, 'facilities' => ['Video Conference', 'Sound System', 'Pantry Access'], 'is_active' => true]
        );

        $assets = [
            ['asset_code' => 'AST-LPT-001', 'name' => 'MacBook Pro 14 M3', 'category' => 'laptop', 'brand_model' => 'Apple MacBook Pro 14" M3 16GB/512GB', 'serial_number' => 'C02YM123JHD5', 'purchase_date' => '2026-01-15', 'purchase_price' => 26500000, 'condition' => 'good', 'status' => AssetStatus::Available],
            ['asset_code' => 'AST-LPT-002', 'name' => 'ThinkPad X1 Carbon Gen 11', 'category' => 'laptop', 'brand_model' => 'Lenovo ThinkPad X1 Carbon', 'serial_number' => 'PF4X9821', 'purchase_date' => '2026-02-10', 'purchase_price' => 21000000, 'condition' => 'good', 'status' => AssetStatus::Available],
            ['asset_code' => 'AST-CAM-001', 'name' => 'Sony Alpha A7 IV Kit', 'category' => 'camera', 'brand_model' => 'Sony A7 IV + 24-70mm GM', 'serial_number' => 'SNY-4482910', 'purchase_date' => '2026-03-05', 'purchase_price' => 38000000, 'condition' => 'good', 'status' => AssetStatus::Available],
            ['asset_code' => 'AST-VHC-001', 'name' => 'Toyota Innova Zenix Operasional', 'category' => 'vehicle', 'brand_model' => 'Toyota Innova Zenix G Hybrid (B 1928 KJH)', 'serial_number' => 'MHFAB123456789', 'purchase_date' => '2025-11-20', 'purchase_price' => 465000000, 'condition' => 'good', 'status' => AssetStatus::Available],
        ];

        foreach ($assets as $asset) {
            Asset::query()->updateOrCreate(
                ['asset_code' => $asset['asset_code']],
                $asset
            );
        }
    }
}
