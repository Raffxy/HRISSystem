import { Head, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatRupiah } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface CashAdvanceItem {
    id: number;
    loan_number: string;
    amount: string | number;
    installment_months: number;
    monthly_installment: string | number;
    remaining_balance: string | number;
    reason: string;
    start_deduction_period?: string | null;
    status: string;
}

export default function EssCashAdvancesIndex({ cashAdvances }: { cashAdvances: Paginated<CashAdvanceItem> }) {
    const [openModal, setOpenModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        amount: '',
        installment_months: '3',
        start_deduction_period: '',
        reason: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/ess/cash-advances', {
            onSuccess: () => {
                reset('amount', 'reason');
                setOpenModal(false);
            },
        });
    };

    const columns: DataTableColumn<CashAdvanceItem>[] = [
        {
            key: 'loan',
            header: 'Kode Pinjaman',
            render: (item) => <span className="num-tabular font-semibold">{item.loan_number}</span>,
        },
        {
            key: 'reason',
            header: 'Keperluan',
            render: (item) => <span className="text-xs text-slate-600 dark:text-zinc-300">{item.reason}</span>,
        },
        {
            key: 'amount',
            header: 'Total',
            render: (item) => <span className="num-tabular font-semibold">{formatRupiah(item.amount)}</span>,
        },
        {
            key: 'installment',
            header: 'Cicilan / Bln',
            render: (item) => (
                <span className="num-tabular text-xs">
                    {formatRupiah(item.monthly_installment)} ({item.installment_months}x)
                </span>
            ),
        },
        {
            key: 'remaining',
            header: 'Sisa Saldo',
            render: (item) => (
                <span className="num-tabular font-semibold text-teal-700 dark:text-teal-400">
                    {formatRupiah(item.remaining_balance)}
                </span>
            ),
        },
        {
            key: 'period',
            header: 'Mulai Potong',
            render: (item) => <span className="num-tabular text-xs">{item.start_deduction_period ?? '-'}</span>,
        },
        {
            key: 'status',
            header: 'Status',
            render: (item) => <StatusBadge status={item.status} />,
        },
    ];

    return (
        <AppLayout title="Pengajuan Kasbon" breadcrumb="Layanan Mandiri / Kasbon">
            <Head title="Kasbon" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Cicilan kasbon yang disetujui akan dipotong otomatis pada slip gaji bulanan.
                    </p>
                    <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <Plus className="h-4 w-4" />
                        Ajukan Kasbon
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={cashAdvances.data}
                    keyExtractor={(item) => item.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Riwayat Kasbon</h2>}
                    footer={<Pagination links={cashAdvances.links} total={cashAdvances.total} />}
                />
            </div>

            <Modal open={openModal} onClose={() => setOpenModal(false)} title="Ajukan Kasbon Karyawan">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Nominal (Rp)</label>
                            <input
                                type="number"
                                min={100000}
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                            {errors.amount && <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Tenor (Bulan)</label>
                            <input
                                type="number"
                                min={1}
                                max={24}
                                value={data.installment_months}
                                onChange={(e) => setData('installment_months', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Mulai Potong (YYYY-MM)</label>
                        <input
                            type="text"
                            placeholder="2026-12"
                            value={data.start_deduction_period}
                            onChange={(e) => setData('start_deduction_period', e.target.value)}
                            className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Keperluan</label>
                        <textarea
                            rows={3}
                            value={data.reason}
                            onChange={(e) => setData('reason', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            required
                        />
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
                            Ajukan Kasbon
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
