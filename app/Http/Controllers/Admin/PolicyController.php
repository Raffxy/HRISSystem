<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PolicyController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Policies/Index', [
            'settings' => SystemSetting::query()->orderBy('group')->orderBy('key')->get(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*.key' => ['required', 'exists:system_settings,key'],
            'settings.*.value' => ['nullable'],
        ]);

        foreach ($validated['settings'] as $item) {
            SystemSetting::query()
                ->where('key', $item['key'])
                ->update([
                    'value' => is_bool($item['value']) ? ($item['value'] ? 'true' : 'false') : (string) $item['value'],
                    'updated_by' => $request->user()->id,
                ]);
        }

        $this->auditLogger->log('policies.updated', null, null, ['count' => count($validated['settings'])], $request);

        return back()->with('success', 'Kebijakan sistem berhasil diperbarui.');
    }
}
