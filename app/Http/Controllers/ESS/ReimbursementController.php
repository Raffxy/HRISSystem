<?php

namespace App\Http\Controllers\ESS;

use App\Http\Controllers\Controller;
use App\Models\Reimbursement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ReimbursementController extends Controller
{
    public function index(Request $request): Response
    {
        $employee = $request->user()->employee()->firstOrFail();

        $reimbursements = Reimbursement::query()
            ->where('employee_id', $employee->id)
            ->latest('claim_date')
            ->paginate(12);

        return Inertia::render('ESS/Reimbursements/Index', [
            'reimbursements' => $reimbursements,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'in:medical,transport,meal,accommodation,office_supplies,other'],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:1000'],
            'claim_date' => ['required', 'date', 'before_or_equal:today'],
            'amount' => ['required', 'numeric', 'min:1000', 'max:50000000'],
            'receipt' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ]);

        $employee = $request->user()->employee()->firstOrFail();
        $receiptPath = Storage::disk('local')->putFile('receipts', $request->file('receipt'));
        $claimNumber = 'RMB-'.now()->format('Ymd').'-'.str_pad((string) (Reimbursement::query()->count() + 1), 4, '0', STR_PAD_LEFT);

        Reimbursement::query()->create([
            'employee_id' => $employee->id,
            'claim_number' => $claimNumber,
            'category' => $validated['category'],
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'claim_date' => $validated['claim_date'],
            'amount' => $validated['amount'],
            'receipt_path' => $receiptPath,
            'status' => 'pending',
        ]);

        return back()->with('success', "Klaim reimbursement ({$claimNumber}) berhasil diajukan.");
    }
}
