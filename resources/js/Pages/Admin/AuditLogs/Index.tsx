import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { formatDateTimeId } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface AuditItem {
    id: number;
    actor_type: string;
    actor_identifier?: string | null;
    action: string;
    auditable_type?: string | null;
    auditable_id?: number | null;
    ip_address?: string | null;
    created_at: string;
}

export default function AdminAuditLogsIndex({
    logs,
    filters,
}: {
    logs: Paginated<AuditItem>;
    filters: { action?: string };
}) {
    const [action, setAction] = useState(filters.action ?? '');

    const columns: DataTableColumn<AuditItem>[] = [
        {
            key: 'created_at',
            header: 'Waktu',
            render: (log) => (
                <span className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                    {formatDateTimeId(log.created_at)}
                </span>
            ),
        },
        {
            key: 'actor',
            header: 'Aktor',
            render: (log) => (
                <span className="font-medium text-slate-900 dark:text-zinc-100">
                    {log.actor_identifier ?? log.actor_type}
                </span>
            ),
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (log) => (
                <span className="num-tabular rounded-md border border-teal-200 bg-teal-50/70 px-2 py-0.5 text-xs font-medium text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-300">
                    {log.action}
                </span>
            ),
        },
        {
            key: 'entity',
            header: 'Entitas',
            render: (log) => (
                <span className="num-tabular text-xs text-slate-600 dark:text-zinc-300">
                    {log.auditable_type
                        ? `${log.auditable_type.split('\\').pop()} #${log.auditable_id}`
                        : '-'}
                </span>
            ),
        },
        {
            key: 'ip',
            header: 'Alamat IP',
            render: (log) => (
                <span className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                    {log.ip_address ?? '-'}
                </span>
            ),
        },
    ];

    return (
        <AppLayout title="Audit Log Sistem" breadcrumb="Super Admin / Audit Log">
            <Head title="Audit Log" />

            <div className="space-y-6">
                <DataTable
                    columns={columns}
                    data={logs.data}
                    keyExtractor={(row) => row.id}
                    emptyMessage="Tidak ada catatan aktivitas sesuai filter."
                    toolbar={
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="text"
                                placeholder="Filter berdasarkan aksi (mis. payroll, pkwt, login)..."
                                value={action}
                                onChange={(e) => setAction(e.target.value)}
                                className="h-9 w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    router.get('/admin/audit-logs', { action: action || undefined })
                                }
                                className="h-9 rounded-lg bg-teal-700 px-4 text-xs font-medium text-white transition hover:bg-teal-800"
                            >
                                Cari Log
                            </button>
                        </div>
                    }
                    footer={<Pagination links={logs.links} total={logs.total} />}
                />
            </div>
        </AppLayout>
    );
}
