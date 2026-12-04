<?php

namespace App\Jobs;

use App\Enums\PkwtPdfStatus;
use App\Mail\PkwtContractMail;
use App\Models\PkwtContract;
use App\Models\SystemSetting;
use App\Services\PkwtRendererService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class GeneratePkwtPdfJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(
        public readonly int $pkwtContractId
    ) {}

    public function handle(PkwtRendererService $renderer): void
    {
        $contract = PkwtContract::query()
            ->with(['applicant.jobPosting', 'department', 'position', 'template'])
            ->findOrFail($this->pkwtContractId);

        $contract->update([
            'pdf_status' => PkwtPdfStatus::Generating,
            'pdf_error' => null,
        ]);

        try {
            $bodyHtml = $contract->rendered_html ?: $renderer->renderContract($contract);

            $companyName = (string) SystemSetting::getValue('company_name', config('app.name', 'PT Nusantara Digital Solusi'));
            $companyAddress = (string) SystemSetting::getValue('company_address', 'Jakarta Selatan');

            $pdf = Pdf::loadView('pdf.pkwt-contract', [
                'contract' => $contract,
                'bodyHtml' => $bodyHtml,
                'companyName' => $companyName,
                'companyAddress' => $companyAddress,
            ])->setPaper('a4', 'portrait');

            $safeNumber = Str::slug($contract->contract_number);
            $relativePath = "pkwt/{$safeNumber}-{$contract->id}.pdf";

            Storage::disk('local')->put($relativePath, $pdf->output());

            $contract->update([
                'rendered_html' => $bodyHtml,
                'pdf_path' => $relativePath,
                'pdf_status' => PkwtPdfStatus::Ready,
                'pdf_error' => null,
                'email_sent_at' => now(),
            ]);

            Mail::to($contract->applicant->email)->send(new PkwtContractMail($contract));
        } catch (Throwable $exception) {
            $contract->update([
                'pdf_status' => PkwtPdfStatus::Failed,
                'pdf_error' => $exception->getMessage(),
            ]);

            throw $exception;
        }
    }
}
