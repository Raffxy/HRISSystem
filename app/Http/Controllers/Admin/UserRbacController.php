<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserRbacController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Users/Index', [
            'users' => User::query()
                ->with(['roles:id,name', 'employee:id,user_id,employee_code,department_id', 'employee.department:id,name'])
                ->orderBy('name')
                ->paginate(15),
            'roles' => Role::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', 'exists:roles,name'],
            'is_active' => ['required', 'boolean'],
        ]);

        $oldRoles = $user->getRoleNames()->values()->all();
        $user->syncRoles([$validated['role']]);
        $user->update(['is_active' => $validated['is_active']]);

        $this->auditLogger->log(
            'user.rbac_updated',
            $user,
            ['roles' => $oldRoles],
            ['role' => $validated['role'], 'is_active' => $validated['is_active']],
            $request
        );

        return back()->with('success', "Role dan status akun {$user->name} berhasil diperbarui.");
    }
}
