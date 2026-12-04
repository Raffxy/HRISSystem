<?php

namespace App\Http\Requests\Career;

use Illuminate\Foundation\Http\FormRequest;

class ApplyJobRequest extends FormRequest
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
            'full_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['required', 'string', 'min:9', 'max:25'],
            'nik' => ['required', 'digits:16'],
            'birth_place' => ['required', 'string', 'max:100'],
            'birth_date' => ['required', 'date', 'before:today'],
            'gender' => ['required', 'in:L,P'],
            'address' => ['required', 'string', 'max:1000'],
            'last_education' => ['required', 'string', 'max:100'],
            'institution' => ['nullable', 'string', 'max:150'],
            'years_of_experience' => ['required', 'integer', 'min:0', 'max:60'],
            'expected_salary' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
            'portfolio_url' => ['nullable', 'url', 'max:255'],
            'cover_letter' => ['nullable', 'string', 'max:3000'],
            'cv' => ['required', 'file', 'mimes:pdf', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nik.digits' => 'NIK KTP harus terdiri dari tepat 16 digit angka.',
            'cv.required' => 'Berkas CV dalam format PDF wajib diunggah.',
            'cv.mimes' => 'Berkas CV harus berformat PDF.',
            'cv.max' => 'Ukuran berkas CV maksimal 5 MB.',
        ];
    }
}
