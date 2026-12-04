<?php

namespace App\Mail;

use App\Models\Applicant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TrackingLinkMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Applicant $applicant
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Lamaran Diterima [{$this->applicant->application_code}] - Pantau Progres Seleksi Anda",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.tracking-link',
            with: [
                'applicant' => $this->applicant->loadMissing('jobPosting'),
                'trackingUrl' => route('tracking.show', ['token' => $this->applicant->tracking_token]),
            ],
        );
    }
}
