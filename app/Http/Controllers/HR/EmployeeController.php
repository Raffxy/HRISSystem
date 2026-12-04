<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Employee;
use App\Models\OfficeLocation;
use App\Models\Position;
use App\Models\WorkSchedule;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(Request $request): Response
    {
        $employees = Employee::query()
            ->with(['department:id,code,name', 'position:id,code,name', 'officeLocation:id,name', 'manager:id,full_name'])
            ->when($request->filled('department_id'), fn ($q) => $q->where('department_id', $request->integer('department_id')))
            ->when($request->filled('employment_status'), fn ($q) => $q->where('employment_status', $request->string('employment_status')->toString()))
            ->when($request->filled('search'), function ($q) use ($request): void {
                $search = $request->string('search')->toString();
                $q->where(fn ($sub) => $sub->where('full_name', 'like', "%{$search}%")
                    ->orWhere('employee_code', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%"));
            })
            ->orderBy('employee_code')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('HR/Employees/Index', [
            'employees' => $employees,
            'departments' => Department::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'positions' => Position::query()->where('is_active', true)->orderBy('name')->get(['id', 'department_id', 'code', 'name']),
            'locations' => OfficeLocation::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'schedules' => WorkSchedule::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'filters' => $request->only(['department_id', 'employment_status', 'search']),
        ]);
    }

    public function update(Request $request, Employee $employee): RedirectResponse
    {
        $validated = $request->validate([
            'department_id' => ['required', 'exists:departments,id'],
            'position_id' => ['required', 'exists:positions,id'],
            'manager_id' => ['nullable', 'exists:employees,id'],
            'office_location_id' => ['nullable', 'exists:office_locations,id'],
            'work_schedule_id' => ['nullable', 'exists:work_schedules,id'],
            'employment_status' => ['required', 'in:pkwt,pkwtt,probation,internship,resigned,terminated'],
            'marital_status' => ['required', 'in:TK/0,TK/1,TK/2,TK/3,K/0,K/1,K/2,K/3'],
            'base_salary' => ['required', 'numeric', 'min:0'],
            'fixed_allowance' => ['required', 'numeric', 'min:0'],
            'annual_leave_quota' => ['required', 'integer', 'min:0', 'max:60'],
            'is_active' => ['required', 'boolean'],
        ]);

        $employee->update($validated);
        $this->auditLogger->log('employee.updated', $employee, null, $validated, $request);

        return back()->with('success', "Data karyawan {$employee->full_name} berhasil diperbarui.");
    }
}
