<?php

namespace App\Http\Controllers\HR;

use App\Enums\OfficialLetterType;
use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\OfficialLetter;
use App\Services\OfficialLetterService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OfficialLetterController extends Controller
{
    public function __construct(
        private readonly OfficialLetterService $letterService
    ) {}

    public function index(): Response
    {
        return Inertia::render('HR/GA/Letters', [
            'letters' => OfficialLetter::query()
                ->with(['employee:id,employee_code,full_name', 'issuer:id,name'])
                ->latest()
                ->paginate(15),
            'employees' => Employee::query()->orderBy('full_name')->get(['id', 'employee_code', 'full_name']),
            'letterTypes' => array_map(
                static fn (OfficialLetterType $t): array => ['value' => $t->value, 'label' => $t->label()],
                OfficialLetterType::cases()
            ),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'exists:employees,id'],
            'letter_type' => ['required', 'in:work_certificate,assignment_letter,paklaring'],
            'subject' => ['required', 'string', 'max:200'],
            'issued_date' => ['required', 'date'],
            'effective_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:effective_date'],
            'destination_or_purpose' => ['nullable', 'string', 'max:1000'],
        ]);

        $employee = Employee::query()->findOrFail($validated['employee_id']);
        $type = OfficialLetterType::from($validated['letter_type']);

        $letter = $this->letterService->generate($employee, $type, $validated, $request->user(), $request);

        return back()->with('success', "Surat resmi ({$letter->letter_number}) berhasil diterbitkan dalam format PDF.");
    }
}
