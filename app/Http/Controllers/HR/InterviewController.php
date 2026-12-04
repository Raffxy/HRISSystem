<?php

namespace App\Http\Controllers\HR;

use App\Enums\ApplicantStage;
use App\Enums\InterviewMethod;
use App\Enums\InterviewResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\HR\StoreInterviewRequest;
use App\Mail\InterviewScheduledMail;
use App\Models\Applicant;
use App\Models\Interview;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class InterviewController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function store(StoreInterviewRequest $request, Applicant $applicant): RedirectResponse
    {
        $interview = DB::transaction(function () use ($request, $applicant): Interview {
            $created = $applicant->interviews()->create([
                'stage_name' => $request->string('stage_name')->toString(),
                'scheduled_at' => $request->string('scheduled_at')->toString(),
                'duration_minutes' => $request->integer('duration_minutes'),
                'method' => InterviewMethod::from($request->string('method')->toString()),
                'location_address' => $request->input('location_address'),
                'meeting_or_maps_url' => $request->string('meeting_or_maps_url')->toString(),
                'pic_user_id' => $request->input('pic_user_id'),
                'pic_name' => $request->string('pic_name')->toString(),
                'pic_phone' => $request->input('pic_phone'),
                'hr_notes' => $request->input('hr_notes'),
                'candidate_response' => InterviewResponse::Pending,
                'created_by' => $request->user()?->id,
            ]);

            if (in_array($applicant->stage, [ApplicantStage::Applied, ApplicantStage::Screening], true)) {
                $applicant->update(['stage' => ApplicantStage::InterviewHr]);
            }

            $this->auditLogger->log(
                'interview.scheduled',
                $created,
                null,
                ['applicant_id' => $applicant->id, 'stage_name' => $created->stage_name, 'scheduled_at' => $created->scheduled_at->toIso8601String()],
                $request
            );

            DB::afterCommit(function () use ($created): void {
                Mail::to($created->applicant->email)->queue(new InterviewScheduledMail($created));
            });

            return $created;
        });

        return back()->with('success', "Jadwal {$interview->stage_name} berhasil dibuat dan notifikasi dikirim ke pelamar.");
    }

    public function cancel(Request $request, Interview $interview): RedirectResponse
    {
        $oldStatus = $interview->candidate_response->value;

        $interview->update([
            'candidate_response' => InterviewResponse::Cancelled,
        ]);

        $this->auditLogger->log(
            'interview.cancelled',
            $interview,
            ['candidate_response' => $oldStatus],
            ['candidate_response' => InterviewResponse::Cancelled->value],
            $request
        );

        return back()->with('success', 'Jadwal interview berhasil dibatalkan.');
    }
}
