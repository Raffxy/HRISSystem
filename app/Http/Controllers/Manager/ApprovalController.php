<?php

namespace App\Http\Controllers\Manager;

use App\Enums\ApprovalStatus;
use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Models\OvertimeRequest;
use App\Services\LeaveAndOvertimeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalController extends Controller
{
    public function __construct(
        private readonly LeaveAndOvertimeService $leaveAndOvertimeService
    ) {}

    public function index(Request $request): Response
    {
        $departmentId = $request->attributes->get('scoped_department_id')
            ?? $request->user()->employee?->department_id;

        $leaveRequests = LeaveRequest::query()
            ->with(['employee:id,employee_code,full_name,department_id', 'employee.position:id,name', 'leaveType:id,code,name'])
            ->when($departmentId, fn ($q) => $q->whereHas('employee', fn ($e) => $e->where('department_id', $departmentId)))
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->latest()
            ->paginate(12, ['*'], 'leaves_page');

        $overtimeRequests = OvertimeRequest::query()
            ->with(['employee:id,employee_code,full_name,department_id', 'employee.position:id,name'])
            ->when($departmentId, fn ($q) => $q->whereHas('employee', fn ($e) => $e->where('department_id', $departmentId)))
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->latest()
            ->paginate(12, ['*'], 'overtimes_page');

        return Inertia::render('Manager/Approvals', [
            'leaveRequests' => $leaveRequests,
            'overtimeRequests' => $overtimeRequests,
        ]);
    }

    public function decideLeave(Request $request, LeaveRequest $leaveRequest): RedirectResponse
    {
        $validated = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'rejection_reason' => ['required_if:decision,rejected', 'nullable', 'string', 'max:1000'],
        ]);

        $this->leaveAndOvertimeService->decideLeave(
            $leaveRequest,
            $request->user(),
            $validated['decision'],
            $validated['rejection_reason'] ?? null,
            $request,
        );

        $label = $validated['decision'] === ApprovalStatus::Approved->value ? 'disetujui' : 'ditolak';

        return back()->with('success', "Pengajuan cuti/izin berhasil {$label}.");
    }

    public function decideOvertime(Request $request, OvertimeRequest $overtimeRequest): RedirectResponse
    {
        $validated = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'rejection_reason' => ['required_if:decision,rejected', 'nullable', 'string', 'max:1000'],
        ]);

        $this->leaveAndOvertimeService->decideOvertime(
            $overtimeRequest,
            $request->user(),
            $validated['decision'],
            $validated['rejection_reason'] ?? null,
            $request,
        );

        $label = $validated['decision'] === ApprovalStatus::Approved->value ? 'disetujui' : 'ditolak';

        return back()->with('success', "Pengajuan lembur berhasil {$label}.");
    }
}
