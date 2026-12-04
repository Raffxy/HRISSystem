<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\StoreJobPostingRequest;
use App\Models\Department;
use App\Models\JobPosting;
use App\Models\OfficeLocation;
use App\Models\Position;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class JobPostingController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(Request $request): Response
    {
        $jobs = JobPosting::query()
            ->with(['department:id,code,name', 'position:id,code,name', 'officeLocation:id,code,name'])
            ->withCount('applicants')
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')->toString()))
            ->when($request->filled('search'), fn ($q) => $q->where('title', 'like', '%'.$request->string('search')->toString().'%'))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('HR/Recruitment/Jobs', [
            'jobs' => $jobs,
            'departments' => Department::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'positions' => Position::query()->where('is_active', true)->orderBy('name')->get(['id', 'department_id', 'code', 'name']),
            'locations' => OfficeLocation::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    public function store(StoreJobPostingRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = $this->generateUniqueSlug($data['title']);
        $data['created_by'] = $request->user()?->id;
        $data['published_at'] = $data['status'] === 'published' ? now() : null;

        $job = JobPosting::query()->create($data);

        $this->auditLogger->log('job_posting.created', $job, null, ['title' => $job->title, 'status' => $job->status], $request);

        return back()->with('success', 'Lowongan pekerjaan berhasil dibuat.');
    }

    public function update(StoreJobPostingRequest $request, JobPosting $jobPosting): RedirectResponse
    {
        $data = $request->validated();
        $oldStatus = $jobPosting->status;

        if ($data['status'] === 'published' && $jobPosting->published_at === null) {
            $data['published_at'] = now();
        }

        $jobPosting->update($data);

        $this->auditLogger->log(
            'job_posting.updated',
            $jobPosting,
            ['status' => $oldStatus],
            ['status' => $jobPosting->status, 'title' => $jobPosting->title],
            $request
        );

        return back()->with('success', 'Lowongan pekerjaan berhasil diperbarui.');
    }

    public function destroy(Request $request, JobPosting $jobPosting): RedirectResponse
    {
        $this->auditLogger->log('job_posting.deleted', $jobPosting, ['title' => $jobPosting->title], null, $request);
        $jobPosting->delete();

        return back()->with('success', 'Lowongan pekerjaan berhasil dihapus.');
    }

    private function generateUniqueSlug(string $title): string
    {
        $base = Str::slug($title);
        $slug = $base;
        $counter = 1;

        while (JobPosting::withTrashed()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
