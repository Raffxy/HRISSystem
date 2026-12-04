<?php

namespace App\Services;

use App\Enums\OfficialLetterType;
use App\Models\Employee;
use App\Models\OfficialLetter;
use App\Models\SystemSetting;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class OfficialLetterService
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function generate(Employee $employee, OfficialLetterType $type, array $data, User $issuer, ?Request $request = null): OfficialLetter
    {
        $employee->loadMissing(['department', 'position']);

        $letterNumber = $data['letter_number'] ?? $this->generateLetterNumber($type);
        $issuedDate = $data['issued_date'] ?? now()->toDateString();

        $letter = OfficialLetter::query()->create([
            'employee_id' => $employee->id,
            'letter_number' => $letterNumber,
            'letter_type' => $type,
            'subject' => $data['subject'] ?? $type->label(),
            'issued_date' => $issuedDate,
            'effective_date' => $data['effective_date'] ?? $employee->join_date?->toDateString(),
            'end_date' => $data['end_date'] ?? null,
            'destination_or_purpose' => $data['destination_or_purpose'] ?? null,
            'payload' => $data['payload'] ?? null,
            'issued_by' => $issuer->id,
        ]);

        $companyName = (string) SystemSetting::getValue('company_name', config('app.name', 'PT Nusantara Digital Solusi'));
        $companyAddress = (string) SystemSetting::getValue('company_address', 'Jakarta Selatan');
        $signerName = (string) SystemSetting::getValue('pkwt_signer_name', $issuer->name);
        $signerTitle = (string) SystemSetting::getValue('pkwt_signer_title', 'HR & Finance Lead');

        $pdf = Pdf::loadView('pdf.official-letter', [
            'letter' => $letter,
            'employee' => $employee,
            'companyName' => $companyName,
            'companyAddress' => $companyAddress,
            'signerName' => $signerName,
            'signerTitle' => $signerTitle,
        ])->setPaper('a4', 'portrait');

        $safeSlug = Str::slug($letter->letter_number);
        $relativePath = "letters/{$safeSlug}-{$letter->id}.pdf";
        Storage::disk('local')->put($relativePath, $pdf->output());

        $letter->update(['pdf_path' => $relativePath]);

        $this->auditLogger->log(
            'official_letter.generated',
            $letter,
            null,
            ['letter_number' => $letter->letter_number, 'letter_type' => $type->value],
            $request
        );

        return $letter;
    }

    private function generateLetterNumber(OfficialLetterType $type): string
    {
        $prefixCode = match ($type) {
            OfficialLetterType::WorkCertificate => 'SKK',
            OfficialLetterType::AssignmentLetter => 'STG',
            OfficialLetterType::Paklaring => 'PKL',
        };

        $year = now()->format('Y');
        $month = now()->format('m');
        $prefix = "{$prefixCode}/HRD/{$year}/{$month}/";

        $latest = OfficialLetter::query()
            ->where('letter_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('letter_number');

        $nextNumber = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $nextNumber = ((int) $matches[1]) + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
    }
}
