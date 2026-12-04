<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ApprovalLine;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveType;
use App\Models\OfficeLocation;
use App\Models\Position;
use App\Models\SalaryComponent;
use App\Models\WorkSchedule;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MasterDataController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Masters/Index', [
            'departments' => Department::query()->with('headEmployee:id,full_name')->orderBy('code')->get(),
            'positions' => Position::query()->with('department:id,name')->orderBy('code')->get(),
            'officeLocations' => OfficeLocation::query()->orderBy('code')->get(),
            'workSchedules' => WorkSchedule::query()->orderBy('code')->get(),
            'salaryComponents' => SalaryComponent::query()->orderBy('code')->get(),
            'leaveTypes' => LeaveType::query()->orderBy('code')->get(),
            'approvalLines' => ApprovalLine::query()->with(['department:id,name', 'employee:id,full_name', 'approver:id,full_name'])->get(),
            'employees' => Employee::query()->where('is_active', true)->orderBy('full_name')->get(['id', 'employee_code', 'full_name', 'department_id']),
        ]);
    }

    public function storeDepartment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:20', 'unique:departments,code'],
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
            'head_employee_id' => ['nullable', 'exists:employees,id'],
        ]);

        Department::query()->create($validated);

        return back()->with('success', 'Master divisi berhasil ditambahkan.');
    }

    public function storePosition(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'department_id' => ['required', 'exists:departments,id'],
            'code' => ['required', 'string', 'max:20', 'unique:positions,code'],
            'name' => ['required', 'string', 'max:120'],
            'level' => ['required', 'in:staff,supervisor,manager,head,director'],
            'base_salary_min' => ['nullable', 'numeric', 'min:0'],
            'base_salary_max' => ['nullable', 'numeric', 'gte:base_salary_min'],
        ]);

        Position::query()->create($validated);

        return back()->with('success', 'Master jabatan berhasil ditambahkan.');
    }

    public function storeOfficeLocation(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:20', 'unique:office_locations,code'],
            'name' => ['required', 'string', 'max:120'],
            'address' => ['required', 'string'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'radius_meters' => ['required', 'integer', 'min:10', 'max:10000'],
            'allowed_ips' => ['nullable', 'array'],
            'is_strict_ip' => ['boolean'],
        ]);

        OfficeLocation::query()->create($validated);

        return back()->with('success', 'Lokasi kantor GPS/IP berhasil ditambahkan.');
    }

    public function storeWorkSchedule(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:20', 'unique:work_schedules,code'],
            'name' => ['required', 'string', 'max:120'],
            'clock_in_time' => ['required', 'date_format:H:i'],
            'clock_out_time' => ['required', 'date_format:H:i', 'after:clock_in_time'],
            'late_tolerance_minutes' => ['required', 'integer', 'min:0', 'max:120'],
            'work_days' => ['required', 'array', 'min:1'],
        ]);

        WorkSchedule::query()->create($validated);

        return back()->with('success', 'Jadwal kerja berhasil ditambahkan.');
    }

    public function storeSalaryComponent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', 'unique:salary_components,code'],
            'name' => ['required', 'string', 'max:120'],
            'type' => ['required', 'in:allowance,deduction'],
            'calculation_type' => ['required', 'in:fixed,percentage_base,per_attendance'],
            'default_amount' => ['required', 'numeric', 'min:0'],
            'is_taxable' => ['boolean'],
            'is_bpjs_base' => ['boolean'],
        ]);

        SalaryComponent::query()->create($validated);

        return back()->with('success', 'Komponen gaji berhasil ditambahkan.');
    }

    public function storeLeaveType(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30', 'unique:leave_types,code'],
            'name' => ['required', 'string', 'max:100'],
            'deducts_annual_quota' => ['boolean'],
            'is_paid' => ['boolean'],
            'max_days_per_year' => ['nullable', 'integer', 'min:1', 'max:365'],
            'requires_attachment' => ['boolean'],
        ]);

        LeaveType::query()->create($validated);

        return back()->with('success', 'Jenis cuti/izin berhasil ditambahkan.');
    }

    public function storeApprovalLine(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'department_id' => ['nullable', 'exists:departments,id'],
            'employee_id' => ['nullable', 'exists:employees,id'],
            'module' => ['required', 'in:all,leave,overtime,reimbursement,cash_advance,asset_loan'],
            'approver_employee_id' => ['required', 'exists:employees,id'],
            'level' => ['required', 'integer', 'min:1', 'max:5'],
        ]);

        ApprovalLine::query()->create($validated);

        return back()->with('success', 'Struktur approval line berhasil ditambahkan.');
    }
}
