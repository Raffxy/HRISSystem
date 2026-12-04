<?php

namespace App\Http\Controllers\ESS;

use App\Http\Controllers\Controller;
use App\Models\CashAdvance;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CashAdvanceController extends Controller
{
    public function index(Request $request): Response
    {
        $employee = $request->user()->employee()->firstOrFail();

        $cashAdvances = CashAdvance::query()
            ->with('installments')
            ->where('employee_id', $employee->id)
            ->latest()
            ->paginate(12);

        return Inertia::render('ESS/CashAdvances/Index', [
            'cashAdvances' => $cashAdvances,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:100000', 'max:50000000'],
            'installment_months' => ['required', 'integer', 'min:1', 'max:24'],
            'reason' => ['required', 'string', 'max:1000'],
            'start_deduction_period' => ['nullable', 'regex:/^\d{4}-\d{2}$/'],
        ]);

        $employee = $request->user()->employee()->firstOrFail();
        $amount = (float) $validated['amount'];
        $months = (int) $validated['installment_months'];
        $monthlyInstallment = round($amount / $months, 2);

        $loanNumber = 'KSB-'.now()->format('Ymd').'-'.str_pad((string) (CashAdvance::query()->count() + 1), 4, '0', STR_PAD_LEFT);

        CashAdvance::query()->create([
            'employee_id' => $employee->id,
            'loan_number' => $loanNumber,
            'amount' => $amount,
            'installment_months' => $months,
            'monthly_installment' => $monthlyInstallment,
            'remaining_balance' => $amount,
            'reason' => $validated['reason'],
            'start_deduction_period' => $validated['start_deduction_period'] ?? now()->addMonth()->format('Y-m'),
            'status' => 'pending',
        ]);

        return back()->with('success', "Pengajuan kasbon ({$loanNumber}) berhasil dikirim.");
    }
}
