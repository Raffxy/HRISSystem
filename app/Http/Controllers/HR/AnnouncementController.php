<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Department;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('HR/GA/Announcements', [
            'announcements' => Announcement::query()
                ->with(['department:id,name', 'creator:id,name'])
                ->orderByDesc('is_pinned')
                ->latest()
                ->paginate(15),
            'departments' => Department::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'in:general,hr_policy,event,urgent'],
            'content' => ['required', 'string'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'is_pinned' => ['boolean'],
            'expires_at' => ['nullable', 'date'],
        ]);

        Announcement::query()->create([
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']).'-'.Str::lower(Str::random(5)),
            'category' => $validated['category'],
            'content' => $validated['content'],
            'department_id' => $validated['department_id'] ?? null,
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'published_at' => now(),
            'expires_at' => $validated['expires_at'] ?? null,
            'is_active' => true,
            'created_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Pengumuman berhasil dipublikasikan.');
    }

    public function destroy(Announcement $announcement): RedirectResponse
    {
        $announcement->delete();

        return back()->with('success', 'Pengumuman berhasil dihapus.');
    }
}
