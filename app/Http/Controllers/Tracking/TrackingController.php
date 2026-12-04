<?php

namespace App\Http\Controllers\Tracking;

use App\Enums\InterviewResponse;
use App\Enums\PkwtCandidateStatus;
use App\Enums\PkwtPdfStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracking\InterviewResponseRequest;
use App\Http\Requests\Tracking\PkwtResponseRequest;
use App\Models\Applicant;
use App\Models\Interview;
use App\Models\PkwtContract;
use App\Services\ApplicantConversionService;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TrackingController extends Controller
{
    public function __construct(
        private readonly ApplicantConversionService $conversionService,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function show(Request $request): Response
    {
        /** @var Applicant $applicant */
        $applicant = $request->attributes->get('tracked_applicant');

        $applicant->load([
            'jobPosting.department:id,code,name',
            'jobPosting.position:id,code,name',
            'interviews' => fn ($q) => $q->orderBy('scheduled_at'),
            'latestPkwtContract.department:id,code,name',
            'latestPkwtContract.position:id,code,name',
        ]);

        $contract = $applicant->latestPkwtContract;

        return Inertia::render('Tracking/Show', [
            'applicant' => [
                'application_code' => $applicant->application_code,
                'full_name' => $applicant->full_name,
                'email' => $applicant->email,
                'masked_nik' => $applicant->maskedNik(),
                'masked_phone' => $applicant->maskedPhone(),
                'last_education' => $applicant->last_education,
                'stage' => $applicant->stage->value,
                'stage_label' => $applicant->stage->label(),
                'applied_at' => $applicant->applied_at?->toIso8601String(),
                'hired_at' => $applicant->hired_at?->toIso8601String(),
                'converted_at' => $applicant->converted_at?->toIso8601String(),
                'job_posting' => [
                    'title' => $applicant->jobPosting?->title,
                    'slug' => $applicant->jobPosting?->slug,
                    'department' => $applicant->jobPosting?->department?->name,
                    'position' => $applicant->jobPosting?->position?->name,
                ],
            ],
            'interviews' => $applicant->interviews->map(fn (Interview $interview): array => [
                'id' => $interview->id,
                'stage_name' => $interview->stage_name,
                'scheduled_at' => $interview->scheduled_at->toIso8601String(),
                'duration_minutes' => $interview->duration_minutes,
                'method' => $interview->method->value,
                'method_label' => $interview->method->label(),
                'location_address' => $interview->location_address,
                'meeting_or_maps_url' => $interview->meeting_or_maps_url,
                'pic_name' => $interview->pic_name,
                'pic_phone' => $interview->pic_phone,
                'hr_notes' => $interview->hr_notes,
                'candidate_response' => $interview->candidate_response->value,
                'candidate_response_label' => $interview->candidate_response->label(),
                'candidate_notes' => $interview->candidate_notes,
                'responded_at' => $interview->responded_at?->toIso8601String(),
            ])->values()->all(),
            'pkwt_contract' => $contract ? [
                'id' => $contract->id,
                'contract_number' => $contract->contract_number,
                'department' => $contract->department?->name,
                'position' => $contract->position?->name,
                'base_salary' => $contract->base_salary,
                'allowance' => $contract->allowance,
                'start_date' => $contract->start_date->toDateString(),
                'end_date' => $contract->end_date->toDateString(),
                'pdf_status' => $contract->pdf_status->value,
                'pdf_ready' => $contract->pdf_status === PkwtPdfStatus::Ready && $contract->pdf_path !== null,
                'download_url' => $contract->pdf_status === PkwtPdfStatus::Ready
                    ? route('tracking.pkwt.download', ['token' => $applicant->tracking_token, 'contract' => $contract->id])
                    : null,
                'candidate_status' => $contract->candidate_status->value,
                'candidate_status_label' => $contract->candidate_status->label(),
                'candidate_signed_name' => $contract->candidate_signed_name,
                'candidate_notes' => $contract->candidate_notes,
                'candidate_responded_at' => $contract->candidate_responded_at?->toIso8601String(),
            ] : null,
            'tracking_token' => $applicant->tracking_token,
        ]);
    }

    public function respondInterview(InterviewResponseRequest $request, string $token, Interview $interview): RedirectResponse
    {
        if ($interview->candidate_response === InterviewResponse::Cancelled) {
            return back()->with('error', 'Jadwal interview ini sudah dibatalkan.');
        }

        /** @var Applicant $applicant */
        $applicant = $request->attributes->get('tracked_applicant');
        $oldResponse = $interview->candidate_response->value;

        $interview->update([
            'candidate_response' => InterviewResponse::from($request->string('candidate_response')->toString()),
            'candidate_notes' => $request->input('candidate_notes'),
            'responded_at' => now(),
        ]);

        $this->auditLogger->log(
            action: 'interview.candidate_responded',
            auditable: $interview,
            oldValues: ['candidate_response' => $oldResponse],
            newValues: [
                'candidate_response' => $interview->candidate_response->value,
                'candidate_notes' => $interview->candidate_notes,
            ],
            request: $request,
            actorType: 'applicant',
            actorIdentifier: $applicant->application_code,
        );

        return back()->with('success', 'Konfirmasi jadwal interview berhasil disimpan.');
    }

    public function respondPkwt(PkwtResponseRequest $request, string $token, PkwtContract $contract): RedirectResponse
    {
        if ($contract->candidate_status !== PkwtCandidateStatus::Pending) {
            return back()->with('error', 'Kontrak PKWT ini sudah direspons sebelumnya.');
        }

        /** @var Applicant $applicant */
        $applicant = $request->attributes->get('tracked_applicant');
        $decision = $request->string('decision')->toString();

        if ($decision === 'accepted') {
            $employee = $this->conversionService->acceptAndConvert(
                $contract,
                $request->string('signed_name')->toString(),
                $request->input('notes'),
                $request,
            );

            return back()->with('success', "PKWT berhasil disetujui! Akun karyawan ({$employee->employee_code}) dan detail login telah dikirim ke email Anda.");
        }

        $contract->update([
            'candidate_status' => PkwtCandidateStatus::Declined,
            'candidate_notes' => $request->input('notes'),
            'candidate_responded_at' => now(),
            'candidate_ip' => $request->ip(),
        ]);

        $this->auditLogger->log(
            action: 'pkwt.declined',
            auditable: $contract,
            oldValues: ['candidate_status' => PkwtCandidateStatus::Pending->value],
            newValues: [
                'candidate_status' => PkwtCandidateStatus::Declined->value,
                'candidate_notes' => $contract->candidate_notes,
            ],
            request: $request,
            actorType: 'applicant',
            actorIdentifier: $applicant->application_code,
        );

        return back()->with('success', 'Penolakan kontrak PKWT telah dicatat.');
    }

    public function downloadPkwt(Request $request, string $token, PkwtContract $contract): StreamedResponse
    {
        if (! $contract->pdf_path || ! Storage::disk('local')->exists($contract->pdf_path)) {
            abort(404, 'Dokumen PDF PKWT belum tersedia.');
        }

        $filename = 'PKWT-'.str_replace(['/', '\\'], '-', $contract->contract_number).'.pdf';

        return Storage::disk('local')->response($contract->pdf_path, $filename, [
            'Content-Disposition' => "inline; filename=\"{$filename}\"",
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
