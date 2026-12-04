import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { formatRupiah } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface CashAdvanceItem {
    id: number;
    loan_number: string;
    amount: number;
    installment_months: number;
    monthly_installment: number;
    remaining_balance: number;
    reason: string;
    status: string;
    employee?: {
        full_name: string;
        department?: { name: string };
    };
}

interface Props {
    cashAdvances: Paginated<CashAdvanceItem>;
}

const inputCls =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

export default function CashAdvances({ cashAdvances }: Props) {
    const [rejectTarget, setRejectTarget] = useState<CashAdvanceItem | null>(null);
    const { data, setData, processing, reset } = useForm({
        rejection_reason: '',
    });

    const handleApprove = (item: CashAdvanceItem) => {
        router.patch(`/hr/cash-advances/${item.id}/verify`, {
            decision: 'disbursed',
        });
    };

    const handleRejectSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!rejectTarget) {
            return;
        }
        router.patch(
            `/hr/cash-advances/${rejectTarget.id}/verify`,
            {
                decision: 'rejected',
                rejection_reason: data.rejection_reason,
            },
            {
                onSuccess: () => {
                    setRejectTarget(null);
                    reset();
                },
            },
        );
    };

    const columns: DataTableColumn<CashAdvanceItem>[] = [
        {
            key: 'loan_number',
            header: 'Nomor Kasbon',
            render: (row) => (
                <div>
                    <div className="num-tabular font-medium text-slate-900 dark:text-zinc-100">
                        {row.loan_number}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-zinc-400">
                        {row.reason}
                    </div>
                </div>
            ),
        },
        {
            key: 'employee',
            header: 'Karyawan',
            render: (row) => (
                <div>
                    <div className="font-medium text-slate-900 dark:text-zinc-100">
                        {row.employee?.full_name ?? '-'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                        {row.employee?.department?.name ?? '-'}
                    </div>
                </div>
            ),
        },
        {
            key: 'amount',
            header: 'Pinjaman & Tenor',
            render: (row) => (
                <div>
                    <div className="num-tabular font-medium text-slate-900 dark:text-zinc-100">
                        {formatRupiah(row.amount)}
                    </div>
                    <div className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                        {row.installment_months} bln × {formatRupiah(row.monthly_installment)}
                    </div>
                </div>
            ),
        },
        {
            key: 'remaining',
            header: 'Sisa Saldo',
            render: (row) => (
                <span className="num-tabular text-sm font-medium text-slate-800 dark:text-zinc-200">
                    {formatRupiah(row.remaining_balance)}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => <StatusBadge status={row.status} />,
        },
        {
            key: 'actions',
            header: 'Aksi',
            className: 'text-right',
            render: (row) =>
                row.status === 'pending' ? (
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => handleApprove(row)}
                            className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-teal-800"
                        >
                            Cairkan
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setRejectTarget(row);
                                reset();
                            }}
                            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                            Tolak
                        </button>
                    </div>
                ) : (
                    <span className="text-xs text-slate-400 dark:text-zinc-500">Selesai</span>
                ),
        },
    ];

    return (
        <AppLayout title="Verifikasi Kasbon" breadcrumb="HR & Finance / Kasbon">
            <Head title="Verifikasi Kasbon" />

            <div className="space-y-6">
                <div className="flex flex-col gap-1">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                        Pengajuan Kasbon Karyawan
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">
                        Tinjau permohonan pinjaman karyawan dan kelola pencairan atau penolakan beserta alasannya.
                    </p>
                </div>

                <DataTable
                    columns={columns}
                    data={cashAdvances.data}
                    keyExtractor={(row) => row.id}
                    emptyMessage="Belum ada pengajuan kasbon karyawan."
                    footer={
                        <Pagination links={cashAdvances.links} total={cashAdvances.total} />
                    }
                />
            </div>

            <Modal
                open={rejectTarget !== null}
                onClose={() => setRejectTarget(null)}
                title="Tolak Pengajuan Kasbon"
                subtitle={
                    rejectTarget
                        ? `${rejectTarget.loan_number} — ${rejectTarget.employee?.full_name ?? ''}`
                        : undefined
                }
                maxWidth="md"
                footer={
                    <>
                        <button
                            type="button"
                            onClick={() => setRejectTarget(null)}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            form="reject-cash-advance-form"
                            disabled={processing}
                            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
                        >
                            Tolak Kasbon
                        </button>
                    </>
                }
            >
                <form id="reject-cash-advance-form" onSubmit={handleRejectSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Alasan Penolakan
                        </label>
                        <textarea
                            rows={3}
                            required
                            value={data.rejection_reason}
                            onChange={(e) => setData('rejection_reason', e.target.value)}
                            placeholder="Tuliskan alasan penolakan pengajuan kasbon..."
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
