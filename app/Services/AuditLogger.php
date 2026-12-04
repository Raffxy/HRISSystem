<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class AuditLogger
{
    /**
     * Record an audit trail entry for critical user, applicant, or system actions.
     *
     * @param  array<string, mixed>|null  $oldValues
     * @param  array<string, mixed>|null  $newValues
     */
    public function log(
        string $action,
        ?Model $auditable = null,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?Request $request = null,
        string $actorType = 'user',
        ?string $actorIdentifier = null,
    ): AuditLog {
        $req = $request ?? request();
        $user = $req?->user();

        return AuditLog::query()->create([
            'user_id' => $actorType === 'user' ? $user?->id : null,
            'actor_type' => $actorType,
            'actor_identifier' => $actorIdentifier ?? $user?->email,
            'action' => $action,
            'auditable_type' => $auditable ? $auditable::class : null,
            'auditable_id' => $auditable?->getKey(),
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => $req?->ip(),
            'user_agent' => $req?->userAgent(),
            'created_at' => now(),
        ]);
    }
}
