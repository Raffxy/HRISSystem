<?php

namespace Tests\Feature;

use App\Enums\ApplicantStage;
use App\Enums\EmploymentStatus;
use App\Enums\InterviewResponse;
use App\Enums\PkwtCandidateStatus;
use App\Enums\PkwtPdfStatus;
use App\Enums\UserRole;
use App\Jobs\GeneratePkwtPdfJob;
use App\Mail\EmployeeCredentialsMail;
use App\Mail\InterviewScheduledMail;
use App\Mail\PkwtContractMail;
use App\Mail\TrackingLinkMail;
use App\Models\Applicant;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Interview;
use App\Models\JobPosting;
use App\Models\PkwtContract;
use App\Models\Position;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class Phase3RecruitmentAndPkwtTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        config(['inertia.testing.ensure_pages_exist' => false]);
        $this->withoutVite();
    }

    public function test_candidate_can_browse_careers_and_apply_without_login(): void
    {
        Storage::fake('local');
        Mail::fake();

        $job = JobPosting::query()->where('status', 'published')->firstOrFail();

        $this->get('/karir')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Career/Index')
                ->has('jobs.data')
            );

        $this->get("/karir/{$job->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Career/Show')
                ->where('job.slug', $job->slug)
            );

        $cv = UploadedFile::fake()->create('cv-pelamar.pdf', 250, 'application/pdf');

        $response = $this->post("/karir/{$job->slug}/lamar", [
            'full_name' => 'Dewi Lestari',
            'email' => 'dewi.lestari@example.com',
            'phone' => '081234567890',
            'nik' => '3273014506980007',
            'birth_place' => 'Bandung',
            'birth_date' => '1998-06-15',
            'gender' => 'P',
            'address' => 'Jl. Dago Atas No. 10, Bandung',
            'last_education' => 'S1 Sistem Informasi',
            'institution' => 'Institut Teknologi Bandung',
            'years_of_experience' => 2,
            'expected_salary' => 11000000,
            'cv' => $cv,
        ]);

        $applicant = Applicant::query()->where('email', 'dewi.lestari@example.com')->firstOrFail();

        $response->assertRedirect(route('tracking.show', ['token' => $applicant->tracking_token]));
        $this->assertSame(40, strlen($applicant->tracking_token));
        $this->assertSame(ApplicantStage::Applied, $applicant->stage);
        Storage::disk('local')->assertExists($applicant->cv_path);

        Mail::assertQueued(TrackingLinkMail::class, fn (TrackingLinkMail $mail): bool => $mail->hasTo('dewi.lestari@example.com'));

        // Duplicate application to same job is rejected
        $this->post("/karir/{$job->slug}/lamar", [
            'full_name' => 'Dewi Lestari',
            'email' => 'dewi.lestari@example.com',
            'phone' => '081234567890',
            'nik' => '3273014506980007',
            'birth_place' => 'Bandung',
            'birth_date' => '1998-06-15',
            'gender' => 'P',
            'address' => 'Jl. Dago Atas No. 10, Bandung',
            'last_education' => 'S1 Sistem Informasi',
            'years_of_experience' => 2,
            'cv' => UploadedFile::fake()->create('cv2.pdf', 100, 'application/pdf'),
        ])->assertSessionHasErrors('email');
    }

    public function test_tracking_page_masks_sensitive_data_and_allows_interview_response(): void
    {
        Mail::fake();

        $hr = User::query()->where('email', 'hr@hris.local')->firstOrFail();
        $applicant = Applicant::query()->where('application_code', 'APP-2026-0001')->firstOrFail();

        // Staff role cannot access HR recruitment endpoints
        $staff = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $this->actingAs($staff)->get('/hr/recruitment/applicants')->assertForbidden();

        // HR schedules an offline interview
        $this->actingAs($hr)->post("/hr/recruitment/applicants/{$applicant->id}/interviews", [
            'stage_name' => 'Interview User',
            'scheduled_at' => now()->addDays(4)->format('Y-m-d H:i:s'),
            'duration_minutes' => 60,
            'method' => 'offline',
            'location_address' => 'SCBD Jakarta Selatan Lantai 12',
            'meeting_or_maps_url' => 'https://maps.google.com/?q=-6.224697,106.809921',
            'pic_name' => 'Dimas Wijaya',
            'pic_phone' => '081330004003',
            'hr_notes' => 'Bawa KTP asli untuk akses resepsionis.',
        ])->assertRedirect();

        Mail::assertQueued(InterviewScheduledMail::class);

        $interview = Interview::query()
            ->where('applicant_id', $applicant->id)
            ->where('stage_name', 'Interview User')
            ->firstOrFail();

        // Candidate views tracking page without auth: sensitive NIK & phone must be masked
        $this->get("/tracking/{$applicant->tracking_token}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Tracking/Show')
                ->where('applicant.masked_nik', '3216xxxxxxxx0004')
                ->where('applicant.masked_phone', '0812xxxxx890')
                ->missing('applicant.nik')
                ->missing('applicant.phone')
                ->has('interviews', 2)
            );

        // Candidate requests reschedule without reason -> validation error
        $this->patch("/tracking/{$applicant->tracking_token}/interviews/{$interview->id}", [
            'candidate_response' => 'reschedule_requested',
        ])->assertSessionHasErrors('candidate_notes');

        // Candidate requests reschedule with reason -> success
        $this->patch("/tracking/{$applicant->tracking_token}/interviews/{$interview->id}", [
            'candidate_response' => 'reschedule_requested',
            'candidate_notes' => 'Mohon dijadwalkan pukul 14:00 WIB karena bentrok ujian.',
        ])->assertRedirect();

        $interview->refresh();
        $this->assertSame(InterviewResponse::RescheduleRequested, $interview->candidate_response);
        $this->assertNotNull($interview->responded_at);
    }

    public function test_hiring_renders_pkwt_pdf_via_queue_and_candidate_acceptance_converts_to_employee(): void
    {
        Storage::fake('local');
        Mail::fake();
        Queue::fake([GeneratePkwtPdfJob::class]);

        $hr = User::query()->where('email', 'hr@hris.local')->firstOrFail();
        $applicant = Applicant::query()->where('application_code', 'APP-2026-0001')->firstOrFail();
        $deptIt = Department::query()->where('code', 'IT')->firstOrFail();
        $posFsd = Position::query()->where('code', 'IT-FSD')->firstOrFail();

        $this->actingAs($hr)->post("/hr/recruitment/applicants/{$applicant->id}/hire", [
            'department_id' => $deptIt->id,
            'position_id' => $posFsd->id,
            'base_salary' => 11500000,
            'allowance' => 1500000,
            'start_date' => '2026-12-01',
            'end_date' => '2027-11-30',
            'work_location' => 'Kantor Pusat Jakarta Selatan',
            'additional_terms' => 'Masa evaluasi kinerja setiap 3 bulan.',
        ])->assertRedirect();

        $applicant->refresh();
        $this->assertSame(ApplicantStage::Hired, $applicant->stage);
        $this->assertNotNull($applicant->hired_at);

        $contract = PkwtContract::query()->where('applicant_id', $applicant->id)->firstOrFail();
        $this->assertStringContainsString('Andi Setiawan', $contract->rendered_html);
        $this->assertStringContainsString('3216041204960004', $contract->rendered_html);
        $this->assertStringContainsString('Rp 11.500.000', $contract->rendered_html);
        $this->assertStringContainsString('Rp 1.500.000', $contract->rendered_html);
        $this->assertStringContainsString($contract->contract_number, $contract->rendered_html);
        $this->assertStringNotContainsString('{{nama_kandidat}}', $contract->rendered_html);

        Queue::assertPushed(GeneratePkwtPdfJob::class, fn (GeneratePkwtPdfJob $job): bool => $job->pkwtContractId === $contract->id);

        // Execute the job synchronously to verify real DomPDF output + private storage + attachment email
        app()->call([new GeneratePkwtPdfJob($contract->id), 'handle']);

        $contract->refresh();
        $this->assertSame(PkwtPdfStatus::Ready, $contract->pdf_status);
        $this->assertNotNull($contract->pdf_path);
        $this->assertStringStartsWith('pkwt/', $contract->pdf_path);
        Storage::disk('local')->assertExists($contract->pdf_path);
        $this->assertStringStartsWith('%PDF', Storage::disk('local')->get($contract->pdf_path));

        Mail::assertSent(PkwtContractMail::class, function (PkwtContractMail $mail) use ($applicant): bool {
            return $mail->hasTo($applicant->email) && count($mail->attachments()) === 1;
        });

        // Candidate can download PKWT PDF via token URL
        $this->get("/tracking/{$applicant->tracking_token}/pkwt/{$contract->id}/download")
            ->assertOk();

        // Candidate accepts PKWT -> DB::transaction() creates Employee + User(employee) + queues credentials mail
        $this->post("/tracking/{$applicant->tracking_token}/pkwt/{$contract->id}/respond", [
            'decision' => 'accepted',
            'signed_name' => 'Andi Setiawan',
            'notes' => 'Saya menyetujui seluruh pasal kontrak PKWT.',
        ])->assertRedirect();

        $contract->refresh();
        $applicant->refresh();

        $this->assertSame(PkwtCandidateStatus::Accepted, $contract->candidate_status);
        $this->assertNotNull($applicant->converted_at);

        $employee = Employee::query()->where('applicant_id', $applicant->id)->firstOrFail();
        $this->assertSame('Andi Setiawan', $employee->full_name);
        $this->assertSame(EmploymentStatus::Pkwt, $employee->employment_status);
        $this->assertSame((float) 11500000, (float) $employee->base_salary);

        $user = User::query()->findOrFail($employee->user_id);
        $this->assertTrue($user->hasRole(UserRole::Employee->value));

        Mail::assertQueued(EmployeeCredentialsMail::class, fn (EmployeeCredentialsMail $mail): bool => $mail->hasTo($applicant->email));
    }
}
