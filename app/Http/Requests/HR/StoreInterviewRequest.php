<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class StoreInterviewRequest extends FormRequest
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
            'stage_name' => ['required', 'string', 'max:100'],
            'scheduled_at' => ['required', 'date', 'after:now'],
            'duration_minutes' => ['required', 'integer', 'min:15', 'max:240'],
            'method' => ['required', 'in:offline,online'],
            'location_address' => ['required_if:method,offline', 'nullable', 'string', 'max:500'],
            'meeting_or_maps_url' => ['required', 'url', 'max:500'],
            'pic_user_id' => ['nullable', 'exists:users,id'],
            'pic_name' => ['required', 'string', 'max:120'],
            'pic_phone' => ['nullable', 'string', 'max:25'],
            'hr_notes' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
