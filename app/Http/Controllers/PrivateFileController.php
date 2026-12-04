<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Applicant;
use App\Models\LeaveRequest;
use App\Models\OfficialLetter;
use App\Models\Payslip;
use App\Models\PkwtContract;
use App\Models\Reimbursement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PrivateFileController extends Controller
{
    public function show(Request $request, string $type, int $id): StreamedResponse
    {
        $user = $request->user();

        if (! $user) {
            abort(401);
        }

        [$path, $downloadName] = match ($type) {
            'cv' => $this->resolveApplicantCv($user, $id),
            'pkwt' => $this->resolvePkwtPdf($user, $id),
            'payslip' => $this->resolvePayslipPdf($user, $id),
            'receipt' => $this->resolveReimbursementReceipt($user, $id),
            'leave' => $this->resolveLeaveAttachment($user, $id),
            'letter' => $this->resolveOfficialLetterPdf($user, $id),
            default => abort(404, 'Jenis dokumen tidak dikenali.'),
        };

        if (! $path || ! Storage::disk('local')->exists($path)) {
            abort(404, 'Berkas tidak ditemukan di penyimpanan privat.');
        }

        $disposition = $request->boolean('download') ? 'attachment' : 'inline';

        return Storage::disk('local')->response($path, $downloadName, [
            'Content-Disposition' => "{$disposition}; filename=\"{$downloadName}\"",
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function resolveApplicantCv($user, int $id): array
    {
        if (! $user->hasAnyRole([UserRole::HrFinance->value, UserRole::SuperAdmin->value])) {
            abort(403, 'Anda tidak memiliki izin mengakses berkas CV pelamar.');
        }

        $applicant = Applicant::query()->findOrFail($id);

        return [$applicant->cv_path, $applicant->cv_original_name ?: "CV-{$applicant->application_code}.pdf"];
    }

    /**
     * @return array{0: string|null, 1: string}
     */
    private function resolvePkwtPdf($user, int $id): array
    {
        $contract = PkwtContract::query()->with('applicant.employee')->findOrFail($id);

        $isHrOrAdmin = $user->hasAnyRole([UserRole::HrFinance->value, UserRole::SuperAdmin->value]);
        $isOwner = $contract->applicant?->employee?->user_id === $user->id;

        if (! $isHrOrAdmin && ! $isOwner) {
            abort(403, 'Anda tidak memiliki izin mengakses dokumen PKWT ini.');
        }

        return [$contract->pdf_path, "PKWT-{$contract->contract_number}.pdf"];
    }

    /**
     * @return array{0: string|null, 1: string}
     */
    private function resolvePayslipPdf($user, int $id): array
    {
        $payslip = Payslip::query()->with('employee')->findOrFail($id);

        $isHrOrAdmin = $user->hasAnyRole([UserRole::HrFinance->value, UserRole::SuperAdmin->value]);
        $isOwner = $payslip->employee?->user_id === $user->id && $payslip->is_published;

        if (! $isHrOrAdmin && ! $isOwner) {
            abort(403, 'Anda tidak memiliki izin mengakses slip gaji ini.');
        }

        return [$payslip->pdf_path, "SlipGaji-{$payslip->payslip_number}.pdf"];
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function resolveReimbursementReceipt($user, int $id): array
    {
        $reimbursement = Reimbursement::query()->with('employee')->findOrFail($id);

        $isHrOrAdmin = $user->hasAnyRole([UserRole::HrFinance->value, UserRole::SuperAdmin->value]);
        $isOwner = $reimbursement->employee?->user_id === $user->id;

        if (! $isHrOrAdmin && ! $isOwner) {
            abort(403, 'Anda tidak memiliki izin mengakses bukti reimbursement ini.');
        }

        $extension = pathinfo($reimbursement->receipt_path, PATHINFO_EXTENSION) ?: 'pdf';

        return [$reimbursement->receipt_path, "Bukti-{$reimbursement->claim_number}.{$extension}"];
    }

    /**
     * @return array{0: string|null, 1: string}
     */
    private function resolveLeaveAttachment($user, int $id): array
    {
        $leave = LeaveRequest::query()->with('employee')->findOrFail($id);

        $isHrOrAdmin = $user->hasAnyRole([UserRole::HrFinance->value, UserRole::SuperAdmin->value]);
        $isOwner = $leave->employee?->user_id === $user->id;
        $isDepartmentManager = $user->hasRole(UserRole::Manager->value)
            && $user->employee?->department_id !== null
            && (int) $user->employee->department_id === (int) $leave->employee?->department_id;

        if (! $isHrOrAdmin && ! $isOwner && ! $isDepartmentManager) {
            abort(403, 'Anda tidak memiliki izin mengakses lampiran cuti ini.');
        }

        $extension = pathinfo((string) $leave->attachment_path, PATHINFO_EXTENSION) ?: 'pdf';

        return [$leave->attachment_path, "Lampiran-Cuti-{$leave->id}.{$extension}"];
    }

    /**
     * @return array{0: string|null, 1: string}
     */
    private function resolveOfficialLetterPdf($user, int $id): array
    {
        $letter = OfficialLetter::query()->with('employee')->findOrFail($id);

        $isHrOrAdmin = $user->hasAnyRole([UserRole::HrFinance->value, UserRole::SuperAdmin->value]);
        $isOwner = $letter->employee?->user_id === $user->id;

        if (! $isHrOrAdmin && ! $isOwner) {
            abort(403, 'Anda tidak memiliki izin mengakses surat administrasi ini.');
        }

        return [$letter->pdf_path, "Surat-{$letter->letter_number}.pdf"];
    }
}
