import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatRupiah } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface HrReimbursement {
    id: number;
    claim_number: string;
    category: string;
    title: string;
    claim_date: string;
    amount: string | number;
    status: string;
    employee?: { full_name: string; department?: { name: string } };
}

export default function HrReimbursements({ reimbursements }: { reimbursements: Paginated<HrReimbursement> }) {
    const [reasons, setReasons] = useState<Record<number, string>>({});

    const verify = (id: number, decision: 'approved' | 'rejected') => {
        router.patch(
            `/hr/reimbursements/${id}/verify`,
            { decision, rejection_reason: decision === 'rejected' ? (reasons[id] || 'Bukti tidak sesuai') : undefined },
            { preserveScroll: true }
        );
    };

    const columns: DataTableColumn<HrReimbursement>[] = [
        {
            key: 'code',
            header: 'Kode Klaim',
            render: (item) => <span className="num-tabular font-semibold">{item.claim_number}</span>,
        },
        {
            key: 'employee',
            header: 'Karyawan',
            render: (item) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{item.employee?.full_name}</p>
                    <p className="text-xs text-slate-500">{item.employee?.department?.name}</p>
                </div>
            ),
        },
        {
            key: 'title',
            header: 'Klaim',
            render: (item) => (
                <div className="text-xs">
                    <p className="font-medium">{item.title}</p>
                    <p className="num-tabular text-slate-500">{formatDateId(item.claim_date)}</p>
                </div>
            ),
        },
        {
            key: 'amount',
            header: 'Nominal',
            render: (item) => <span className="num-tabular font-semibold text-teal-700 dark:text-teal-400">{formatRupiah(item.amount)}</span>,
        },
        {
            key: 'receipt',
            header: 'Bukti',
            render: (item) => (
                <a href={`/files/private/receipt/${item.id}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400">
                    Lihat Struk
                </a>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (item) => <StatusBadge status={item.status} />,
        },
        {
            key: 'action',
            header: 'Verifikasi',
            render: (item) =>
                item.status === 'pending' ? (
                    <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => verify(item.id, 'approved')} className="h-8 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white">
                            Setujui
                        </button>
                        <input
                            type="text"
                            placeholder="Alasan..."
                            value={reasons[item.id] ?? ''}
                            onChange={(e) => setReasons({ ...reasons, [item.id]: e.target.value })}
                            className="h-8 w-28 rounded-lg border border-slate-300 bg-white px-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <button type="button" onClick={() => verify(item.id, 'rejected')} className="h-8 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-700 dark:border-rose-800 dark:text-rose-300">
                            Tolak
                        </button>
                    </div>
                ) : (
                    <span className="text-xs text-slate-400">Terverifikasi</span>
                ),
        },
    ];

    return (
        <AppLayout title="Verifikasi Reimbursement" breadcrumb="HR & Finance / Reimbursement">
            <Head title="Verifikasi Reimbursement" />

            <DataTable
                columns={columns}
                data={reimbursements.data}
                keyExtractor={(item) => item.id}
                toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Daftar Klaim Karyawan</h2>}
                footer={<Pagination links={reimbursements.links} total={reimbursements.total} />}
            />
        </AppLayout>
    );
}
