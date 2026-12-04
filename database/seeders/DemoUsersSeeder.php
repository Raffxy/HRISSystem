<?php

namespace Database\Seeders;

use App\Enums\EmploymentStatus;
use App\Enums\UserRole;
use App\Models\ApprovalLine;
use App\Models\Department;
use App\Models\Employee;
use App\Models\OfficeLocation;
use App\Models\Position;
use App\Models\User;
use App\Models\WorkSchedule;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoUsersSeeder extends Seeder
{
    public function run(): void
    {
        $hq = OfficeLocation::query()->where('code', 'HQ-JKT')->first();
        $schedule = WorkSchedule::query()->where('code', 'REG-01')->first();

        $deptHrf = Department::query()->where('code', 'HRF')->firstOrFail();
        $deptIt = Department::query()->where('code', 'IT')->firstOrFail();
        $deptOps = Department::query()->where('code', 'OPS')->firstOrFail();

        $posDirector = Position::query()->where('code', 'DIR-HRF')->firstOrFail();
        $posHrfLead = Position::query()->where('code', 'HRF-LEAD')->firstOrFail();
        $posItManager = Position::query()->where('code', 'IT-MGR')->firstOrFail();
        $posItDev = Position::query()->where('code', 'IT-FSD')->firstOrFail();
        $posOpsStaff = Position::query()->where('code', 'OPS-GA')->firstOrFail();

        $password = Hash::make('Password123!');

        // 1. Super Admin
        $superAdminUser = User::query()->updateOrCreate(
            ['email' => 'superadmin@hris.local'],
            ['name' => 'Raka Pratama', 'password' => $password, 'email_verified_at' => now(), 'is_active' => true]
        );
        $superAdminUser->syncRoles([UserRole::SuperAdmin->value]);

        $superAdminEmp = Employee::query()->updateOrCreate(
            ['employee_code' => 'EMP-2026-0001'],
            [
                'user_id' => $superAdminUser->id,
                'nik' => '3171011205850001',
                'npwp' => '09.123.456.7-011.000',
                'full_name' => 'Raka Pratama',
                'email' => 'superadmin@hris.local',
                'phone' => '081110002001',
                'birth_place' => 'Jakarta',
                'birth_date' => '1985-05-12',
                'gender' => 'L',
                'marital_status' => 'K/2',
                'religion' => 'Islam',
                'address' => 'Jl. Kemang Raya No. 18, Jakarta Selatan',
                'department_id' => $deptHrf->id,
                'position_id' => $posDirector->id,
                'office_location_id' => $hq?->id,
                'work_schedule_id' => $schedule?->id,
                'employment_status' => EmploymentStatus::Pkwtt,
                'join_date' => '2024-01-02',
                'base_salary' => 28000000,
                'fixed_allowance' => 4500000,
                'annual_leave_quota' => 12,
                'annual_leave_used' => 0,
                'is_active' => true,
            ]
        );

        // 2. HR & Finance
        $hrUser = User::query()->updateOrCreate(
            ['email' => 'hr@hris.local'],
            ['name' => 'Nadia Kusuma', 'password' => $password, 'email_verified_at' => now(), 'is_active' => true]
        );
        $hrUser->syncRoles([UserRole::HrFinance->value]);

        $hrEmp = Employee::query()->updateOrCreate(
            ['employee_code' => 'EMP-2026-0002'],
            [
                'user_id' => $hrUser->id,
                'nik' => '3174025408920002',
                'npwp' => '09.223.456.7-011.000',
                'full_name' => 'Nadia Kusuma',
                'email' => 'hr@hris.local',
                'phone' => '081220003002',
                'birth_place' => 'Bandung',
                'birth_date' => '1992-08-14',
                'gender' => 'P',
                'marital_status' => 'TK/0',
                'religion' => 'Islam',
                'address' => 'Jl. Tebet Barat Dalam No. 45, Jakarta Selatan',
                'department_id' => $deptHrf->id,
                'position_id' => $posHrfLead->id,
                'manager_id' => $superAdminEmp->id,
                'office_location_id' => $hq?->id,
                'work_schedule_id' => $schedule?->id,
                'employment_status' => EmploymentStatus::Pkwtt,
                'join_date' => '2024-03-01',
                'base_salary' => 15000000,
                'fixed_allowance' => 2500000,
                'annual_leave_quota' => 12,
                'annual_leave_used' => 1,
                'is_active' => true,
            ]
        );

        // 3. Manager / Kepala Divisi (IT)
        $managerUser = User::query()->updateOrCreate(
            ['email' => 'manager.it@hris.local'],
            ['name' => 'Dimas Wijaya', 'password' => $password, 'email_verified_at' => now(), 'is_active' => true]
        );
        $managerUser->syncRoles([UserRole::Manager->value]);

        $managerEmp = Employee::query()->updateOrCreate(
            ['employee_code' => 'EMP-2026-0003'],
            [
                'user_id' => $managerUser->id,
                'nik' => '3275031803900003',
                'npwp' => '09.323.456.7-011.000',
                'full_name' => 'Dimas Wijaya',
                'email' => 'manager.it@hris.local',
                'phone' => '081330004003',
                'birth_place' => 'Surabaya',
                'birth_date' => '1990-03-18',
                'gender' => 'L',
                'marital_status' => 'K/1',
                'religion' => 'Kristen',
                'address' => 'Jl. Bintaro Jaya Sektor 7, Tangerang Selatan',
                'department_id' => $deptIt->id,
                'position_id' => $posItManager->id,
                'manager_id' => $superAdminEmp->id,
                'office_location_id' => $hq?->id,
                'work_schedule_id' => $schedule?->id,
                'employment_status' => EmploymentStatus::Pkwtt,
                'join_date' => '2024-06-01',
                'base_salary' => 18500000,
                'fixed_allowance' => 3000000,
                'annual_leave_quota' => 12,
                'annual_leave_used' => 2,
                'is_active' => true,
            ]
        );

        // 4. Karyawan / Staff (Divisi IT - berada di bawah Dimas Wijaya)
        $staffUser = User::query()->updateOrCreate(
            ['email' => 'staff@hris.local'],
            ['name' => 'Siti Rahmawati', 'password' => $password, 'email_verified_at' => now(), 'is_active' => true]
        );
        $staffUser->syncRoles([UserRole::Employee->value]);

        $staffEmp = Employee::query()->updateOrCreate(
            ['employee_code' => 'EMP-2026-0004'],
            [
                'user_id' => $staffUser->id,
                'nik' => '3216056207970004',
                'npwp' => '09.423.456.7-011.000',
                'full_name' => 'Siti Rahmawati',
                'email' => 'staff@hris.local',
                'phone' => '081288990890',
                'birth_place' => 'Bekasi',
                'birth_date' => '1997-07-22',
                'gender' => 'P',
                'marital_status' => 'TK/0',
                'religion' => 'Islam',
                'address' => 'Jl. Ahmad Yani No. 112, Bekasi Selatan',
                'department_id' => $deptIt->id,
                'position_id' => $posItDev->id,
                'manager_id' => $managerEmp->id,
                'office_location_id' => $hq?->id,
                'work_schedule_id' => $schedule?->id,
                'employment_status' => EmploymentStatus::Pkwt,
                'join_date' => '2026-01-05',
                'contract_end_date' => '2026-12-31',
                'base_salary' => 10500000,
                'fixed_allowance' => 1500000,
                'annual_leave_quota' => 12,
                'annual_leave_used' => 0,
                'is_active' => true,
            ]
        );

        // 5. Karyawan tambahan di divisi OPS untuk menguji pembatasan divisi Manager IT
        $opsUser = User::query()->updateOrCreate(
            ['email' => 'staff.ops@hris.local'],
            ['name' => 'Budi Santoso', 'password' => $password, 'email_verified_at' => now(), 'is_active' => true]
        );
        $opsUser->syncRoles([UserRole::Employee->value]);

        Employee::query()->updateOrCreate(
            ['employee_code' => 'EMP-2026-0005'],
            [
                'user_id' => $opsUser->id,
                'nik' => '3175081509950005',
                'full_name' => 'Budi Santoso',
                'email' => 'staff.ops@hris.local',
                'phone' => '081599887766',
                'birth_place' => 'Yogyakarta',
                'birth_date' => '1995-09-15',
                'gender' => 'L',
                'marital_status' => 'K/0',
                'religion' => 'Islam',
                'address' => 'Jl. Pondok Kelapa Raya No. 7, Jakarta Timur',
                'department_id' => $deptOps->id,
                'position_id' => $posOpsStaff->id,
                'manager_id' => $superAdminEmp->id,
                'office_location_id' => $hq?->id,
                'work_schedule_id' => $schedule?->id,
                'employment_status' => EmploymentStatus::Pkwt,
                'join_date' => '2026-02-01',
                'contract_end_date' => '2027-01-31',
                'base_salary' => 6500000,
                'fixed_allowance' => 850000,
                'annual_leave_quota' => 12,
                'annual_leave_used' => 1,
                'is_active' => true,
            ]
        );

        // Set Department Heads & Default Approval Lines
        $deptHrf->update(['head_employee_id' => $hrEmp->id]);
        $deptIt->update(['head_employee_id' => $managerEmp->id]);

        ApprovalLine::query()->updateOrCreate(
            ['department_id' => $deptIt->id, 'employee_id' => null, 'module' => 'all', 'level' => 1],
            ['approver_employee_id' => $managerEmp->id, 'is_active' => true]
        );
        ApprovalLine::query()->updateOrCreate(
            ['department_id' => $deptOps->id, 'employee_id' => null, 'module' => 'all', 'level' => 1],
            ['approver_employee_id' => $superAdminEmp->id, 'is_active' => true]
        );
    }
}
