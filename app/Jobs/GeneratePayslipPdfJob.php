<?php

namespace App\Jobs;

use App\Models\Payslip;
use App\Models\SystemSetting;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class GeneratePayslipPdfJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(
        public readonly int $payslipId
    ) {}

    public function handle(): void
    {
        $payslip = Payslip::query()
            ->with(['payrollRun', 'employee.department', 'employee.position'])
            ->findOrFail($this->payslipId);

        $companyName = (string) SystemSetting::getValue('company_name', config('app.name', 'PT Nusantara Digital Solusi'));
        $companyAddress = (string) SystemSetting::getValue('company_address', 'Jakarta Selatan');
        $signerName = (string) SystemSetting::getValue('pkwt_signer_name', 'HR & Finance Lead');

        $pdf = Pdf::loadView('pdf.payslip', [
            'payslip' => $payslip,
            'companyName' => $companyName,
            'companyAddress' => $companyAddress,
            'signerName' => $signerName,
        ])->setPaper('a4', 'portrait');

        $relativePath = "payslips/{$payslip->payrollRun->period_code}/{$payslip->payslip_number}.pdf";
        Storage::disk('local')->put($relativePath, $pdf->output());

        $payslip->update([
            'pdf_path' => $relativePath,
        ]);
    }
}
