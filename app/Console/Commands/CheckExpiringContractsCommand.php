<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\Announcement;
use App\Models\Employee;
use App\Models\User;
use App\Notifications\RequestStatusNotification;
use Illuminate\Console\Command;

class CheckExpiringContractsCommand extends Command
{
    protected $signature = 'hris:daily-maintenance';

    protected $description = 'Menonaktifkan pengumuman kadaluarsa dan memberi notifikasi kontrak PKWT yang akan berakhir dalam 30 hari.';

    public function handle(): int
    {
        $expiredCount = Announcement::query()
            ->where('is_active', true)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<', now())
            ->update(['is_active' => false]);

        $targetDate = now()->addDays(30)->toDateString();
        $expiringEmployees = Employee::query()
            ->where('is_active', true)
            ->whereNotNull('contract_end_date')
            ->whereBetween('contract_end_date', [now()->toDateString(), $targetDate])
            ->get();

        if ($expiringEmployees->isNotEmpty()) {
            $hrUsers = User::role([UserRole::HrFinance->value, UserRole::SuperAdmin->value])->get();
            foreach ($expiringEmployees as $employee) {
                foreach ($hrUsers as $hrUser) {
                    $hrUser->notify(new RequestStatusNotification(
                        title: 'Kontrak PKWT Segera Berakhir',
                        message: "Kontrak {$employee->full_name} ({$employee->employee_code}) akan berakhir pada {$employee->contract_end_date->format('d/m/Y')}.",
                        category: 'contract_expiry',
                        actionUrl: route('hr.employees.index'),
                    ));
                }
            }
        }

        $this->info("Maintenance selesai: {$expiredCount} pengumuman dinonaktifkan, {$expiringEmployees->count()} kontrak mendekati jatuh tempo.");

        return self::SUCCESS;
    }
}
