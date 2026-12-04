<?php

namespace Tests\Feature;

use App\Models\Applicant;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\PayrollRun;
use App\Models\Payslip;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase2AuthAndMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_active_user_can_login_and_inactive_user_is_rejected(): void
    {
        $response = $this->post('/login', [
            'email' => 'hr@hris.local',
            'password' => 'Password123!',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'auth.login',
            'actor_identifier' => 'hr@hris.local',
        ]);

        $this->post('/logout')->assertRedirect('/login');
        $this->assertGuest();

        $inactiveUser = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $inactiveUser->update(['is_active' => false]);

        $blockedResponse = $this->post('/login', [
            'email' => 'staff@hris.local',
            'password' => 'Password123!',
        ]);

        $blockedResponse->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_manager_department_scope_blocks_cross_department_access(): void
    {
        $manager = User::query()->where('email', 'manager.it@hris.local')->firstOrFail();
        $itEmployee = Employee::query()->where('email', 'staff@hris.local')->firstOrFail();
        $opsEmployee = Employee::query()->where('email', 'staff.ops@hris.local')->firstOrFail();
        $opsDept = Department::query()->where('code', 'OPS')->firstOrFail();

        $this->actingAs($manager);

        $this->get("/manager/scope-check/{$itEmployee->id}")
            ->assertOk()
            ->assertJson(['scoped_department_id' => $itEmployee->department_id]);

        $this->get("/manager/scope-check/{$opsEmployee->id}")
            ->assertForbidden();

        $this->get("/manager/scope-check?department_id={$opsDept->id}")
            ->assertForbidden();
    }

    public function test_employee_cannot_access_manager_routes(): void
    {
        $staff = User::query()->where('email', 'staff@hris.local')->firstOrFail();

        $this->actingAs($staff)
            ->get('/manager/scope-check')
            ->assertForbidden();
    }

    public function test_private_file_storage_enforces_role_and_ownership_authorization(): void
    {
        Storage::fake('local');

        $hr = User::query()->where('email', 'hr@hris.local')->firstOrFail();
        $managerIt = User::query()->where('email', 'manager.it@hris.local')->firstOrFail();
        $staffIt = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $staffOps = User::query()->where('email', 'staff.ops@hris.local')->firstOrFail();

        $applicant = Applicant::query()->firstOrFail();
        Storage::disk('local')->put($applicant->cv_path, '%PDF-1.4 dummy cv');

        // Unauthenticated -> login
        $this->get("/files/private/cv/{$applicant->id}")->assertRedirect('/login');

        // Staff cannot access CV, HR can
        $this->actingAs($staffIt)->get("/files/private/cv/{$applicant->id}")->assertForbidden();
        $this->actingAs($hr)->get("/files/private/cv/{$applicant->id}")->assertOk();

        // Payslip: unpublished blocked for owner, published allowed for owner, blocked for others
        $run = PayrollRun::query()->create([
            'period_code' => '2026-11',
            'period_label' => 'November 2026',
            'attendance_start_date' => '2026-10-26',
            'attendance_end_date' => '2026-11-25',
        ]);
        $itEmployee = $staffIt->employee;
        $payslipPath = 'payslips/SLP-202611-0004.pdf';
        Storage::disk('local')->put($payslipPath, '%PDF-1.4 dummy payslip');

        $payslip = Payslip::query()->create([
            'payroll_run_id' => $run->id,
            'employee_id' => $itEmployee->id,
            'payslip_number' => 'SLP-202611-0004',
            'pdf_path' => $payslipPath,
            'is_published' => false,
        ]);

        $this->actingAs($staffIt)->get("/files/private/payslip/{$payslip->id}")->assertForbidden();

        $payslip->update(['is_published' => true, 'published_at' => now()]);
        $this->actingAs($staffIt)->get("/files/private/payslip/{$payslip->id}")->assertOk();
        $this->actingAs($staffOps)->get("/files/private/payslip/{$payslip->id}")->assertForbidden();

        // Leave attachment: owner & same-department manager allowed, other-department employee denied
        $leaveType = LeaveType::query()->where('code', 'SAKIT')->firstOrFail();
        $leavePath = 'leaves/surat-dokter-1.pdf';
        Storage::disk('local')->put($leavePath, '%PDF-1.4 dummy leave');

        $leave = LeaveRequest::query()->create([
            'employee_id' => $itEmployee->id,
            'leave_type_id' => $leaveType->id,
            'start_date' => '2026-11-26',
            'end_date' => '2026-11-26',
            'total_days' => 1,
            'reason' => 'Sakit demam',
            'attachment_path' => $leavePath,
        ]);

        $this->actingAs($staffIt)->get("/files/private/leave/{$leave->id}")->assertOk();
        $this->actingAs($managerIt)->get("/files/private/leave/{$leave->id}")->assertOk();
        $this->actingAs($staffOps)->get("/files/private/leave/{$leave->id}")->assertForbidden();
    }

    public function test_tracking_token_middleware_validates_format_and_existence(): void
    {
        $applicant = Applicant::query()->firstOrFail();

        $this->get('/tracking/short-token/verify')->assertNotFound();
        $this->get('/tracking/'.str_repeat('Z', 40).'/verify')->assertNotFound();

        $this->get("/tracking/{$applicant->tracking_token}/verify")
            ->assertOk()
            ->assertJson([
                'application_code' => $applicant->application_code,
                'masked_nik' => '3216xxxxxxxx0004',
            ]);
    }
}
