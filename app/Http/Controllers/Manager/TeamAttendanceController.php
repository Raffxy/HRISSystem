<?php

namespace App\Http\Controllers\Manager;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Employee;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TeamAttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $departmentId = $request->attributes->get('scoped_department_id')
            ?? $request->user()->employee?->department_id;

        $date = $request->input('date', now()->toDateString());

        $attendances = Attendance::query()
            ->with(['employee.position:id,name', 'officeLocation:id,name'])
            ->whereDate('attendance_date', $date)
            ->when($departmentId, fn ($q) => $q->whereHas('employee', fn ($e) => $e->where('department_id', $departmentId)))
            ->orderBy('clock_in_at')
            ->get();

        $teamMembers = Employee::query()
            ->with('position:id,name')
            ->where('is_active', true)
            ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
            ->orderBy('full_name')
            ->get(['id', 'employee_code', 'full_name', 'department_id', 'position_id', 'annual_leave_quota', 'annual_leave_used']);

        return Inertia::render('Manager/TeamAttendance', [
            'attendances' => $attendances,
            'teamMembers' => $teamMembers,
            'selectedDate' => $date,
        ]);
    }
}
