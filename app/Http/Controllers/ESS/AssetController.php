<?php

namespace App\Http\Controllers\ESS;

use App\Enums\AssetStatus;
use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\AssetLoan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssetController extends Controller
{
    public function index(Request $request): Response
    {
        $employee = $request->user()->employee()->firstOrFail();

        return Inertia::render('ESS/Assets/Index', [
            'assets' => Asset::query()->where('status', '!=', AssetStatus::Retired->value)->orderBy('name')->get(),
            'myLoans' => AssetLoan::query()
                ->with('asset:id,asset_code,name,category')
                ->where('employee_id', $employee->id)
                ->latest()
                ->get(),
        ]);
    }

    public function borrow(Request $request, Asset $asset): RedirectResponse
    {
        $validated = $request->validate([
            'purpose' => ['required', 'string', 'max:1000'],
            'loan_date' => ['required', 'date', 'after_or_equal:today'],
            'expected_return_date' => ['required', 'date', 'after_or_equal:loan_date'],
        ]);

        if ($asset->status !== AssetStatus::Available) {
            return back()->with('error', 'Aset ini sedang tidak tersedia untuk dipinjam.');
        }

        $employee = $request->user()->employee()->firstOrFail();
        $loanNumber = 'PINJAM-'.now()->format('Ymd').'-'.str_pad((string) (AssetLoan::query()->count() + 1), 4, '0', STR_PAD_LEFT);

        AssetLoan::query()->create([
            'asset_id' => $asset->id,
            'employee_id' => $employee->id,
            'loan_number' => $loanNumber,
            'purpose' => $validated['purpose'],
            'loan_date' => $validated['loan_date'],
            'expected_return_date' => $validated['expected_return_date'],
            'condition_on_loan' => $asset->condition,
            'status' => 'pending',
        ]);

        return back()->with('success', "Permintaan peminjaman aset ({$loanNumber}) berhasil diajukan.");
    }
}
