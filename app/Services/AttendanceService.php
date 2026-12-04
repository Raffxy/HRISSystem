<?php

namespace App\Services;

use App\Enums\AttendanceStatus;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\OfficeLocation;
use App\Models\WorkSchedule;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\IpUtils;

class AttendanceService
{
    public function __construct(
        private readonly AuditLogger $auditLogger
    ) {}

    /**
     * Calculate spherical distance between two GPS coordinates in meters using the Haversine formula.
     */
    public function haversineDistanceMeters(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadiusMeters = 6371000.0;

        $latDelta = deg2rad($lat2 - $lat1);
        $lngDelta = deg2rad($lng2 - $lng1);

        $a = sin($latDelta / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * (sin($lngDelta / 2) ** 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return round($earthRadiusMeters * $c, 2);
    }

    public function isIpAllowed(?string $ip, OfficeLocation $location): bool
    {
        if (! $location->is_strict_ip) {
            return true;
        }

        $allowed = $location->allowed_ips ?? [];
        if (empty($allowed)) {
            return true;
        }

        if ($ip === null || $ip === '') {
            return false;
        }

        return IpUtils::checkIp($ip, $allowed);
    }

    public function clockIn(
        Employee $employee,
        float $latitude,
        float $longitude,
        Request $request,
        ?string $notes = null
    ): Attendance {
        $now = Carbon::now(config('app.timezone', 'Asia/Jakarta'));
        $today = $now->toDateString();

        $existing = Attendance::query()
            ->where('employee_id', $employee->id)
            ->whereDate('attendance_date', $today)
            ->first();

        if ($existing && $existing->clock_in_at !== null) {
            throw ValidationException::withMessages([
                'attendance' => 'Anda sudah melakukan clock-in hari ini.',
            ]);
        }

        $location = $employee->officeLocation
            ?? OfficeLocation::query()->where('is_active', true)->orderBy('id')->first();

        if (! $location) {
            throw ValidationException::withMessages([
                'attendance' => 'Lokasi kantor belum dikonfigurasi oleh admin.',
            ]);
        }

        $distance = $this->haversineDistanceMeters(
            $latitude,
            $longitude,
            (float) $location->latitude,
            (float) $location->longitude
        );

        if ($distance > (float) $location->radius_meters) {
            throw ValidationException::withMessages([
                'latitude' => "Lokasi Anda berada di luar radius kantor ({$distance} m dari batas maksimal {$location->radius_meters} m).",
            ]);
        }

        $ip = $request->ip();
        if (! $this->isIpAllowed($ip, $location)) {
            throw ValidationException::withMessages([
                'ip' => "Alamat IP Anda ({$ip}) tidak termasuk dalam whitelist jaringan kantor {$location->name}.",
            ]);
        }

        $schedule = $employee->workSchedule
            ?? WorkSchedule::query()->where('is_default', true)->where('is_active', true)->first();

        $lateMinutes = 0;
        $status = AttendanceStatus::Present;

        if ($schedule) {
            $scheduledIn = Carbon::parse("{$today} {$schedule->clock_in_time}", config('app.timezone', 'Asia/Jakarta'));
            $graceTime = $scheduledIn->copy()->addMinutes((int) $schedule->late_tolerance_minutes);

            if ($now->greaterThan($graceTime)) {
                $lateMinutes = (int) $scheduledIn->diffInMinutes($now);
                $status = AttendanceStatus::Late;
            }
        }

        $attendance = Attendance::query()->updateOrCreate(
            [
                'employee_id' => $employee->id,
                'attendance_date' => $today,
            ],
            [
                'office_location_id' => $location->id,
                'work_schedule_id' => $schedule?->id,
                'clock_in_at' => $now,
                'clock_in_lat' => $latitude,
                'clock_in_lng' => $longitude,
                'clock_in_distance_meters' => $distance,
                'clock_in_ip' => $ip,
                'status' => $status,
                'late_minutes' => $lateMinutes,
                'notes' => $notes,
            ]
        );

        $this->auditLogger->log(
            action: 'attendance.clock_in',
            auditable: $attendance,
            newValues: ['distance_meters' => $distance, 'status' => $status->value, 'late_minutes' => $lateMinutes],
            request: $request,
        );

        return $attendance;
    }

    public function clockOut(
        Employee $employee,
        float $latitude,
        float $longitude,
        Request $request,
        ?string $notes = null
    ): Attendance {
        $now = Carbon::now(config('app.timezone', 'Asia/Jakarta'));
        $today = $now->toDateString();

        $attendance = Attendance::query()
            ->where('employee_id', $employee->id)
            ->whereDate('attendance_date', $today)
            ->first();

        if (! $attendance || $attendance->clock_in_at === null) {
            throw ValidationException::withMessages([
                'attendance' => 'Anda belum melakukan clock-in hari ini.',
            ]);
        }

        if ($attendance->clock_out_at !== null) {
            throw ValidationException::withMessages([
                'attendance' => 'Anda sudah melakukan clock-out hari ini.',
            ]);
        }

        $location = $attendance->officeLocation
            ?? $employee->officeLocation
            ?? OfficeLocation::query()->where('is_active', true)->orderBy('id')->first();

        $distance = $location
            ? $this->haversineDistanceMeters($latitude, $longitude, (float) $location->latitude, (float) $location->longitude)
            : 0.0;

        if ($location && $distance > (float) $location->radius_meters) {
            throw ValidationException::withMessages([
                'latitude' => "Lokasi clock-out berada di luar radius kantor ({$distance} m dari batas {$location->radius_meters} m).",
            ]);
        }

        $ip = $request->ip();
        if ($location && ! $this->isIpAllowed($ip, $location)) {
            throw ValidationException::withMessages([
                'ip' => "Alamat IP Anda ({$ip}) tidak termasuk dalam whitelist jaringan kantor.",
            ]);
        }

        $earlyLeaveMinutes = 0;
        $schedule = $attendance->workSchedule ?? $employee->workSchedule;

        if ($schedule) {
            $scheduledOut = Carbon::parse("{$today} {$schedule->clock_out_time}", config('app.timezone', 'Asia/Jakarta'));
            $allowedEarly = $scheduledOut->copy()->subMinutes((int) $schedule->early_leave_tolerance_minutes);
            if ($now->lessThan($allowedEarly)) {
                $earlyLeaveMinutes = (int) $now->diffInMinutes($scheduledOut);
            }
        }

        $workDurationMinutes = (int) $attendance->clock_in_at->diffInMinutes($now);

        $attendance->update([
            'clock_out_at' => $now,
            'clock_out_lat' => $latitude,
            'clock_out_lng' => $longitude,
            'clock_out_distance_meters' => $distance,
            'clock_out_ip' => $ip,
            'early_leave_minutes' => $earlyLeaveMinutes,
            'work_duration_minutes' => $workDurationMinutes,
            'notes' => $notes ?? $attendance->notes,
        ]);

        $this->auditLogger->log(
            action: 'attendance.clock_out',
            auditable: $attendance,
            newValues: ['distance_meters' => $distance, 'work_duration_minutes' => $workDurationMinutes],
            request: $request,
        );

        return $attendance;
    }
}
