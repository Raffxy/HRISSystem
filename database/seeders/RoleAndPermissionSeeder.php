<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            // Recruitment & PKWT
            'recruitment.view',
            'recruitment.manage_jobs',
            'recruitment.manage_applicants',
            'recruitment.schedule_interviews',
            'pkwt.manage_templates',
            'pkwt.issue',
            // Employees & Attendance
            'employees.view_all',
            'employees.manage',
            'attendance.clock',
            'attendance.view_department',
            'attendance.view_all',
            'attendance.export',
            // Leave & Overtime
            'leave.request_self',
            'leave.approve_department',
            'leave.approve_all',
            'overtime.request_self',
            'overtime.approve_department',
            'overtime.approve_all',
            // Payroll, Reimbursement & Cash Advance
            'payslips.view_self',
            'payroll.manage',
            'payroll.export',
            'reimbursement.request_self',
            'reimbursement.verify',
            'cash_advance.request_self',
            'cash_advance.verify',
            // General Affairs
            'room_booking.manage_self',
            'room_booking.manage_all',
            'assets.view',
            'assets.borrow_self',
            'assets.manage',
            'letters.generate',
            'announcements.view',
            'announcements.manage',
            // Super Admin Master & Audit
            'masters.manage',
            'policies.manage',
            'users.manage_rbac',
            'audit_logs.view',
        ];

        foreach ($permissions as $permission) {
            Permission::query()->firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        $employeePermissions = [
            'attendance.clock',
            'leave.request_self',
            'overtime.request_self',
            'payslips.view_self',
            'reimbursement.request_self',
            'cash_advance.request_self',
            'room_booking.manage_self',
            'assets.view',
            'assets.borrow_self',
            'announcements.view',
        ];

        $managerPermissions = array_merge($employeePermissions, [
            'attendance.view_department',
            'leave.approve_department',
            'overtime.approve_department',
        ]);

        $hrFinancePermissions = array_merge($employeePermissions, [
            'recruitment.view',
            'recruitment.manage_jobs',
            'recruitment.manage_applicants',
            'recruitment.schedule_interviews',
            'pkwt.manage_templates',
            'pkwt.issue',
            'employees.view_all',
            'employees.manage',
            'attendance.view_all',
            'attendance.export',
            'leave.approve_all',
            'overtime.approve_all',
            'payroll.manage',
            'payroll.export',
            'reimbursement.verify',
            'cash_advance.verify',
            'room_booking.manage_all',
            'assets.manage',
            'letters.generate',
            'announcements.manage',
        ]);

        $rolePermissions = [
            UserRole::Employee->value => $employeePermissions,
            UserRole::Manager->value => $managerPermissions,
            UserRole::HrFinance->value => $hrFinancePermissions,
            UserRole::SuperAdmin->value => $permissions,
        ];

        foreach ($rolePermissions as $roleName => $assignedPermissions) {
            $role = Role::query()->firstOrCreate([
                'name' => $roleName,
                'guard_name' => 'web',
            ]);
            $role->syncPermissions($assignedPermissions);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
