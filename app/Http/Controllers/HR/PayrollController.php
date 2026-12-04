<?php

namespace App\Http\Controllers\HR;

use App\Exports\PayrollExport;
use App\Http\Controllers\Controller;
use App\Models\PayrollRun;
use App\Services\PayrollCalculatorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PayrollController extends Controller
{
    public function __construct(
        private readonly PayrollCalculatorService $payrollService
    ) {}

    public function index(): Response
    {
        return Inertia::render('HR/Payroll/Index', [
            'payrollRuns' => PayrollRun::query()
                ->with(['processor:id,name', 'approver:id,name'])
                ->latest('period_code')
                ->paginate(12),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'period_code' => ['required', 'regex:/^\d{4}-\d{2}$/', 'unique:payroll_runs,period_code'],
            'period_label' => ['required', 'string', 'max:100'],
            'attendance_start_date' => ['required', 'date'],
            'attendance_end_date' => ['required', 'date', 'after_or_equal:attendance_start_date'],
            'payment_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $run = PayrollRun::query()->create($validated);

        return redirect()
            ->route('hr.payroll.show', $run)
            ->with('success', "Periode payroll {$run->period_label} berhasil dibuat.");
    }

    public function show(PayrollRun $payrollRun): Response
    {
        $payrollRun->load([
            'payslips' => fn ($q) => $q->with(['employee.department:id,name', 'employee.position:id,name'])->orderBy('payslip_number'),
        ]);

        return Inertia::render('HR/Payroll/Show', [
            'payrollRun' => $payrollRun,
        ]);
    }

    public function calculate(Request $request, PayrollRun $payrollRun): RedirectResponse
    {
        $this->payrollService->calculateRun($payrollRun, $request->user(), $request);

        return back()->with('success', 'Kalkulasi payroll berhasil dijalankan.');
    }

    public function publish(Request $request, PayrollRun $payrollRun): RedirectResponse
    {
        $this->payrollService->publishRun($payrollRun, $request->user(), $request);

        return back()->with('success', 'Slip gaji massal berhasil diterbitkan dan diproses ke PDF.');
    }

    public function export(PayrollRun $payrollRun): BinaryFileResponse
    {
        return Excel::download(
            new PayrollExport($payrollRun),
            "laporan-payroll-{$payrollRun->period_code}.xlsx"
        );
    }
}
