<?php

namespace App\Http\Controllers;

use App\Enums\ApprovalStatus;
use App\Enums\UserRole;
use App\Models\Announcement;
use App\Models\Applicant;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\JobPosting;
use App\Models\LeaveRequest;
use App\Models\OvertimeRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $summary = [
            'remaining_leave' => $employee?->remainingAnnualLeave() ?? 0,
            'announcements_count' => Announcement::query()->where('is_active', true)->count(),
        ];

        $todayAttendance = $employee
            ? Attendance::query()
                ->where('employee_id', $employee->id)
                ->whereDate('attendance_date', now(config('app.timezone', 'Asia/Jakarta'))->toDateString())
                ->first()
            : null;

        if ($user->hasRole(UserRole::Manager->value) && $employee) {
            $deptId = $employee->department_id;
            $summary['department_pending_leaves'] = LeaveRequest::query()
                ->where('status', ApprovalStatus::Pending)
                ->whereHas('employee', fn ($q) => $q->where('department_id', $deptId))
                ->count();
            $summary['department_pending_overtimes'] = OvertimeRequest::query()
                ->where('status', ApprovalStatus::Pending)
                ->whereHas('employee', fn ($q) => $q->where('department_id', $deptId))
                ->count();
        }

        if ($user->hasAnyRole([UserRole::HrFinance->value, UserRole::SuperAdmin->value])) {
            $summary['active_employees'] = Employee::query()->where('is_active', true)->count();
            $summary['open_jobs'] = JobPosting::query()->where('status', 'published')->count();
            $summary['total_applicants'] = Applicant::query()->count();
        }

        $recentAnnouncements = Announcement::query()
            ->where('is_active', true)
            ->orderByDesc('is_pinned')
            ->latest('published_at')
            ->limit(4)
            ->get(['id', 'title', 'category', 'is_pinned', 'published_at']);

        return Inertia::render('Dashboard/Index', [
            'summary' => $summary,
            'todayAttendance' => $todayAttendance,
            'recentAnnouncements' => $recentAnnouncements,
        ]);
    }
}
