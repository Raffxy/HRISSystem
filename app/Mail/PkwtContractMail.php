<?php

namespace App\Mail;

use App\Models\PkwtContract;
use App\Support\IndonesianFormatter;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class PkwtContractMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly PkwtContract $contract
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Penawaran Kontrak Kerja (PKWT) - {$this->contract->contract_number}",
        );
    }

    public function content(): Content
    {
        $contract = $this->contract->loadMissing(['applicant.jobPosting', 'department', 'position']);

        return new Content(
            view: 'emails.pkwt-contract',
            with: [
                'contract' => $contract,
                'applicant' => $contract->applicant,
                'startDateFormatted' => IndonesianFormatter::formatDate($contract->start_date),
                'endDateFormatted' => IndonesianFormatter::formatDate($contract->end_date),
                'baseSalaryFormatted' => IndonesianFormatter::formatRupiah($contract->base_salary),
                'trackingUrl' => route('tracking.show', ['token' => $contract->applicant->tracking_token]),
            ],
        );
    }

    /**
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        if (! $this->contract->pdf_path || ! Storage::disk('local')->exists($this->contract->pdf_path)) {
            return [];
        }

        return [
            Attachment::fromStorageDisk('local', $this->contract->pdf_path)
                ->as("PKWT-{$this->contract->contract_number}.pdf")
                ->withMime('application/pdf'),
        ];
    }
}
