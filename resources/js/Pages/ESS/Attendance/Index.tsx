import { Head, useForm } from '@inertiajs/react';
import { Crosshair, MapPin } from 'lucide-react';
import { useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatTimeShort } from '@/lib/format';
import type { Attendance, OfficeLocation, Paginated, WorkSchedule } from '@/types/hris';

interface EssAttendanceProps {
    todayAttendance: Attendance | null;
    history: Paginated<Attendance>;
    officeLocation: OfficeLocation | null;
    workSchedule: WorkSchedule | null;
}

export default function EssAttendanceIndex({
    todayAttendance,
    history,
    officeLocation,
    workSchedule,
}: EssAttendanceProps) {
    const [gpsNotice, setGpsNotice] = useState<string | null>(null);
    const { data, setData, post, processing, errors } = useForm({
        latitude: officeLocation ? String(officeLocation.latitude) : '',
        longitude: officeLocation ? String(officeLocation.longitude) : '',
        notes: '',
    });

    const detectGps = () => {
        if (!navigator.geolocation) {
            setGpsNotice('Browser Anda tidak mendukung Geolocation.');
            return;
        }
        setGpsNotice('Mengambil koordinat GPS perangkat...');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setData((prev) => ({
                    ...prev,
                    latitude: pos.coords.latitude.toFixed(7),
                    longitude: pos.coords.longitude.toFixed(7),
                }));
                setGpsNotice(`Koordinat terdeteksi (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}).`);
            },
            () => {
                setGpsNotice('Gagal membaca GPS perangkat. Pastikan izin lokasi browser aktif.');
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const columns: DataTableColumn<Attendance>[] = [
        {
            key: 'date',
            header: 'Tanggal',
            render: (row) => <span className="num-tabular font-medium">{formatDateId(row.attendance_date)}</span>,
        },
        {
            key: 'in',
            header: 'Masuk',
            render: (row) => <span className="num-tabular">{formatTimeShort(row.clock_in_at)}</span>,
        },
        {
            key: 'out',
            header: 'Keluar',
            render: (row) => <span className="num-tabular">{formatTimeShort(row.clock_out_at)}</span>,
        },
        {
            key: 'distance',
            header: 'Jarak',
            render: (row) => (
                <span className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                    {row.clock_in_distance_meters ? `${row.clock_in_distance_meters} m` : '-'}
                </span>
            ),
        },
        {
            key: 'late',
            header: 'Terlambat',
            render: (row) => (
                <span className="num-tabular text-xs text-slate-600 dark:text-zinc-300">
                    {row.late_minutes > 0 ? `${row.late_minutes} menit` : '-'}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => <StatusBadge status={row.status} />,
        },
    ];

    return (
        <AppLayout title="Absensi GPS" breadcrumb="Layanan Mandiri / Presensi">
            <Head title="Absensi GPS" />

            <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-12">
                    <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-8">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                                    Status Presensi Hari Ini
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                                    Jadwal:{' '}
                                    {workSchedule ? (
                                        <span className="num-tabular">
                                            {workSchedule.name} ({workSchedule.clock_in_time.slice(0, 5)} - {workSchedule.clock_out_time.slice(0, 5)})
                                        </span>
                                    ) : (
                                        'Jam Kerja Reguler'
                                    )}
                                </p>
                            </div>
                            {todayAttendance ? (
                                <StatusBadge status={todayAttendance.status} />
                            ) : (
                                <span className="rounded-full border border-amber-200 bg-amber-50/80 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                                    Belum Clock-In
                                </span>
                            )}
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Latitude GPS
                                </label>
                                <input
                                    type="text"
                                    value={data.latitude}
                                    onChange={(e) => setData('latitude', e.target.value)}
                                    className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                {errors.latitude && <p className="mt-1 text-xs text-rose-600">{errors.latitude}</p>}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Longitude GPS
                                </label>
                                <input
                                    type="text"
                                    value={data.longitude}
                                    onChange={(e) => setData('longitude', e.target.value)}
                                    className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Catatan Kehadiran (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Tambahkan keterangan apabila diperlukan..."
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                                />
                            </div>
                        </div>

                        {(errors as Record<string, string>).attendance && (
                            <p className="mt-2 text-xs text-rose-600">{(errors as Record<string, string>).attendance}</p>
                        )}
                        {(errors as Record<string, string>).ip && (
                            <p className="mt-2 text-xs text-rose-600">{(errors as Record<string, string>).ip}</p>
                        )}
                        {gpsNotice && <p className="mt-2 text-xs text-teal-700 dark:text-teal-400">{gpsNotice}</p>}

                        <div className="mt-5 flex flex-wrap gap-2.5">
                            <button
                                type="button"
                                onClick={detectGps}
                                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                <Crosshair className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                                Deteksi GPS
                            </button>
                            <button
                                type="button"
                                disabled={processing || Boolean(todayAttendance?.clock_in_at)}
                                onClick={() => post('/ess/attendance/clock-in')}
                                className="h-10 rounded-lg bg-teal-700 px-5 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
                            >
                                Clock-In Sekarang
                            </button>
                            <button
                                type="button"
                                disabled={processing || !todayAttendance?.clock_in_at || Boolean(todayAttendance?.clock_out_at)}
                                onClick={() => post('/ess/attendance/clock-out')}
                                className="h-10 rounded-lg border border-slate-300 bg-slate-900 px-5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                            >
                                Clock-Out
                            </button>
                        </div>
                    </section>

                    <aside className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-4">
                        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-zinc-50">
                            <MapPin className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                            Titik Lokasi Kantor
                        </h3>
                        {officeLocation ? (
                            <div className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-zinc-400">
                                <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{officeLocation.name}</p>
                                <p className="leading-relaxed">{officeLocation.address}</p>
                                <div className="border-t border-slate-100 pt-3 dark:border-zinc-800">
                                    <p>
                                        Radius Maksimal:{' '}
                                        <strong className="num-tabular text-slate-900 dark:text-zinc-100">
                                            {officeLocation.radius_meters} m
                                        </strong>
                                    </p>
                                    <p className="num-tabular mt-1">
                                        {officeLocation.latitude}, {officeLocation.longitude}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <p className="mt-3 text-xs text-slate-500">Lokasi kantor belum ditetapkan.</p>
                        )}
                    </aside>
                </div>

                <DataTable
                    columns={columns}
                    data={history.data}
                    keyExtractor={(row) => row.id}
                    toolbar={<h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Riwayat Kehadiran</h3>}
                    footer={<Pagination links={history.links} total={history.total} />}
                />
            </div>
        </AppLayout>
    );
}
