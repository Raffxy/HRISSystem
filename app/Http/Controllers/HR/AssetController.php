<?php

namespace App\Http\Controllers\HR;

use App\Enums\AssetStatus;
use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\AssetLoan;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AssetController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    public function index(): Response
    {
        return Inertia::render('HR/GA/Assets', [
            'assets' => Asset::query()->latest()->get(),
            'loans' => AssetLoan::query()
                ->with(['asset:id,asset_code,name', 'employee:id,employee_code,full_name'])
                ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
                ->latest()
                ->paginate(15),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'asset_code' => ['required', 'string', 'max:40', 'unique:assets,asset_code'],
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', 'in:laptop,camera,vehicle,peripheral,other'],
            'brand_model' => ['nullable', 'string', 'max:150'],
            'serial_number' => ['nullable', 'string', 'max:100'],
            'purchase_date' => ['nullable', 'date'],
            'purchase_price' => ['nullable', 'numeric', 'min:0'],
            'condition' => ['required', 'in:good,fair,damaged'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $asset = Asset::query()->create(array_merge($validated, ['status' => AssetStatus::Available]));
        $this->auditLogger->log('asset.created', $asset, null, ['asset_code' => $asset->asset_code], $request);

        return back()->with('success', 'Aset kantor berhasil ditambahkan.');
    }

    public function decideLoan(Request $request, AssetLoan $assetLoan): RedirectResponse
    {
        $validated = $request->validate([
            'decision' => ['required', 'in:borrowed,rejected'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($assetLoan->status !== 'pending') {
            return back()->with('error', 'Peminjaman ini sudah diproses.');
        }

        DB::transaction(function () use ($assetLoan, $validated, $request): void {
            if ($validated['decision'] === 'borrowed') {
                $asset = Asset::query()->lockForUpdate()->findOrFail($assetLoan->asset_id);
                if ($asset->status !== AssetStatus::Available) {
                    abort(422, 'Aset sedang dipinjam atau tidak tersedia.');
                }
                $asset->update(['status' => AssetStatus::Borrowed]);
            }

            $assetLoan->update([
                'status' => $validated['decision'],
                'approved_by' => $request->user()->id,
                'approved_at' => now(),
                'notes' => $validated['notes'] ?? $assetLoan->notes,
            ]);
        });

        return back()->with('success', 'Status peminjaman aset berhasil diperbarui.');
    }

    public function markReturned(Request $request, AssetLoan $assetLoan): RedirectResponse
    {
        $validated = $request->validate([
            'condition_on_return' => ['required', 'in:good,fair,damaged'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($assetLoan->status !== 'borrowed') {
            return back()->with('error', 'Hanya aset berstatus dipinjam yang dapat dikembalikan.');
        }

        DB::transaction(function () use ($assetLoan, $validated): void {
            $assetLoan->update([
                'status' => 'returned',
                'actual_return_date' => now()->toDateString(),
                'condition_on_return' => $validated['condition_on_return'],
                'notes' => $validated['notes'] ?? $assetLoan->notes,
            ]);

            $assetLoan->asset->update([
                'status' => $validated['condition_on_return'] === 'damaged' ? AssetStatus::Maintenance : AssetStatus::Available,
                'condition' => $validated['condition_on_return'],
            ]);
        });

        return back()->with('success', 'Pengembalian aset berhasil dicatat.');
    }
}
