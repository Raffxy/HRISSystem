<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case HrFinance = 'hr_finance';
    case Manager = 'manager';
    case Employee = 'employee';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Admin',
            self::HrFinance => 'HR & Finance',
            self::Manager => 'Manager / Kepala Divisi',
            self::Employee => 'Karyawan / Staff',
        };
    }
}
