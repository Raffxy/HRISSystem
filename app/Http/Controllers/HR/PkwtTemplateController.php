<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\StorePkwtTemplateRequest;
use App\Models\PkwtTemplate;
use App\Services\AuditLogger;
use App\Services\PkwtRendererService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PkwtTemplateController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(): Response
    {
        return Inertia::render('HR/Recruitment/PkwtTemplates', [
            'templates' => PkwtTemplate::query()->orderByDesc('is_default')->latest()->get(),
            'placeholders' => PkwtRendererService::placeholders(),
        ]);
    }

    public function store(StorePkwtTemplateRequest $request): RedirectResponse
    {
        $template = DB::transaction(function () use ($request): PkwtTemplate {
            $data = $request->validated();
            $isDefault = (bool) ($data['is_default'] ?? false);

            if ($isDefault) {
                PkwtTemplate::query()->update(['is_default' => false]);
            }

            return PkwtTemplate::query()->create([
                'code' => $data['code'],
                'name' => $data['name'],
                'html_content' => $data['html_content'],
                'is_default' => $isDefault,
                'is_active' => (bool) ($data['is_active'] ?? true),
                'updated_by' => $request->user()?->id,
            ]);
        });

        $this->auditLogger->log('pkwt_template.created', $template, null, ['code' => $template->code], $request);

        return back()->with('success', 'Template PKWT berhasil disimpan.');
    }

    public function update(StorePkwtTemplateRequest $request, PkwtTemplate $template): RedirectResponse
    {
        DB::transaction(function () use ($request, $template): void {
            $data = $request->validated();
            $isDefault = (bool) ($data['is_default'] ?? false);

            if ($isDefault) {
                PkwtTemplate::query()->where('id', '!=', $template->id)->update(['is_default' => false]);
            }

            $template->update([
                'code' => $data['code'],
                'name' => $data['name'],
                'html_content' => $data['html_content'],
                'is_default' => $isDefault,
                'is_active' => (bool) ($data['is_active'] ?? true),
                'updated_by' => $request->user()?->id,
            ]);
        });

        $this->auditLogger->log('pkwt_template.updated', $template, null, ['code' => $template->code], $request);

        return back()->with('success', 'Template PKWT berhasil diperbarui.');
    }

    public function destroy(Request $request, PkwtTemplate $template): RedirectResponse
    {
        if ($template->is_default) {
            return back()->with('error', 'Template default tidak dapat dihapus.');
        }

        $this->auditLogger->log('pkwt_template.deleted', $template, ['code' => $template->code], null, $request);
        $template->delete();

        return back()->with('success', 'Template PKWT berhasil dihapus.');
    }
}
