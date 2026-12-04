<?php

namespace App\Http\Controllers\HR;

use App\Enums\ApplicantStage;
use App\Http\Controllers\Controller;
use App\Http\Requests\HR\UpdateApplicantStageRequest;
use App\Models\Applicant;
use App\Models\Department;
use App\Models\JobPosting;
use App\Models\PkwtTemplate;
use App\Models\Position;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApplicantController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(Request $request): Response
    {
        $applicants = Applicant::query()
            ->with(['jobPosting:id,title,department_id,position_id', 'jobPosting.department:id,name', 'latestPkwtContract:id,applicant_id,contract_number,pdf_status,candidate_status'])
            ->withCount('interviews')
            ->when($request->filled('job_posting_id'), fn ($q) => $q->where('job_posting_id', $request->integer('job_posting_id')))
            ->when($request->filled('stage'), fn ($q) => $q->where('stage', $request->string('stage')->toString()))
            ->when($request->filled('search'), function ($q) use ($request): void {
                $search = $request->string('search')->toString();
                $q->where(fn ($sub) => $sub->where('full_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('application_code', 'like', "%{$search}%"));
            })
            ->latest('applied_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('HR/Recruitment/Applicants', [
            'applicants' => $applicants,
            'jobs' => JobPosting::query()->orderBy('title')->get(['id', 'title']),
            'stages' => array_map(
                static fn (ApplicantStage $s): array => ['value' => $s->value, 'label' => $s->label()],
                ApplicantStage::cases()
            ),
            'filters' => $request->only(['job_posting_id', 'stage', 'search']),
        ]);
    }

    public function show(Applicant $applicant): Response
    {
        $applicant->load([
            'jobPosting.department:id,code,name',
            'jobPosting.position:id,code,name',
            'interviews' => fn ($q) => $q->orderBy('scheduled_at'),
            'pkwtContracts.department:id,name',
            'pkwtContracts.position:id,name',
            'employee:id,applicant_id,employee_code,user_id',
        ]);

        return Inertia::render('HR/Recruitment/ApplicantShow', [
            'applicant' => $applicant,
            'cvPreviewUrl' => route('private.files.show', ['type' => 'cv', 'id' => $applicant->id]),
            'cvDownloadUrl' => route('private.files.show', ['type' => 'cv', 'id' => $applicant->id, 'download' => 1]),
            'trackingUrl' => route('tracking.show', ['token' => $applicant->tracking_token]),
            'templates' => PkwtTemplate::query()->where('is_active', true)->orderByDesc('is_default')->get(['id', 'code', 'name', 'is_default']),
            'departments' => Department::query()->where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'positions' => Position::query()->where('is_active', true)->orderBy('name')->get(['id', 'department_id', 'code', 'name']),
            'picUsers' => User::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'email']),
            'stages' => array_map(
                static fn (ApplicantStage $s): array => ['value' => $s->value, 'label' => $s->label()],
                ApplicantStage::cases()
            ),
        ]);
    }

    public function updateStage(UpdateApplicantStageRequest $request, Applicant $applicant): RedirectResponse
    {
        if ($applicant->stage === ApplicantStage::Hired) {
            return back()->with('error', 'Pelamar berstatus Hired tidak dapat diubah tahapnya melalui aksi ini.');
        }

        $oldStage = $applicant->stage->value;
        $newStage = ApplicantStage::from($request->string('stage')->toString());

        $applicant->update([
            'stage' => $newStage,
            'hr_notes' => $request->input('hr_notes', $applicant->hr_notes),
            'rejection_reason' => $newStage === ApplicantStage::Rejected ? $request->input('rejection_reason') : $applicant->rejection_reason,
        ]);

        $this->auditLogger->log(
            'applicant.stage_updated',
            $applicant,
            ['stage' => $oldStage],
            ['stage' => $newStage->value],
            $request
        );

        return back()->with('success', "Status pelamar diperbarui ke {$newStage->label()}.");
    }
}
