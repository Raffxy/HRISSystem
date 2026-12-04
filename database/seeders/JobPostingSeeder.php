<?php

namespace Database\Seeders;

use App\Enums\ApplicantStage;
use App\Enums\InterviewMethod;
use App\Enums\InterviewResponse;
use App\Models\Announcement;
use App\Models\Applicant;
use App\Models\Department;
use App\Models\Interview;
use App\Models\JobPosting;
use App\Models\OfficeLocation;
use App\Models\Position;
use App\Models\User;
use Illuminate\Database\Seeder;

class JobPostingSeeder extends Seeder
{
    public function run(): void
    {
        $hrUser = User::query()->where('email', 'hr@hris.local')->first();
        $hq = OfficeLocation::query()->where('code', 'HQ-JKT')->first();
        $bdg = OfficeLocation::query()->where('code', 'CBG-BDG')->first();

        $deptIt = Department::query()->where('code', 'IT')->firstOrFail();
        $deptHrf = Department::query()->where('code', 'HRF')->firstOrFail();
        $deptOps = Department::query()->where('code', 'OPS')->firstOrFail();
        $deptMkt = Department::query()->where('code', 'MKT')->firstOrFail();

        $posFsd = Position::query()->where('code', 'IT-FSD')->firstOrFail();
        $posQae = Position::query()->where('code', 'IT-QAE')->firstOrFail();
        $posRec = Position::query()->where('code', 'HR-REC')->firstOrFail();
        $posDig = Position::query()->where('code', 'MKT-DIG')->firstOrFail();
        $posOps = Position::query()->where('code', 'OPS-GA')->firstOrFail();

        $jobs = [
            [
                'slug' => 'full-stack-laravel-react-developer',
                'title' => 'Full-Stack Laravel & React Developer',
                'department_id' => $deptIt->id,
                'position_id' => $posFsd->id,
                'office_location_id' => $hq?->id,
                'employment_type' => 'pkwt',
                'work_mode' => 'hybrid',
                'salary_min' => 9500000,
                'salary_max' => 14000000,
                'show_salary' => true,
                'quota' => 2,
                'status' => 'published',
                'published_at' => now()->subDays(5),
                'closing_date' => now()->addDays(25)->toDateString(),
                'description' => 'Bergabunglah bersama tim Engineering kami untuk membangun sistem enterprise berbasis Laravel, React, TypeScript, dan MySQL dengan standar arsitektur yang bersih dan skalabel.',
                'requirements' => "- Minimal 2 tahun pengalaman menggunakan Laravel & PHP 8.x\n- Menguasai React + TypeScript & Tailwind CSS\n- Memahami perancangan skema MySQL dan query optimization\n- Terbiasa menggunakan Git dan code review",
                'benefits' => "- BPJS Kesehatan & Ketenagakerjaan penuh\n- Tunjangan transportasi & makan harian\n- Fasilitas laptop kerja dan skema kerja hybrid",
                'created_by' => $hrUser?->id,
            ],
            [
                'slug' => 'talent-acquisition-hr-specialist',
                'title' => 'Talent Acquisition & HR Specialist',
                'department_id' => $deptHrf->id,
                'position_id' => $posRec->id,
                'office_location_id' => $hq?->id,
                'employment_type' => 'pkwt',
                'work_mode' => 'onsite',
                'salary_min' => 7000000,
                'salary_max' => 9500000,
                'show_salary' => true,
                'quota' => 1,
                'status' => 'published',
                'published_at' => now()->subDays(3),
                'closing_date' => now()->addDays(20)->toDateString(),
                'description' => 'Mengelola proses rekrutmen end-to-end mulai dari sourcing kandidat, penjadwalan interview, administrasi PKWT, hingga onboarding karyawan baru.',
                'requirements' => "- Pendidikan minimal S1 Psikologi / Manajemen SDM\n- Pengalaman minimal 1 tahun di bidang rekrutmen & administrasi PKWT\n- Memahami UU Ketenagakerjaan & regulasi PKWT terbaru\n- Komunikatif, teliti, dan terorganisir",
                'benefits' => "- BPJS Kesehatan & Ketenagakerjaan\n- Bonus performa rekrutmen\n- Pelatihan sertifikasi HR",
                'created_by' => $hrUser?->id,
            ],
            [
                'slug' => 'digital-marketing-specialist-bandung',
                'title' => 'Digital Marketing Specialist',
                'department_id' => $deptMkt->id,
                'position_id' => $posDig->id,
                'office_location_id' => $bdg?->id,
                'employment_type' => 'pkwt',
                'work_mode' => 'onsite',
                'salary_min' => 6500000,
                'salary_max' => 9500000,
                'show_salary' => true,
                'quota' => 1,
                'status' => 'published',
                'published_at' => now()->subDays(2),
                'closing_date' => now()->addDays(30)->toDateString(),
                'description' => 'Merancang dan mengeksekusi kampanye pemasaran digital lintas kanal (Meta Ads, Google Ads, SEO) untuk mendorong pertumbuhan akuisisi mitra bisnis.',
                'requirements' => "- Pengalaman minimal 1-2 tahun mengelola kampanye berbayar dan analitik\n- Menguasai Google Analytics 4 dan copywriting Bahasa Indonesia yang persuasif\n- Mampu bekerja kolaboratif dengan tim kreatif",
                'benefits' => "- BPJS lengkap\n- Tunjangan internet dan transportasi\n- Lingkungan kerja kolaboratif",
                'created_by' => $hrUser?->id,
            ],
            [
                'slug' => 'general-affairs-asset-coordinator',
                'title' => 'General Affairs & Asset Coordinator',
                'department_id' => $deptOps->id,
                'position_id' => $posOps->id,
                'office_location_id' => $hq?->id,
                'employment_type' => 'pkwt',
                'work_mode' => 'onsite',
                'salary_min' => 6000000,
                'salary_max' => 8000000,
                'show_salary' => false,
                'quota' => 1,
                'status' => 'draft',
                'published_at' => null,
                'closing_date' => now()->addDays(40)->toDateString(),
                'description' => 'Bertanggung jawab atas pengelolaan fasilitas kantor, inventaris aset perusahaan, serta pemeliharaan kendaraan dan ruang rapat.',
                'requirements' => "- Minimal D3/S1 semua jurusan\n- Terbiasa mengelola inventaris dan vendor pengadaan\n- Memiliki SIM A aktif menjadi nilai tambah",
                'benefits' => '- BPJS lengkap dan uang makan harian',
                'created_by' => $hrUser?->id,
            ],
            [
                'slug' => 'quality-assurance-automation-engineer',
                'title' => 'Quality Assurance Engineer',
                'department_id' => $deptIt->id,
                'position_id' => $posQae->id,
                'office_location_id' => $hq?->id,
                'employment_type' => 'pkwt',
                'work_mode' => 'hybrid',
                'salary_min' => 7500000,
                'salary_max' => 11000000,
                'show_salary' => true,
                'quota' => 1,
                'status' => 'published',
                'published_at' => now()->subDay(),
                'closing_date' => now()->addDays(28)->toDateString(),
                'description' => 'Menjamin kualitas rilis aplikasi web melalui penyusunan skenario uji, pengujian API, dan otomasi end-to-end.',
                'requirements' => "- Pengalaman minimal 1 tahun sebagai QA Engineer\n- Menguasai penyusunan test case dan bug tracking\n- Familiar dengan Playwright atau PHPUnit",
                'benefits' => '- BPJS lengkap dan tunjangan kesehatan tambahan',
                'created_by' => $hrUser?->id,
            ],
        ];

        foreach ($jobs as $job) {
            JobPosting::query()->updateOrCreate(['slug' => $job['slug']], $job);
        }

        $fsdJob = JobPosting::query()->where('slug', 'full-stack-laravel-react-developer')->firstOrFail();

        // Sample Applicant 1 (Interview Stage with scheduled interview for demo tracking)
        $applicant1 = Applicant::query()->updateOrCreate(
            ['application_code' => 'APP-2026-0001'],
            [
                'job_posting_id' => $fsdJob->id,
                'tracking_token' => 'DemoTrackToken0001HRIS2026Recruitment001',
                'full_name' => 'Andi Setiawan',
                'email' => 'andi.setiawan@example.com',
                'phone' => '081299887890',
                'nik' => '3216041204960004',
                'birth_place' => 'Depok',
                'birth_date' => '1996-04-12',
                'gender' => 'L',
                'address' => 'Jl. Margonda Raya No. 210, Depok, Jawa Barat',
                'last_education' => 'S1 Teknik Informatika',
                'institution' => 'Universitas Indonesia',
                'years_of_experience' => 3,
                'expected_salary' => 12000000,
                'portfolio_url' => 'https://github.com/andisetiawan-demo',
                'cover_letter' => 'Saya berpengalaman membangun aplikasi Laravel dan React untuk sistem ERP dan HRIS.',
                'cv_path' => 'cv/demo-andi-setiawan.pdf',
                'cv_original_name' => 'CV_Andi_Setiawan.pdf',
                'stage' => ApplicantStage::InterviewHr,
                'hr_notes' => 'Pengalaman sesuai kualifikasi Laravel & React.',
                'applied_at' => now()->subDays(2),
            ]
        );

        Interview::query()->updateOrCreate(
            ['applicant_id' => $applicant1->id, 'stage_name' => 'Interview HRD'],
            [
                'scheduled_at' => now()->addDays(2)->setTime(10, 0),
                'duration_minutes' => 45,
                'method' => InterviewMethod::Online,
                'meeting_or_maps_url' => 'https://meet.google.com/hris-demo-interview',
                'pic_user_id' => $hrUser?->id,
                'pic_name' => 'Nadia Kusuma',
                'pic_phone' => '081220003002',
                'hr_notes' => 'Mohon bergabung 10 menit sebelum jadwal dimulai dan siapkan portofolio proyek.',
                'candidate_response' => InterviewResponse::Pending,
                'created_by' => $hrUser?->id,
            ]
        );

        Announcement::query()->updateOrCreate(
            ['slug' => 'kebijakan-absensi-gps-dan-jam-kerja-2026'],
            [
                'title' => 'Pembaruan Kebijakan Absensi GPS & Jam Kerja Reguler',
                'category' => 'hr_policy',
                'content' => 'Seluruh karyawan diharapkan melakukan clock-in maksimal pukul 08:45 WIB (toleransi 15 menit) melalui portal ESS di area kantor pusat atau cabang masing-masing.',
                'is_pinned' => true,
                'published_at' => now()->subDays(1),
                'is_active' => true,
                'created_by' => $hrUser?->id,
            ]
        );

        Announcement::query()->updateOrCreate(
            ['slug' => 'jadwal-cut-off-payroll-bulanan'],
            [
                'title' => 'Informasi Jadwal Cut-Off Absensi & Payroll Bulanan',
                'category' => 'general',
                'content' => 'Periode cut-off absensi, lembur, dan reimbursement berlaku dari tanggal 26 bulan berjalan hingga tanggal 25 bulan berikutnya. Pastikan seluruh pengajuan telah disetujui atasan sebelum tanggal cut-off.',
                'is_pinned' => false,
                'published_at' => now()->subHours(6),
                'is_active' => true,
                'created_by' => $hrUser?->id,
            ]
        );
    }
}
