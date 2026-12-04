<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\OvertimeRequest;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureDepartmentScope
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401);
        }

        if ($user->hasAnyRole([UserRole::SuperAdmin->value, UserRole::HrFinance->value])) {
            return $next($request);
        }

        $employee = $user->employee;

        if (! $employee || ! $employee->department_id) {
            abort(403, 'Profil divisi Anda belum terdaftar.');
        }

        $scopedDepartmentId = (int) $employee->department_id;
        $request->attributes->set('scoped_department_id', $scopedDepartmentId);

        $requestedDepartmentId = $request->input('department_id');
        if ($requestedDepartmentId !== null && (int) $requestedDepartmentId !== $scopedDepartmentId) {
            abort(403, 'Akses ditolak: Anda hanya dapat mengakses data divisi Anda sendiri.');
        }

        foreach ($request->route()?->parameters() ?? [] as $key => $parameter) {
            if ($key === 'department' && ! $parameter instanceof Department && is_numeric($parameter)) {
                $parameter = Department::query()->find($parameter);
            } elseif ($key === 'employee' && ! $parameter instanceof Employee && is_numeric($parameter)) {
                $parameter = Employee::query()->find($parameter);
            } elseif ($key === 'leaveRequest' && ! $parameter instanceof LeaveRequest && is_numeric($parameter)) {
                $parameter = LeaveRequest::query()->find($parameter);
            } elseif ($key === 'overtimeRequest' && ! $parameter instanceof OvertimeRequest && is_numeric($parameter)) {
                $parameter = OvertimeRequest::query()->find($parameter);
            }

            if ($parameter instanceof Department && (int) $parameter->id !== $scopedDepartmentId) {
                abort(403, 'Akses ditolak: divisi berada di luar wewenang Anda.');
            }

            if ($parameter instanceof Employee && (int) $parameter->department_id !== $scopedDepartmentId) {
                abort(403, 'Akses ditolak: karyawan berada di luar divisi Anda.');
            }

            if ($parameter instanceof LeaveRequest || $parameter instanceof OvertimeRequest) {
                $parameter->loadMissing('employee:id,department_id');
                if ((int) $parameter->employee?->department_id !== $scopedDepartmentId) {
                    abort(403, 'Akses ditolak: pengajuan berada di luar divisi Anda.');
                }
            }
        }

        return $next($request);
    }
}
