<?php

namespace App\Http\Controllers\ESS;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function index(Request $request): Response
    {
        $departmentId = $request->user()->employee?->department_id;

        $announcements = Announcement::query()
            ->with(['department:id,name', 'creator:id,name'])
            ->where('is_active', true)
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>=', now()))
            ->where(function ($q) use ($departmentId): void {
                $q->whereNull('department_id');
                if ($departmentId) {
                    $q->orWhere('department_id', $departmentId);
                }
            })
            ->orderByDesc('is_pinned')
            ->latest('published_at')
            ->paginate(12);

        return Inertia::render('ESS/Announcements/Index', [
            'announcements' => $announcements,
        ]);
    }
}
