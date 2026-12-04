<?php

namespace App\Http\Requests\Tracking;

use Illuminate\Foundation\Http\FormRequest;

class InterviewResponseRequest extends FormRequest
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
            'candidate_response' => ['required', 'in:confirmed,reschedule_requested'],
            'candidate_notes' => ['required_if:candidate_response,reschedule_requested', 'nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'candidate_response.in' => 'Status konfirmasi tidak valid.',
            'candidate_notes.required_if' => 'Alasan reschedule wajib diisi saat mengajukan penjadwalan ulang.',
        ];
    }
}
