import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatTimeShort } from '@/lib/format';
import type { Attendance, SharedProps } from '@/types/hris';

interface DashboardProps {
    summary: {
        remaining_leave: number;
        announcements_count: number;
        department_pending_leaves?: number;
        department_pending_overtimes?: number;
        active_employees?: number;
        open_jobs?: number;
        total_applicants?: number;
    };
    todayAttendance: Attendance | null;
    recentAnnouncements: Array<{
        id: number;
        title: string;
        category: string;
        is_pinned: boolean;
        published_at?: string | null;
    }>;
}

export default function DashboardIndex({ summary, todayAttendance, recentAnnouncements }: DashboardProps) {
    const { auth } = usePage<SharedProps>().props;
    const roles = auth.user?.roles ?? [];

    const attendanceValue = todayAttendance
        ? `${formatTimeShort(todayAttendance.clock_in_at)} - ${formatTimeShort(todayAttendance.clock_out_at)}`
        : 'Belum Absen';

    return (
        <AppLayout title="Beranda" breadcrumb="Ringkasan Akun">
            <Head title="Beranda" />

            <div className="space-y-6">
                {/* Ringkasan StatCard Maksimal 4 Kartu */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Presensi Hari Ini"
                        value={attendanceValue}
                        accent={todayAttendance ? 'teal' : 'amber'}
                        footer={todayAttendance ? <StatusBadge status={todayAttendance.status} /> : <span className="text-xs text-slate-500">Segera lakukan clock-in</span>}
                    />
                    <StatCard
                        label="Sisa Kuota Cuti"
                        value={`${summary.remaining_leave} Hari`}
                        description="Kuota cuti tahunan tersedia"
                    />
                    {summary.department_pending_leaves !== undefined ? (
                        <StatCard
                            label="Persetujuan Tim"
                            value={summary.department_pending_leaves + (summary.department_pending_overtimes ?? 0)}
                            description="Cuti, izin & lembur menunggu"
                            accent="amber"
                            footer={
                                <Link href="/manager/approvals" className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400">
                                    Tinjau pengajuan &rarr;
                                </Link>
                            }
                        />
                    ) : (
                        <StatCard
                            label="Pengumuman Aktif"
                            value={summary.announcements_count}
                            description="Informasi internal perusahaan"
                        />
                    )}

                    {summary.active_employees !== undefined && (
                        <StatCard
                            label="Karyawan Aktif"
                            value={summary.active_employees}
                            description={`${summary.open_jobs ?? 0} lowongan · ${summary.total_applicants ?? 0} pelamar`}
                            accent="teal"
                        />
                    )}
                </div>

                {/* Grid 2 Kolom: Aksi Cepat & Pengumuman */}
                <div className="grid gap-6 lg:grid-cols-12">
                    <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
                            Aksi Cepat
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                            Masuk sebagai {auth.user?.name} ({roles.join(', ')})
                        </p>

                        <div className="mt-4 space-y-2">
                            <Link
                                href="/ess/attendance"
                                className="flex items-center justify-between rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800"
                            >
                                <span>Absen Hari Ini (Clock-In / Out)</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href="/ess/leaves"
                                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                <span>Ajukan Cuti / Izin</span>
                                <ArrowRight className="h-4 w-4 text-slate-400" />
                            </Link>
                            <Link
                                href="/ess/payslips"
                                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                <span>Lihat Slip Gaji Saya</span>
                                <ArrowRight className="h-4 w-4 text-slate-400" />
                            </Link>
                            <Link
                                href="/ess/room-bookings"
                                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                <span>Booking Ruang Rapat</span>
                                <ArrowRight className="h-4 w-4 text-slate-400" />
                            </Link>
                        </div>
                    </section>

                    <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-7">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
                                Papan Pengumuman Internal
                            </h2>
                            <Link
                                href="/ess/announcements"
                                className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                            >
                                Lihat Semua
                            </Link>
                        </div>

                        {recentAnnouncements.length === 0 ? (
                            <p className="py-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                                Belum ada pengumuman aktif.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                                {recentAnnouncements.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-900 dark:text-zinc-100">
                                                {item.is_pinned ? '[Disematkan] ' : ''}
                                                {item.title}
                                            </p>
                                            <p className="num-tabular mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                                                {formatDateId(item.published_at)}
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium uppercase text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                            {item.category}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
