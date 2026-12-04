<?php

namespace App\Http\Controllers\ESS;

use App\Enums\ApprovalStatus;
use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Services\LeaveAndOvertimeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class LeaveController extends Controller
{
    public function __construct(
        private readonly LeaveAndOvertimeService $leaveService
    ) {}

    public function index(Request $request): Response
    {
        $employee = $request->user()->employee()->firstOrFail();

        $requests = LeaveRequest::query()
            ->with(['leaveType:id,code,name,deducts_annual_quota', 'approver:id,name'])
            ->where('employee_id', $employee->id)
            ->latest()
            ->paginate(12);

        return Inertia::render('ESS/Leaves/Index', [
            'leaveRequests' => $requests,
            'leaveTypes' => LeaveType::query()->where('is_active', true)->orderBy('name')->get(),
            'quota' => [
                'total' => $employee->annual_leave_quota,
                'used' => $employee->annual_leave_used,
                'remaining' => $employee->remainingAnnualLeave(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'leave_type_id' => ['required', 'exists:leave_types,id'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'reason' => ['required', 'string', 'max:1000'],
            'attachment' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:3072'],
        ]);

        $employee = $request->user()->employee()->firstOrFail();
        $leaveType = LeaveType::query()->findOrFail($validated['leave_type_id']);

        if ($leaveType->requires_attachment && ! $request->hasFile('attachment')) {
            return back()->withErrors(['attachment' => "Jenis {$leaveType->name} mewajibkan lampiran pendukung."])->withInput();
        }

        $attachmentPath = $request->hasFile('attachment')
            ? Storage::disk('local')->putFile('leaves', $request->file('attachment'))
            : null;

        $this->leaveService->submitLeave(
            $employee,
            $leaveType,
            $validated['start_date'],
            $validated['end_date'],
            $validated['reason'],
            $attachmentPath,
            $request,
        );

        return back()->with('success', 'Pengajuan cuti/izin berhasil dikirim dan menunggu persetujuan atasan.');
    }

    public function cancel(Request $request, LeaveRequest $leaveRequest): RedirectResponse
    {
        $employee = $request->user()->employee()->firstOrFail();

        if ((int) $leaveRequest->employee_id !== (int) $employee->id) {
            abort(403);
        }

        if ($leaveRequest->status !== ApprovalStatus::Pending) {
            return back()->with('error', 'Hanya pengajuan berstatus menunggu yang dapat dibatalkan.');
        }

        $leaveRequest->update(['status' => ApprovalStatus::Cancelled]);

        return back()->with('success', 'Pengajuan cuti/izin dibatalkan.');
    }
}
