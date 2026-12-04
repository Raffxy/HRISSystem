<?php

namespace App\Http\Controllers\ESS;

use App\Enums\ApprovalStatus;
use App\Http\Controllers\Controller;
use App\Models\OvertimeRequest;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OvertimeController extends Controller
{
    public function index(Request $request): Response
    {
        $employee = $request->user()->employee()->firstOrFail();

        $overtimes = OvertimeRequest::query()
            ->with('approver:id,name')
            ->where('employee_id', $employee->id)
            ->latest('overtime_date')
            ->paginate(12);

        return Inertia::render('ESS/Overtimes/Index', [
            'overtimes' => $overtimes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'overtime_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $employee = $request->user()->employee()->firstOrFail();

        $start = Carbon::createFromFormat('H:i', $validated['start_time']);
        $end = Carbon::createFromFormat('H:i', $validated['end_time']);
        $durationMinutes = (int) $start->diffInMinutes($end);

        OvertimeRequest::query()->create([
            'employee_id' => $employee->id,
            'overtime_date' => $validated['overtime_date'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'duration_minutes' => $durationMinutes,
            'reason' => $validated['reason'],
            'status' => ApprovalStatus::Pending,
        ]);

        return back()->with('success', 'Pengajuan lembur berhasil dikirim.');
    }

    public function cancel(Request $request, OvertimeRequest $overtimeRequest): RedirectResponse
    {
        $employee = $request->user()->employee()->firstOrFail();

        if ((int) $overtimeRequest->employee_id !== (int) $employee->id) {
            abort(403);
        }

        if ($overtimeRequest->status !== ApprovalStatus::Pending) {
            return back()->with('error', 'Hanya pengajuan berstatus menunggu yang dapat dibatalkan.');
        }

        $overtimeRequest->update(['status' => ApprovalStatus::Cancelled]);

        return back()->with('success', 'Pengajuan lembur dibatalkan.');
    }
}
