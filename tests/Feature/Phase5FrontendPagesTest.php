<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class Phase5FrontendPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_all_primary_role_pages_render_with_existing_react_components(): void
    {
        config(['inertia.testing.ensure_pages_exist' => true]);

        $this->get('/')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Career/Index'));
        $this->get('/karir')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Career/Index'));
        $this->get('/login')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Auth/Login'));

        $staff = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $this->actingAs($staff);

        foreach ([
            '/dashboard' => 'Dashboard/Index',
            '/ess/attendance' => 'ESS/Attendance/Index',
            '/ess/leaves' => 'ESS/Leaves/Index',
            '/ess/overtimes' => 'ESS/Overtimes/Index',
            '/ess/payslips' => 'ESS/Payslips/Index',
            '/ess/reimbursements' => 'ESS/Reimbursements/Index',
            '/ess/cash-advances' => 'ESS/CashAdvances/Index',
            '/ess/room-bookings' => 'ESS/RoomBookings/Index',
            '/ess/assets' => 'ESS/Assets/Index',
            '/ess/announcements' => 'ESS/Announcements/Index',
        ] as $url => $component) {
            $this->get($url)->assertOk()->assertInertia(fn (Assert $p) => $p->component($component));
        }

        $manager = User::query()->where('email', 'manager.it@hris.local')->firstOrFail();
        $this->actingAs($manager);
        $this->get('/manager/team-attendance')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Manager/TeamAttendance'));
        $this->get('/manager/approvals')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Manager/Approvals'));

        $hr = User::query()->where('email', 'hr@hris.local')->firstOrFail();
        $this->actingAs($hr);
        foreach ([
            '/hr/recruitment/jobs' => 'HR/Recruitment/Jobs',
            '/hr/recruitment/applicants' => 'HR/Recruitment/Applicants',
            '/hr/pkwt-templates' => 'HR/Recruitment/PkwtTemplates',
            '/hr/employees' => 'HR/Employees/Index',
            '/hr/attendance' => 'HR/Attendance/Index',
            '/hr/payroll' => 'HR/Payroll/Index',
            '/hr/reimbursements' => 'HR/Finance/Reimbursements',
            '/hr/cash-advances' => 'HR/Finance/CashAdvances',
            '/hr/assets' => 'HR/GA/Assets',
            '/hr/letters' => 'HR/GA/Letters',
            '/hr/announcements' => 'HR/GA/Announcements',
        ] as $url => $component) {
            $this->get($url)->assertOk()->assertInertia(fn (Assert $p) => $p->component($component));
        }

        $admin = User::query()->where('email', 'superadmin@hris.local')->firstOrFail();
        $this->actingAs($admin);
        foreach ([
            '/admin/masters' => 'Admin/Masters/Index',
            '/admin/policies' => 'Admin/Policies/Index',
            '/admin/users' => 'Admin/Users/Index',
            '/admin/audit-logs' => 'Admin/AuditLogs/Index',
        ] as $url => $component) {
            $this->get($url)->assertOk()->assertInertia(fn (Assert $p) => $p->component($component));
        }
    }
}
