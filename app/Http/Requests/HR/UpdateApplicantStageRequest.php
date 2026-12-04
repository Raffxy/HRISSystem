<?php

namespace App\Http\Requests\HR;

use App\Enums\ApplicantStage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateApplicantStageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'stage' => [
                'required',
                Rule::in(array_map(
                    static fn (ApplicantStage $s): string => $s->value,
                    array_filter(ApplicantStage::cases(), static fn (ApplicantStage $s): bool => $s !== ApplicantStage::Hired)
                )),
            ],
            'hr_notes' => ['nullable', 'string', 'max:2000'],
            'rejection_reason' => ['required_if:stage,rejected', 'nullable', 'string', 'max:1000'],
        ];
    }
}
