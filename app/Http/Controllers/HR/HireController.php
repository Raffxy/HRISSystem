<?php

namespace App\Http\Controllers\HR;

use App\Enums\ApplicantStage;
use App\Enums\PkwtCandidateStatus;
use App\Enums\PkwtPdfStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\HR\HireApplicantRequest;
use App\Jobs\GeneratePkwtPdfJob;
use App\Models\Applicant;
use App\Models\Department;
use App\Models\PkwtContract;
use App\Models\PkwtTemplate;
use App\Models\Position;
use App\Services\AuditLogger;
use App\Services\PkwtRendererService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class HireController extends Controller
{
    public function __construct(
        private readonly PkwtRendererService $renderer,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function store(HireApplicantRequest $request, Applicant $applicant): RedirectResponse
    {
        if ($applicant->converted_at !== null) {
            return back()->with('error', 'Pelamar ini sudah dikonversi menjadi karyawan.');
        }

        $hasActiveContract = $applicant->pkwtContracts()
            ->whereIn('candidate_status', [PkwtCandidateStatus::Pending->value, PkwtCandidateStatus::Accepted->value])
            ->exists();

        if ($hasActiveContract) {
            return back()->with('error', 'Pelamar ini sudah memiliki kontrak PKWT aktif.');
        }

        $template = $request->filled('pkwt_template_id')
            ? PkwtTemplate::query()->findOrFail($request->integer('pkwt_template_id'))
            : PkwtTemplate::query()->where('is_active', true)->orderByDesc('is_default')->firstOrFail();

        $department = Department::query()->findOrFail($request->integer('department_id'));
        $position = Position::query()->findOrFail($request->integer('position_id'));

        $contract = DB::transaction(function () use ($request, $applicant, $template, $department, $position): PkwtContract {
            $contractNumber = $request->input('contract_number') ?: $this->generateContractNumber();

            $renderedHtml = $this->renderer->renderFromTemplate(
                template: $template,
                applicant: $applicant,
                department: $department,
                position: $position,
                contractNumber: $contractNumber,
                baseSalary: (float) $request->input('base_salary'),
                allowance: (float) $request->input('allowance'),
                startDate: $request->string('start_date')->toString(),
                endDate: $request->string('end_date')->toString(),
            );

            $oldStage = $applicant->stage->value;

            $applicant->update([
                'stage' => ApplicantStage::Hired,
                'hired_at' => now(),
            ]);

            $created = PkwtContract::query()->create([
                'applicant_id' => $applicant->id,
                'pkwt_template_id' => $template->id,
                'department_id' => $department->id,
                'position_id' => $position->id,
                'contract_number' => $contractNumber,
                'base_salary' => $request->input('base_salary'),
                'allowance' => $request->input('allowance'),
                'start_date' => $request->string('start_date')->toString(),
                'end_date' => $request->string('end_date')->toString(),
                'work_location' => $request->input('work_location'),
                'additional_terms' => $request->input('additional_terms'),
                'rendered_html' => $renderedHtml,
                'pdf_status' => PkwtPdfStatus::Pending,
                'candidate_status' => PkwtCandidateStatus::Pending,
                'created_by' => $request->user()?->id,
            ]);

            $this->auditLogger->log(
                'applicant.hired_and_pkwt_issued',
                $created,
                ['stage' => $oldStage],
                ['stage' => ApplicantStage::Hired->value, 'contract_number' => $created->contract_number],
                $request
            );

            GeneratePkwtPdfJob::dispatch($created->id)->afterCommit();

            return $created;
        });

        return back()->with('success', "Pelamar dinyatakan diterima. Kontrak PKWT ({$contract->contract_number}) sedang diproses oleh antrean.");
    }

    private function generateContractNumber(): string
    {
        $year = now()->format('Y');
        $month = now()->format('m');
        $prefix = "PKWT/HRD/{$year}/{$month}/";

        $latest = PkwtContract::query()
            ->where('contract_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('contract_number');

        $nextNumber = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $nextNumber = ((int) $matches[1]) + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
    }
}
