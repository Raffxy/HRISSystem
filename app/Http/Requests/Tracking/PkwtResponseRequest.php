<?php

namespace App\Http\Requests\Tracking;

use Illuminate\Foundation\Http\FormRequest;

class PkwtResponseRequest extends FormRequest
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
            'decision' => ['required', 'in:accepted,declined'],
            'signed_name' => ['required_if:decision,accepted', 'nullable', 'string', 'max:150'],
            'notes' => ['required_if:decision,declined', 'nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'signed_name.required_if' => 'Nama lengkap tanda tangan persetujuan wajib diisi.',
            'notes.required_if' => 'Alasan penolakan kontrak wajib diisi.',
        ];
    }
}
