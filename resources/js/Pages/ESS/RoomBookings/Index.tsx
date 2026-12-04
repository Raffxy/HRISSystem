import { Head, router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId } from '@/lib/format';

interface Room {
    id: number;
    code: string;
    name: string;
    location: string;
    capacity: number;
}

interface Booking {
    id: number;
    title: string;
    booking_date: string;
    start_time: string;
    end_time: string;
    participants_count: number;
    status: string;
    meeting_room?: Room;
    employee?: { full_name: string };
}

export default function EssRoomBookingsIndex({
    rooms,
    bookings,
    selectedDate,
}: {
    rooms: Room[];
    bookings: Booking[];
    selectedDate: string;
}) {
    const [openModal, setOpenModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        meeting_room_id: rooms[0] ? String(rooms[0].id) : '',
        title: '',
        description: '',
        booking_date: selectedDate,
        start_time: '09:00',
        end_time: '10:00',
        participants_count: '4',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/ess/room-bookings', {
            onSuccess: () => {
                reset('title', 'description');
                setOpenModal(false);
            },
        });
    };

    const handleDateChange = (newDate: string) => {
        setData('booking_date', newDate);
        router.get('/ess/room-bookings', { date: newDate }, { preserveState: true });
    };

    const columns: DataTableColumn<Booking>[] = [
        {
            key: 'room',
            header: 'Ruang Rapat',
            render: (b) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{b.meeting_room?.name}</p>
                    <p className="text-xs text-slate-500">{b.meeting_room?.location}</p>
                </div>
            ),
        },
        {
            key: 'title',
            header: 'Agenda',
            render: (b) => <span>{b.title}</span>,
        },
        {
            key: 'time',
            header: 'Jam',
            render: (b) => (
                <span className="num-tabular text-xs font-medium">
                    {b.start_time.slice(0, 5)} - {b.end_time.slice(0, 5)} WIB
                </span>
            ),
        },
        {
            key: 'pic',
            header: 'Pemesan',
            render: (b) => (
                <span className="text-xs text-slate-600 dark:text-zinc-300">
                    {b.employee?.full_name} (<span className="num-tabular">{b.participants_count}</span> org)
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (b) => <StatusBadge status={b.status} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (b) => (
                <button
                    type="button"
                    onClick={() => router.patch(`/ess/room-bookings/${b.id}/cancel`)}
                    className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                >
                    Batalkan
                </button>
            ),
        },
    ];

    return (
        <AppLayout title="Booking Ruang Rapat" breadcrumb="Fasilitas / Ruang Rapat">
            <Head title="Booking Ruang Rapat" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Sistem otomatis mencegah bentrok jadwal ruang rapat pada tanggal yang sama.
                    </p>
                    <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <Plus className="h-4 w-4" />
                        Booking Ruang Rapat
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={bookings}
                    keyExtractor={(b) => b.id}
                    emptyMessage="Semua ruang rapat tersedia sepanjang hari pada tanggal ini."
                    toolbar={
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
                                Jadwal Terpakai ({formatDateId(selectedDate)})
                            </h2>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className="num-tabular h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            />
                        </div>
                    }
                />
            </div>

            <Modal open={openModal} onClose={() => setOpenModal(false)} title="Reservasi Ruang Rapat">
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Ruang Rapat</label>
                        <select
                            value={data.meeting_room_id}
                            onChange={(e) => setData('meeting_room_id', e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        >
                            {rooms.map((room) => (
                                <option key={room.id} value={room.id}>
                                    {room.name} (Kapasitas {room.capacity} orang)
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Agenda Rapat</label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Jumlah Peserta</label>
                            <input
                                type="number"
                                min={1}
                                value={data.participants_count}
                                onChange={(e) => setData('participants_count', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                            {errors.participants_count && <p className="mt-1 text-xs text-rose-600">{errors.participants_count}</p>}
                        </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Tanggal</label>
                            <input
                                type="date"
                                value={data.booking_date}
                                onChange={(e) => setData('booking_date', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Jam Mulai</label>
                            <input
                                type="time"
                                value={data.start_time}
                                onChange={(e) => setData('start_time', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                            {errors.start_time && <p className="mt-1 text-xs text-rose-600">{errors.start_time}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Jam Selesai</label>
                            <input
                                type="time"
                                value={data.end_time}
                                onChange={(e) => setData('end_time', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setOpenModal(false)}
                            className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold text-slate-700 dark:border-zinc-700 dark:text-zinc-200"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                        >
                            Konfirmasi Booking
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
