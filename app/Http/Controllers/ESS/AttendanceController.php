<?php

namespace App\Http\Controllers\ESS;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\OfficeLocation;
use App\Services\AttendanceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function __construct(
        private readonly AttendanceService $attendanceService
    ) {}

    public function index(Request $request): Response
    {
        $employee = $request->user()->employee()->with(['officeLocation', 'workSchedule'])->firstOrFail();

        $todayAttendance = Attendance::query()
            ->where('employee_id', $employee->id)
            ->whereDate('attendance_date', now(config('app.timezone', 'Asia/Jakarta'))->toDateString())
            ->first();

        $history = Attendance::query()
            ->with('officeLocation:id,name')
            ->where('employee_id', $employee->id)
            ->orderByDesc('attendance_date')
            ->paginate(15);

        return Inertia::render('ESS/Attendance/Index', [
            'todayAttendance' => $todayAttendance,
            'history' => $history,
            'officeLocation' => $employee->officeLocation ?? OfficeLocation::query()->where('is_active', true)->first(),
            'workSchedule' => $employee->workSchedule,
        ]);
    }

    public function clockIn(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $employee = $request->user()->employee()->firstOrFail();

        $this->attendanceService->clockIn(
            $employee,
            (float) $validated['latitude'],
            (float) $validated['longitude'],
            $request,
            $validated['notes'] ?? null,
        );

        return back()->with('success', 'Clock-in berhasil dicatat.');
    }

    public function clockOut(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $employee = $request->user()->employee()->firstOrFail();

        $this->attendanceService->clockOut(
            $employee,
            (float) $validated['latitude'],
            (float) $validated['longitude'],
            $request,
            $validated['notes'] ?? null,
        );

        return back()->with('success', 'Clock-out berhasil dicatat.');
    }
}
