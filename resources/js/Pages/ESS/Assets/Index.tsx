import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId } from '@/lib/format';

interface AssetItem {
    id: number;
    asset_code: string;
    name: string;
    category: string;
    brand_model?: string | null;
    condition: string;
    status: string;
}

interface AssetLoanItem {
    id: number;
    loan_number: string;
    purpose: string;
    loan_date: string;
    expected_return_date: string;
    status: string;
    asset?: AssetItem;
}

export default function EssAssetsIndex({ assets, myLoans }: { assets: AssetItem[]; myLoans: AssetLoanItem[] }) {
    const [borrowAsset, setBorrowAsset] = useState<AssetItem | null>(null);
    const [purpose, setPurpose] = useState('');
    const [loanDate, setLoanDate] = useState('');
    const [returnDate, setReturnDate] = useState('');

    const handleBorrow = (e: FormEvent) => {
        e.preventDefault();
        if (!borrowAsset) {
            return;
        }
        router.post(
            `/ess/assets/${borrowAsset.id}/borrow`,
            { purpose, loan_date: loanDate, expected_return_date: returnDate },
            {
                onSuccess: () => {
                    setBorrowAsset(null);
                    setPurpose('');
                    setLoanDate('');
                    setReturnDate('');
                },
            }
        );
    };

    const assetColumns: DataTableColumn<AssetItem>[] = [
        {
            key: 'code',
            header: 'Kode Aset',
            render: (a) => <span className="num-tabular font-semibold">{a.asset_code}</span>,
        },
        {
            key: 'name',
            header: 'Nama Aset',
            render: (a) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{a.name}</p>
                    <p className="text-xs text-slate-500">{a.brand_model ?? a.category}</p>
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (a) => <StatusBadge status={a.status} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (a) =>
                a.status === 'available' ? (
                    <button
                        type="button"
                        onClick={() => setBorrowAsset(a)}
                        className="h-8 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        Ajukan Pinjam
                    </button>
                ) : (
                    <span className="text-xs text-slate-400">Tidak Tersedia</span>
                ),
        },
    ];

    const loanColumns: DataTableColumn<AssetLoanItem>[] = [
        {
            key: 'number',
            header: 'No. Pinjam',
            render: (l) => <span className="num-tabular font-semibold">{l.loan_number}</span>,
        },
        {
            key: 'asset',
            header: 'Aset',
            render: (l) => <span>{l.asset?.name}</span>,
        },
        {
            key: 'dates',
            header: 'Periode Pinjam',
            render: (l) => (
                <span className="num-tabular text-xs">
                    {formatDateId(l.loan_date)} - {formatDateId(l.expected_return_date)}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (l) => <StatusBadge status={l.status} />,
        },
    ];

    return (
        <AppLayout title="Peminjaman Aset Kantor" breadcrumb="Fasilitas / Aset">
            <Head title="Aset Kantor" />

            <div className="space-y-6">
                <DataTable
                    columns={assetColumns}
                    data={assets}
                    keyExtractor={(a) => a.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Daftar Inventaris Aset</h2>}
                />

                <DataTable
                    columns={loanColumns}
                    data={myLoans}
                    keyExtractor={(l) => l.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Riwayat Peminjaman Saya</h2>}
                />
            </div>

            <Modal
                open={borrowAsset !== null}
                onClose={() => setBorrowAsset(null)}
                title={`Ajukan Pinjam: ${borrowAsset?.name ?? ''}`}
                subtitle={borrowAsset?.asset_code}
            >
                <form onSubmit={handleBorrow} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Keperluan Peminjaman</label>
                        <input
                            type="text"
                            value={purpose}
                            onChange={(e) => setPurpose(e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            required
                        />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Tanggal Pinjam</label>
                            <input
                                type="date"
                                value={loanDate}
                                onChange={(e) => setLoanDate(e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Tanggal Pengembalian</label>
                            <input
                                type="date"
                                value={returnDate}
                                onChange={(e) => setReturnDate(e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setBorrowAsset(null)}
                            className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold text-slate-700 dark:border-zinc-700 dark:text-zinc-200"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                            Kirim Permintaan
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
