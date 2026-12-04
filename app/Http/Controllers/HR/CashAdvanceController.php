<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\CashAdvance;
use App\Models\CashAdvanceInstallment;
use App\Notifications\RequestStatusNotification;
use App\Services\AuditLogger;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CashAdvanceController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(): Response
    {
        $cashAdvances = CashAdvance::query()
            ->with(['employee.department:id,name', 'installments', 'approver:id,name'])
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->latest()
            ->paginate(15);

        return Inertia::render('HR/Finance/CashAdvances', [
            'cashAdvances' => $cashAdvances,
        ]);
    }

    public function verify(Request $request, CashAdvance $cashAdvance): RedirectResponse
    {
        $validated = $request->validate([
            'decision' => ['required', 'in:disbursed,rejected'],
            'rejection_reason' => ['required_if:decision,rejected', 'nullable', 'string', 'max:1000'],
        ]);

        if ($cashAdvance->status !== 'pending') {
            return back()->with('error', 'Pengajuan kasbon ini sudah diverifikasi sebelumnya.');
        }

        DB::transaction(function () use ($cashAdvance, $validated, $request): void {
            if ($validated['decision'] === 'rejected') {
                $cashAdvance->update([
                    'status' => 'rejected',
                    'approved_by' => $request->user()->id,
                    'approved_at' => now(),
                    'rejection_reason' => $validated['rejection_reason'] ?? null,
                ]);

                return;
            }

            $cashAdvance->update([
                'status' => 'disbursed',
                'approved_by' => $request->user()->id,
                'approved_at' => now(),
                'disbursed_at' => now(),
            ]);

            $startPeriod = Carbon::createFromFormat('Y-m', $cashAdvance->start_deduction_period ?: now()->addMonth()->format('Y-m'))->startOfMonth();
            $months = (int) $cashAdvance->installment_months;
            $baseInstallment = round((float) $cashAdvance->amount / $months, 2);
            $accumulated = 0.0;

            for ($i = 1; $i <= $months; $i++) {
                $amount = $i === $months
                    ? round((float) $cashAdvance->amount - $accumulated, 2)
                    : $baseInstallment;
                $accumulated += $amount;

                CashAdvanceInstallment::query()->create([
                    'cash_advance_id' => $cashAdvance->id,
                    'period_code' => $startPeriod->copy()->addMonths($i - 1)->format('Y-m'),
                    'installment_number' => $i,
                    'amount' => $amount,
                    'status' => 'scheduled',
                ]);
            }
        });

        $cashAdvance->employee?->user?->notify(new RequestStatusNotification(
            title: $validated['decision'] === 'disbursed' ? 'Kasbon Disetujui & Dicairkan' : 'Kasbon Ditolak',
            message: "Pengajuan kasbon {$cashAdvance->loan_number} telah diproses ({$validated['decision']}).",
            category: 'cash_advance',
            actionUrl: route('ess.cash-advances.index'),
        ));

        $this->auditLogger->log("cash_advance.{$validated['decision']}", $cashAdvance, null, $validated, $request);

        return back()->with('success', 'Pengajuan kasbon berhasil diproses.');
    }
}
