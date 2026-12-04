<?php

namespace App\Services;

use App\Models\Applicant;
use App\Models\Department;
use App\Models\PkwtContract;
use App\Models\PkwtTemplate;
use App\Models\Position;
use App\Support\IndonesianFormatter;

class PkwtRendererService
{
    /**
     * List of supported dynamic placeholders for PKWT templates.
     *
     * @return array<int, string>
     */
    public static function placeholders(): array
    {
        return [
            '{{nama_kandidat}}',
            '{{nik}}',
            '{{tempat_tanggal_lahir}}',
            '{{alamat}}',
            '{{jabatan}}',
            '{{divisi}}',
            '{{gaji_pokok}}',
            '{{tunjangan}}',
            '{{tanggal_mulai}}',
            '{{tanggal_berakhir}}',
            '{{nomor_surat}}',
        ];
    }

    public function renderFromTemplate(
        PkwtTemplate $template,
        Applicant $applicant,
        Department $department,
        Position $position,
        string $contractNumber,
        float $baseSalary,
        float $allowance,
        string $startDate,
        string $endDate,
    ): string {
        $ttl = trim($applicant->birth_place.', '.IndonesianFormatter::formatDate($applicant->birth_date));

        $replacements = [
            '{{nama_kandidat}}' => e($applicant->full_name),
            '{{nik}}' => e($applicant->nik),
            '{{tempat_tanggal_lahir}}' => e($ttl),
            '{{alamat}}' => e($applicant->address),
            '{{jabatan}}' => e($position->name),
            '{{divisi}}' => e($department->name),
            '{{gaji_pokok}}' => e(IndonesianFormatter::formatRupiah($baseSalary)),
            '{{tunjangan}}' => e(IndonesianFormatter::formatRupiah($allowance)),
            '{{tanggal_mulai}}' => e(IndonesianFormatter::formatDate($startDate)),
            '{{tanggal_berakhir}}' => e(IndonesianFormatter::formatDate($endDate)),
            '{{nomor_surat}}' => e($contractNumber),
        ];

        return strtr($template->html_content, $replacements);
    }

    public function renderContract(PkwtContract $contract): string
    {
        $contract->loadMissing(['template', 'applicant', 'department', 'position']);

        if (! $contract->template) {
            return (string) $contract->rendered_html;
        }

        return $this->renderFromTemplate(
            $contract->template,
            $contract->applicant,
            $contract->department,
            $contract->position,
            $contract->contract_number,
            (float) $contract->base_salary,
            (float) $contract->allowance,
            $contract->start_date->toDateString(),
            $contract->end_date->toDateString(),
        );
    }
}
