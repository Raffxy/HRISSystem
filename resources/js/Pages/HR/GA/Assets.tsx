import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDateId } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface AssetItem {
    id: number;
    asset_code: string;
    name: string;
    category: string;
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
    asset?: { asset_code: string; name: string };
    employee?: { employee_code: string; full_name: string };
}

interface Props {
    assets: AssetItem[];
    loans: Paginated<AssetLoanItem>;
}

const inputCls =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

export default function Assets({ assets, loans }: Props) {
    const [tab, setTab] = useState<'loans' | 'assets'>('loans');
    const [showCreate, setShowCreate] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        asset_code: '',
        name: '',
        category: 'Elektronik',
        brand_model: '',
        serial_number: '',
        condition: 'good',
    });

    const handleCreate = (e: FormEvent) => {
        e.preventDefault();
        post('/hr/assets', {
            onSuccess: () => {
                reset();
                setShowCreate(false);
            },
        });
    };

    const handleDecide = (loan: AssetLoanItem, decision: 'borrowed' | 'rejected') => {
        router.patch(`/hr/assets/loans/${loan.id}/decide`, { decision });
    };

    const handleReturn = (loan: AssetLoanItem) => {
        router.patch(`/hr/assets/loans/${loan.id}/return`, {
            condition_on_return: 'good',
        });
    };

    const loanColumns: DataTableColumn<AssetLoanItem>[] = [
        {
            key: 'loan_number',
            header: 'Nomor Pinjam',
            render: (row) => (
                <div>
                    <div className="num-tabular font-medium text-slate-900 dark:text-zinc-100">
                        {row.loan_number}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-zinc-400">
                        {row.purpose}
                    </div>
                </div>
            ),
        },
        {
            key: 'asset',
            header: 'Aset',
            render: (row) => (
                <div>
                    <div className="font-medium text-slate-900 dark:text-zinc-100">
                        {row.asset?.name ?? '-'}
                    </div>
                    <div className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                        {row.asset?.asset_code ?? '-'}
                    </div>
                </div>
            ),
        },
        {
            key: 'employee',
            header: 'Peminjam',
            render: (row) => (
                <div>
                    <div className="font-medium text-slate-900 dark:text-zinc-100">
                        {row.employee?.full_name ?? '-'}
                    </div>
                    <div className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                        {row.employee?.employee_code ?? '-'}
                    </div>
                </div>
            ),
        },
        {
            key: 'dates',
            header: 'Periode Pinjam',
            render: (row) => (
                <div className="num-tabular text-xs text-slate-600 dark:text-zinc-300">
                    <div>{formatDateId(row.loan_date)}</div>
                    <div className="text-slate-400 dark:text-zinc-500">
                        s/d {formatDateId(row.expected_return_date)}
                    </div>
                </div>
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
            render: (row) => {
                if (row.status === 'requested') {
                    return (
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => handleDecide(row, 'borrowed')}
                                className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-teal-800"
                            >
                                Setujui
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDecide(row, 'rejected')}
                                className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                            >
                                Tolak
                            </button>
                        </div>
                    );
                }
                if (row.status === 'borrowed') {
                    return (
                        <button
                            type="button"
                            onClick={() => handleReturn(row)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                            Tandai Kembali
                        </button>
                    );
                }
                return <span className="text-xs text-slate-400 dark:text-zinc-500">Selesai</span>;
            },
        },
    ];

    const assetColumns: DataTableColumn<AssetItem>[] = [
        {
            key: 'code',
            header: 'Kode Aset',
            render: (row) => (
                <span className="num-tabular font-medium text-slate-900 dark:text-zinc-100">
                    {row.asset_code}
                </span>
            ),
        },
        {
            key: 'name',
            header: 'Nama Aset',
            render: (row) => (
                <span className="font-medium text-slate-900 dark:text-zinc-100">{row.name}</span>
            ),
        },
        {
            key: 'category',
            header: 'Kategori',
            render: (row) => (
                <span className="text-slate-600 dark:text-zinc-300">{row.category}</span>
            ),
        },
        {
            key: 'condition',
            header: 'Kondisi',
            render: (row) => <StatusBadge status={row.condition} />,
        },
        {
            key: 'status',
            header: 'Ketersediaan',
            render: (row) => <StatusBadge status={row.status} />,
        },
    ];

    return (
        <AppLayout title="Manajemen Aset Kantor" breadcrumb="General Affairs / Aset">
            <Head title="Manajemen Aset Kantor" />

            <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
                        <button
                            type="button"
                            onClick={() => setTab('loans')}
                            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                                tab === 'loans'
                                    ? 'bg-teal-700 text-white'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                            }`}
                        >
                            Permohonan Peminjaman ({loans.total ?? loans.data.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('assets')}
                            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                                tab === 'assets'
                                    ? 'bg-teal-700 text-white'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                            }`}
                        >
                            Inventaris Aset ({assets.length})
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowCreate(true)}
                        className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                    >
                        + Tambah Aset
                    </button>
                </div>

                {tab === 'loans' ? (
                    <DataTable
                        columns={loanColumns}
                        data={loans.data}
                        keyExtractor={(row) => row.id}
                        emptyMessage="Belum ada permohonan peminjaman aset."
                        footer={<Pagination links={loans.links} total={loans.total} />}
                    />
                ) : (
                    <DataTable
                        columns={assetColumns}
                        data={assets}
                        keyExtractor={(row) => row.id}
                        emptyMessage="Belum ada data inventaris aset."
                    />
                )}
            </div>

            <Modal
                open={showCreate}
                onClose={() => setShowCreate(false)}
                title="Tambah Aset Baru"
                subtitle="Catat inventaris kantor agar tersedia untuk dipinjam karyawan."
                maxWidth="lg"
                footer={
                    <>
                        <button
                            type="button"
                            onClick={() => setShowCreate(false)}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            form="create-asset-form"
                            disabled={processing}
                            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-50"
                        >
                            Simpan Aset
                        </button>
                    </>
                }
            >
                <form id="create-asset-form" onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Kode Aset
                        </label>
                        <input
                            type="text"
                            required
                            value={data.asset_code}
                            onChange={(e) => setData('asset_code', e.target.value)}
                            placeholder="AST-LPT-001"
                            className={`${inputCls} num-tabular`}
                        />
                        {errors.asset_code && (
                            <p className="mt-1 text-xs text-rose-600">{errors.asset_code}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Kategori
                        </label>
                        <input
                            type="text"
                            required
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                            placeholder="Elektronik / Kendaraan / Kamera"
                            className={inputCls}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Nama Aset
                        </label>
                        <input
                            type="text"
                            required
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="MacBook Pro 14 M3"
                            className={inputCls}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Merek &amp; Model
                        </label>
                        <input
                            type="text"
                            value={data.brand_model}
                            onChange={(e) => setData('brand_model', e.target.value)}
                            placeholder="Apple A2918"
                            className={inputCls}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Nomor Seri
                        </label>
                        <input
                            type="text"
                            value={data.serial_number}
                            onChange={(e) => setData('serial_number', e.target.value)}
                            placeholder="SN-123456"
                            className={`${inputCls} num-tabular`}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Kondisi Awal
                        </label>
                        <select
                            value={data.condition}
                            onChange={(e) => setData('condition', e.target.value)}
                            className={inputCls}
                        >
                            <option value="good">Baik</option>
                            <option value="minor_damage">Rusak Ringan</option>
                            <option value="maintenance">Dalam Perawatan</option>
                        </select>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
