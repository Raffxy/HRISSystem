<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class StoreJobPostingRequest extends FormRequest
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
            'department_id' => ['required', 'exists:departments,id'],
            'position_id' => ['required', 'exists:positions,id'],
            'office_location_id' => ['nullable', 'exists:office_locations,id'],
            'title' => ['required', 'string', 'max:160'],
            'employment_type' => ['required', 'in:pkwt,pkwtt,internship,freelance'],
            'work_mode' => ['required', 'in:onsite,hybrid,remote'],
            'salary_min' => ['nullable', 'numeric', 'min:0'],
            'salary_max' => ['nullable', 'numeric', 'gte:salary_min'],
            'show_salary' => ['boolean'],
            'quota' => ['required', 'integer', 'min:1', 'max:100'],
            'description' => ['required', 'string'],
            'requirements' => ['required', 'string'],
            'benefits' => ['nullable', 'string'],
            'status' => ['required', 'in:draft,published,closed'],
            'closing_date' => ['nullable', 'date'],
        ];
    }
}
