import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface TeamLeave {
    id: number;
    start_date: string;
    end_date: string;
    total_days: number;
    reason: string;
    status: string;
    employee?: { employee_code: string; full_name: string; position?: { name: string } };
    leave_type?: { name: string };
}

interface TeamOvertime {
    id: number;
    overtime_date: string;
    start_time: string;
    end_time: string;
    duration_minutes: number;
    reason: string;
    status: string;
    employee?: { employee_code: string; full_name: string; position?: { name: string } };
}

export default function ManagerApprovals({
    leaveRequests,
    overtimeRequests,
}: {
    leaveRequests: Paginated<TeamLeave>;
    overtimeRequests: Paginated<TeamOvertime>;
}) {
    const [rejectReason, setRejectReason] = useState<Record<string, string>>({});

    const decide = (type: 'leaves' | 'overtimes', id: number, decision: 'approved' | 'rejected') => {
        const key = `${type}-${id}`;
        router.patch(
            `/manager/approvals/${type}/${id}`,
            {
                decision,
                rejection_reason: decision === 'rejected' ? (rejectReason[key] || 'Tidak disetujui atasan') : undefined,
            },
            { preserveScroll: true }
        );
    };

    const leaveColumns: DataTableColumn<TeamLeave>[] = [
        {
            key: 'employee',
            header: 'Karyawan',
            render: (r) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{r.employee?.full_name}</p>
                    <p className="num-tabular text-xs text-slate-500">{r.employee?.employee_code}</p>
                </div>
            ),
        },
        {
            key: 'type',
            header: 'Jenis & Periode',
            render: (r) => (
                <div className="text-xs">
                    <p className="font-medium">{r.leave_type?.name}</p>
                    <p className="num-tabular text-slate-500">
                        {formatDateId(r.start_date)} - {formatDateId(r.end_date)} ({r.total_days} hr)
                    </p>
                </div>
            ),
        },
        {
            key: 'reason',
            header: 'Alasan',
            render: (r) => <span className="text-xs text-slate-600 dark:text-zinc-400">{r.reason}</span>,
        },
        {
            key: 'status',
            header: 'Status',
            render: (r) => <StatusBadge status={r.status} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (r) => {
                const key = `leaves-${r.id}`;
                if (r.status !== 'pending') {
                    return <span className="text-xs text-slate-400">Selesai</span>;
                }
                return (
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => decide('leaves', r.id, 'approved')}
                            className="h-8 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                            Setujui
                        </button>
                        <input
                            type="text"
                            placeholder="Alasan tolak..."
                            value={rejectReason[key] ?? ''}
                            onChange={(e) => setRejectReason({ ...rejectReason, [key]: e.target.value })}
                            className="h-8 w-32 rounded-lg border border-slate-300 bg-white px-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <button
                            type="button"
                            onClick={() => decide('leaves', r.id, 'rejected')}
                            className="h-8 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                        >
                            Tolak
                        </button>
                    </div>
                );
            },
        },
    ];

    const overtimeColumns: DataTableColumn<TeamOvertime>[] = [
        {
            key: 'employee',
            header: 'Karyawan',
            render: (r) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{r.employee?.full_name}</p>
                    <p className="num-tabular text-xs text-slate-500">{r.employee?.employee_code}</p>
                </div>
            ),
        },
        {
            key: 'schedule',
            header: 'Jadwal Lembur',
            render: (r) => (
                <div className="num-tabular text-xs">
                    <p className="font-medium">{formatDateId(r.overtime_date)}</p>
                    <p className="text-slate-500">
                        {r.start_time.slice(0, 5)} - {r.end_time.slice(0, 5)} ({r.duration_minutes} mnt)
                    </p>
                </div>
            ),
        },
        {
            key: 'reason',
            header: 'Alasan',
            render: (r) => <span className="text-xs text-slate-600 dark:text-zinc-400">{r.reason}</span>,
        },
        {
            key: 'status',
            header: 'Status',
            render: (r) => <StatusBadge status={r.status} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (r) => {
                const key = `overtimes-${r.id}`;
                if (r.status !== 'pending') {
                    return <span className="text-xs text-slate-400">Selesai</span>;
                }
                return (
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => decide('overtimes', r.id, 'approved')}
                            className="h-8 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                            Setujui
                        </button>
                        <input
                            type="text"
                            placeholder="Alasan tolak..."
                            value={rejectReason[key] ?? ''}
                            onChange={(e) => setRejectReason({ ...rejectReason, [key]: e.target.value })}
                            className="h-8 w-32 rounded-lg border border-slate-300 bg-white px-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <button
                            type="button"
                            onClick={() => decide('overtimes', r.id, 'rejected')}
                            className="h-8 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                        >
                            Tolak
                        </button>
                    </div>
                );
            },
        },
    ];

    return (
        <AppLayout title="Persetujuan Tim" breadcrumb="Manager / Persetujuan">
            <Head title="Persetujuan Tim" />

            <div className="space-y-6">
                <DataTable
                    columns={leaveColumns}
                    data={leaveRequests.data}
                    keyExtractor={(r) => r.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Pengajuan Cuti &amp; Izin Divisi</h2>}
                    footer={<Pagination links={leaveRequests.links} total={leaveRequests.total} />}
                />

                <DataTable
                    columns={overtimeColumns}
                    data={overtimeRequests.data}
                    keyExtractor={(r) => r.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Pengajuan Lembur Divisi</h2>}
                    footer={<Pagination links={overtimeRequests.links} total={overtimeRequests.total} />}
                />
            </div>
        </AppLayout>
    );
}
