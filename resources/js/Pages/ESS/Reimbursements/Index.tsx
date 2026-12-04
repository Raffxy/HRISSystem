import { Head, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatRupiah } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface ReimbursementItem {
    id: number;
    claim_number: string;
    category: string;
    title: string;
    claim_date: string;
    amount: string | number;
    status: string;
    rejection_reason?: string | null;
}

export default function EssReimbursementsIndex({ reimbursements }: { reimbursements: Paginated<ReimbursementItem> }) {
    const [openModal, setOpenModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<{
        category: string;
        title: string;
        description: string;
        claim_date: string;
        amount: string;
        receipt: File | null;
    }>({
        category: 'transport',
        title: '',
        description: '',
        claim_date: '',
        amount: '',
        receipt: null,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/ess/reimbursements', {
            forceFormData: true,
            onSuccess: () => {
                reset('title', 'description', 'claim_date', 'amount', 'receipt');
                setOpenModal(false);
            },
        });
    };

    const columns: DataTableColumn<ReimbursementItem>[] = [
        {
            key: 'code',
            header: 'Kode Klaim',
            render: (item) => <span className="num-tabular font-semibold">{item.claim_number}</span>,
        },
        {
            key: 'title',
            header: 'Keterangan',
            render: (item) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{item.title}</p>
                    {item.rejection_reason && <p className="text-xs text-rose-600">Ditolak: {item.rejection_reason}</p>}
                </div>
            ),
        },
        {
            key: 'date',
            header: 'Tanggal',
            render: (item) => <span className="num-tabular text-xs">{formatDateId(item.claim_date)}</span>,
        },
        {
            key: 'amount',
            header: 'Nominal',
            render: (item) => <span className="num-tabular font-semibold">{formatRupiah(item.amount)}</span>,
        },
        {
            key: 'status',
            header: 'Status',
            render: (item) => <StatusBadge status={item.status} />,
        },
        {
            key: 'receipt',
            header: 'Bukti',
            render: (item) => (
                <a
                    href={`/files/private/receipt/${item.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                >
                    Lihat Struk
                </a>
            ),
        },
    ];

    return (
        <AppLayout title="Klaim Reimbursement" breadcrumb="Layanan Mandiri / Reimbursement">
            <Head title="Reimbursement" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Ajukan penggantian biaya operasional dengan melampirkan struk resmi.
                    </p>
                    <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <Plus className="h-4 w-4" />
                        Ajukan Klaim
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={reimbursements.data}
                    keyExtractor={(item) => item.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Riwayat Klaim Saya</h2>}
                    footer={<Pagination links={reimbursements.links} total={reimbursements.total} />}
                />
            </div>

            <Modal open={openModal} onClose={() => setOpenModal(false)} title="Ajukan Klaim Reimbursement">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Kategori</label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            >
                                <option value="transport">Transportasi</option>
                                <option value="medical">Kesehatan / Medis</option>
                                <option value="meal">Konsumsi Dinas</option>
                                <option value="accommodation">Akomodasi</option>
                                <option value="office_supplies">Perlengkapan Kerja</option>
                                <option value="other">Lainnya</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Tanggal Transaksi</label>
                            <input
                                type="date"
                                value={data.claim_date}
                                onChange={(e) => setData('claim_date', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Judul Klaim</label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            required
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Nominal (Rp)</label>
                        <input
                            type="number"
                            min={1000}
                            value={data.amount}
                            onChange={(e) => setData('amount', e.target.value)}
                            className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            required
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Catatan</label>
                        <input
                            type="text"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Bukti Struk (PDF/JPG/PNG) *</label>
                        <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setData('receipt', e.target.files?.[0] ?? null)}
                            className="w-full text-xs text-slate-600 dark:text-zinc-400"
                            required
                        />
                        {errors.receipt && <p className="mt-1 text-xs text-rose-600">{errors.receipt}</p>}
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
                            Kirim Klaim
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
