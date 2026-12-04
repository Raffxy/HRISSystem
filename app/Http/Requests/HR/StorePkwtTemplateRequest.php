<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePkwtTemplateRequest extends FormRequest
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
        $templateId = $this->route('template')?->id;

        return [
            'code' => ['required', 'string', 'max:30', Rule::unique('pkwt_templates', 'code')->ignore($templateId)],
            'name' => ['required', 'string', 'max:150'],
            'html_content' => ['required', 'string'],
            'is_default' => ['boolean'],
            'is_active' => ['boolean'],
        ];
    }
}
