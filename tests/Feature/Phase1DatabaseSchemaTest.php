<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Applicant;
use App\Models\Department;
use App\Models\Employee;
use App\Models\JobPosting;
use App\Models\PkwtTemplate;
use App\Models\Position;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase1DatabaseSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_populates_roles_masters_demo_users_and_jobs_idempotently(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(4, Department::query()->count());
        $this->assertSame(10, Position::query()->count());
        $this->assertSame(5, JobPosting::query()->count());
        $this->assertSame(4, JobPosting::query()->where('status', 'published')->count());
        $this->assertSame(1, PkwtTemplate::query()->where('is_default', true)->count());

        $superAdmin = User::query()->where('email', 'superadmin@hris.local')->first();
        $hrFinance = User::query()->where('email', 'hr@hris.local')->first();
        $manager = User::query()->where('email', 'manager.it@hris.local')->first();
        $staff = User::query()->where('email', 'staff@hris.local')->first();

        $this->assertNotNull($superAdmin);
        $this->assertNotNull($hrFinance);
        $this->assertNotNull($manager);
        $this->assertNotNull($staff);

        $this->assertTrue($superAdmin->hasRole(UserRole::SuperAdmin->value));
        $this->assertTrue($hrFinance->hasRole(UserRole::HrFinance->value));
        $this->assertTrue($manager->hasRole(UserRole::Manager->value));
        $this->assertTrue($staff->hasRole(UserRole::Employee->value));

        $staffEmployee = Employee::query()->where('user_id', $staff->id)->first();
        $managerEmployee = Employee::query()->where('user_id', $manager->id)->first();

        $this->assertNotNull($staffEmployee);
        $this->assertNotNull($managerEmployee);
        $this->assertSame($managerEmployee->id, $staffEmployee->manager_id);
        $this->assertSame($staffEmployee->department_id, $managerEmployee->department_id);
        $this->assertSame(12, $staffEmployee->remainingAnnualLeave());
    }

    public function test_applicant_masks_sensitive_nik_and_phone_numbers(): void
    {
        $this->seed(DatabaseSeeder::class);

        $applicant = Applicant::query()->where('application_code', 'APP-2026-0001')->firstOrFail();

        $this->assertSame(40, strlen($applicant->tracking_token));
        $this->assertSame('3216xxxxxxxx0004', $applicant->maskedNik());
        $this->assertSame('0812xxxxx890', $applicant->maskedPhone());
        $this->assertCount(1, $applicant->interviews);
        $this->assertNotNull($applicant->jobPosting);
    }
}
