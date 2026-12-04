<?php

namespace App\Mail;

use App\Models\Interview;
use App\Support\IndonesianFormatter;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InterviewScheduledMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Interview $interview
    ) {}

    public function envelope(): Envelope
    {
        $applicant = $this->interview->applicant;

        return new Envelope(
            subject: "Undangan {$this->interview->stage_name} [{$applicant->application_code}]",
        );
    }

    public function content(): Content
    {
        $interview = $this->interview->loadMissing('applicant.jobPosting');

        return new Content(
            view: 'emails.interview-scheduled',
            with: [
                'interview' => $interview,
                'applicant' => $interview->applicant,
                'formattedSchedule' => IndonesianFormatter::formatDateTime($interview->scheduled_at),
                'trackingUrl' => route('tracking.show', ['token' => $interview->applicant->tracking_token]),
            ],
        );
    }
}
