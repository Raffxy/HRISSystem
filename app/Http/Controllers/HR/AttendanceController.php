<?php

namespace App\Http\Controllers\HR;

use App\Exports\AttendanceExport;
use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Department;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $startDate = $request->input('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->toDateString());
        $departmentId = $request->filled('department_id') ? $request->integer('department_id') : null;

        $attendances = Attendance::query()
            ->with(['employee.department:id,name', 'employee.position:id,name', 'officeLocation:id,name'])
            ->whereBetween('attendance_date', [$startDate, $endDate])
            ->when($departmentId, fn ($q) => $q->whereHas('employee', fn ($e) => $e->where('department_id', $departmentId)))
            ->orderByDesc('attendance_date')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('HR/Attendance/Index', [
            'attendances' => $attendances,
            'departments' => Department::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'department_id' => $departmentId,
            ],
        ]);
    }

    public function export(Request $request): BinaryFileResponse
    {
        $startDate = $request->input('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->toDateString());
        $departmentId = $request->filled('department_id') ? $request->integer('department_id') : null;

        return Excel::download(
            new AttendanceExport($startDate, $endDate, $departmentId),
            "rekap-absensi-{$startDate}-sd-{$endDate}.xlsx"
        );
    }
}
