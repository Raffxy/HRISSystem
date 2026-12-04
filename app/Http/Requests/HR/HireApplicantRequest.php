<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class HireApplicantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'pkwt_template_id' => ['nullable', 'exists:pkwt_templates,id'],
            'department_id' => ['required', 'exists:departments,id'],
            'position_id' => ['required', 'exists:positions,id'],
            'contract_number' => ['nullable', 'string', 'max:60', 'unique:pkwt_contracts,contract_number'],
            'base_salary' => ['required', 'numeric', 'min:0'],
            'allowance' => ['required', 'numeric', 'min:0'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'work_location' => ['nullable', 'string', 'max:255'],
            'additional_terms' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
