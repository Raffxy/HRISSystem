<?php

namespace App\Http\Controllers\Career;

use App\Enums\ApplicantStage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Career\ApplyJobRequest;
use App\Mail\TrackingLinkMail;
use App\Models\Applicant;
use App\Models\Department;
use App\Models\JobPosting;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CareerController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(Request $request): Response
    {
        $jobs = JobPosting::query()
            ->with(['department:id,code,name', 'position:id,code,name', 'officeLocation:id,code,name'])
            ->where('status', 'published')
            ->where(function ($query): void {
                $query->whereNull('closing_date')
                    ->orWhereDate('closing_date', '>=', now()->toDateString());
            })
            ->when($request->filled('department_id'), fn ($q) => $q->where('department_id', $request->integer('department_id')))
            ->when($request->filled('work_mode'), fn ($q) => $q->where('work_mode', $request->string('work_mode')->toString()))
            ->when($request->filled('search'), function ($q) use ($request): void {
                $search = $request->string('search')->toString();
                $q->where(fn ($sub) => $sub->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%"));
            })
            ->orderByDesc('published_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Career/Index', [
            'jobs' => $jobs,
            'departments' => Department::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'filters' => $request->only(['department_id', 'work_mode', 'search']),
        ]);
    }

    public function show(JobPosting $jobPosting): Response
    {
        if ($jobPosting->status !== 'published') {
            abort(404);
        }

        $jobPosting->load(['department:id,code,name', 'position:id,code,name', 'officeLocation:id,code,name,address']);

        return Inertia::render('Career/Show', [
            'job' => $jobPosting,
        ]);
    }

    public function apply(ApplyJobRequest $request, JobPosting $jobPosting): RedirectResponse
    {
        if (
            $jobPosting->status !== 'published'
            || ($jobPosting->closing_date !== null && $jobPosting->closing_date->isPast())
        ) {
            return back()->with('error', 'Maaf, lowongan pekerjaan ini sudah ditutup.');
        }

        $alreadyApplied = Applicant::query()
            ->where('job_posting_id', $jobPosting->id)
            ->where('stage', '!=', ApplicantStage::Withdrawn->value)
            ->where(function ($query) use ($request): void {
                $query->where('email', $request->string('email')->toString())
                    ->orWhere('nik', $request->string('nik')->toString());
            })
            ->exists();

        if ($alreadyApplied) {
            return back()->withErrors([
                'email' => 'Anda sudah pernah mengirimkan lamaran untuk posisi ini.',
            ])->withInput();
        }

        $cvFile = $request->file('cv');
        $cvPath = Storage::disk('local')->putFile('cv', $cvFile);

        $applicant = DB::transaction(function () use ($request, $jobPosting, $cvPath, $cvFile): Applicant {
            $token = $this->generateUniqueTrackingToken();
            $code = $this->generateApplicationCode();

            $created = Applicant::query()->create([
                'job_posting_id' => $jobPosting->id,
                'tracking_token' => $token,
                'application_code' => $code,
                'full_name' => $request->string('full_name')->toString(),
                'email' => $request->string('email')->toString(),
                'phone' => $request->string('phone')->toString(),
                'nik' => $request->string('nik')->toString(),
                'birth_place' => $request->string('birth_place')->toString(),
                'birth_date' => $request->string('birth_date')->toString(),
                'gender' => $request->string('gender')->toString(),
                'address' => $request->string('address')->toString(),
                'last_education' => $request->string('last_education')->toString(),
                'institution' => $request->input('institution'),
                'years_of_experience' => $request->integer('years_of_experience'),
                'expected_salary' => $request->input('expected_salary'),
                'portfolio_url' => $request->input('portfolio_url'),
                'cover_letter' => $request->input('cover_letter'),
                'cv_path' => $cvPath,
                'cv_original_name' => $cvFile->getClientOriginalName(),
                'stage' => ApplicantStage::Applied,
                'applied_at' => now(),
            ]);

            $this->auditLogger->log(
                action: 'applicant.submitted',
                auditable: $created,
                newValues: [
                    'application_code' => $created->application_code,
                    'job_posting_id' => $jobPosting->id,
                ],
                request: $request,
                actorType: 'applicant',
                actorIdentifier: $created->application_code,
            );

            DB::afterCommit(function () use ($created): void {
                Mail::to($created->email)->queue(new TrackingLinkMail($created));
            });

            return $created;
        });

        return redirect()
            ->route('tracking.show', ['token' => $applicant->tracking_token])
            ->with('success', 'Lamaran berhasil dikirim! Tautan pelacakan telah dikirim ke email Anda.');
    }

    private function generateUniqueTrackingToken(): string
    {
        do {
            $token = Str::random(40);
        } while (Applicant::query()->where('tracking_token', $token)->exists());

        return $token;
    }

    private function generateApplicationCode(): string
    {
        $year = now()->format('Y');
        $prefix = "APP-{$year}-";

        $latest = Applicant::withTrashed()
            ->where('application_code', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('application_code');

        $nextNumber = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $nextNumber = ((int) $matches[1]) + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
    }
}
