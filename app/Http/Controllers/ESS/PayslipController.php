<?php

namespace App\Http\Controllers\ESS;

use App\Http\Controllers\Controller;
use App\Models\Payslip;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PayslipController extends Controller
{
    public function index(Request $request): Response
    {
        $employee = $request->user()->employee()->firstOrFail();

        $payslips = Payslip::query()
            ->with('payrollRun:id,period_code,period_label,payment_date')
            ->where('employee_id', $employee->id)
            ->where('is_published', true)
            ->latest('published_at')
            ->paginate(12);

        return Inertia::render('ESS/Payslips/Index', [
            'payslips' => $payslips,
        ]);
    }
}
