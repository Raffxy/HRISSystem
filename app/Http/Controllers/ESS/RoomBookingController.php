<?php

namespace App\Http\Controllers\ESS;

use App\Http\Controllers\Controller;
use App\Models\MeetingRoom;
use App\Models\RoomBooking;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RoomBookingController extends Controller
{
    public function index(Request $request): Response
    {
        $date = $request->input('date', now()->toDateString());

        return Inertia::render('ESS/RoomBookings/Index', [
            'rooms' => MeetingRoom::query()->where('is_active', true)->orderBy('name')->get(),
            'bookings' => RoomBooking::query()
                ->with(['meetingRoom:id,code,name,location', 'employee:id,full_name'])
                ->whereDate('booking_date', $date)
                ->where('status', '!=', 'cancelled')
                ->orderBy('start_time')
                ->get(),
            'selectedDate' => $date,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'meeting_room_id' => ['required', 'exists:meeting_rooms,id'],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'booking_date' => ['required', 'date', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'participants_count' => ['required', 'integer', 'min:1'],
        ]);

        $employee = $request->user()->employee()->firstOrFail();

        DB::transaction(function () use ($validated, $employee): void {
            $room = MeetingRoom::query()->lockForUpdate()->findOrFail($validated['meeting_room_id']);

            if (! $room->is_active) {
                throw ValidationException::withMessages([
                    'meeting_room_id' => 'Ruang rapat sedang tidak aktif.',
                ]);
            }

            if ((int) $validated['participants_count'] > $room->capacity) {
                throw ValidationException::withMessages([
                    'participants_count' => "Jumlah peserta melebihi kapasitas {$room->name} ({$room->capacity} orang).",
                ]);
            }

            $conflict = RoomBooking::query()
                ->where('meeting_room_id', $room->id)
                ->whereDate('booking_date', $validated['booking_date'])
                ->where('status', 'confirmed')
                ->where('start_time', '<', $validated['end_time'])
                ->where('end_time', '>', $validated['start_time'])
                ->exists();

            if ($conflict) {
                throw ValidationException::withMessages([
                    'start_time' => "Bentrok jadwal: {$room->name} sudah dibooking pada rentang jam tersebut.",
                ]);
            }

            RoomBooking::query()->create([
                'meeting_room_id' => $room->id,
                'employee_id' => $employee->id,
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'booking_date' => $validated['booking_date'],
                'start_time' => $validated['start_time'],
                'end_time' => $validated['end_time'],
                'participants_count' => $validated['participants_count'],
                'status' => 'confirmed',
            ]);
        });

        return back()->with('success', 'Booking ruang rapat berhasil dikonfirmasi.');
    }

    public function cancel(Request $request, RoomBooking $roomBooking): RedirectResponse
    {
        $employee = $request->user()->employee()->firstOrFail();

        if ((int) $roomBooking->employee_id !== (int) $employee->id) {
            abort(403);
        }

        $roomBooking->update([
            'status' => 'cancelled',
            'cancelled_reason' => $request->input('reason', 'Dibatalkan oleh pemesan.'),
        ]);

        return back()->with('success', 'Booking ruang rapat dibatalkan.');
    }
}
