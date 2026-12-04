<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\Reimbursement;
use App\Notifications\RequestStatusNotification;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReimbursementController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(): Response
    {
        $reimbursements = Reimbursement::query()
            ->with(['employee.department:id,name', 'employee.user', 'verifier:id,name'])
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->latest()
            ->paginate(15);

        return Inertia::render('HR/Finance/Reimbursements', [
            'reimbursements' => $reimbursements,
        ]);
    }

    public function verify(Request $request, Reimbursement $reimbursement): RedirectResponse
    {
        $validated = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'rejection_reason' => ['required_if:decision,rejected', 'nullable', 'string', 'max:1000'],
        ]);

        if ($reimbursement->status !== 'pending') {
            return back()->with('error', 'Reimbursement ini sudah diverifikasi sebelumnya.');
        }

        $reimbursement->update([
            'status' => $validated['decision'],
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
            'rejection_reason' => $validated['decision'] === 'rejected' ? ($validated['rejection_reason'] ?? null) : null,
        ]);

        $reimbursement->employee?->user?->notify(new RequestStatusNotification(
            title: $validated['decision'] === 'approved' ? 'Reimbursement Disetujui' : 'Reimbursement Ditolak',
            message: "Klaim {$reimbursement->claim_number} ({$reimbursement->title}) telah {$validated['decision']}.",
            category: 'reimbursement',
            actionUrl: route('ess.reimbursements.index'),
        ));

        $this->auditLogger->log("reimbursement.{$validated['decision']}", $reimbursement, null, $validated, $request);

        return back()->with('success', 'Status reimbursement berhasil diperbarui.');
    }
}
