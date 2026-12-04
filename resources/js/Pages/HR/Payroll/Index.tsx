import { Head, Link, useForm } from '@inertiajs/react';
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

interface PayrollRunItem {
    id: number;
    period_code: string;
    period_label: string;
    attendance_start_date: string;
    attendance_end_date: string;
    status: string;
    total_employees: number;
    total_gross: string | number;
    total_net: string | number;
}

export default function HrPayrollIndex({ payrollRuns }: { payrollRuns: Paginated<PayrollRunItem> }) {
    const [openModal, setOpenModal] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        period_code: new Date().toISOString().slice(0, 7),
        period_label: 'Periode Gaji Bulanan',
        attendance_start_date: '',
        attendance_end_date: '',
        payment_date: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/hr/payroll', { onSuccess: () => setOpenModal(false) });
    };

    const columns: DataTableColumn<PayrollRunItem>[] = [
        {
            key: 'period',
            header: 'Periode',
            render: (run) => (
                <div>
                    <p className="font-semibold text-slate-900 dark:text-zinc-100">{run.period_label}</p>
                    <p className="num-tabular text-xs text-slate-500">{run.period_code}</p>
                </div>
            ),
        },
        {
            key: 'cutoff',
            header: 'Cut-Off Absensi',
            render: (run) => (
                <span className="num-tabular text-xs">
                    {formatDateId(run.attendance_start_date)} - {formatDateId(run.attendance_end_date)}
                </span>
            ),
        },
        {
            key: 'employees',
            header: 'Karyawan',
            render: (run) => <span className="num-tabular text-xs">{run.total_employees} orang</span>,
        },
        {
            key: 'net',
            header: 'Total Take Home Pay',
            render: (run) => (
                <span className="num-tabular font-bold text-teal-700 dark:text-teal-400">
                    {formatRupiah(run.total_net)}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (run) => <StatusBadge status={run.status} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (run) => (
                <Link
                    href={`/hr/payroll/${run.id}`}
                    className="inline-flex h-8 items-center rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white transition hover:bg-teal-800"
                >
                    Kelola
                </Link>
            ),
        },
    ];

    return (
        <AppLayout title="Penggajian Bulanan" breadcrumb="HR & Finance / Payroll">
            <Head title="Payroll" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Proses perhitungan gaji, BPJS, PPh 21, lembur, dan penerbitan massal slip gaji PDF.
                    </p>
                    <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <Plus className="h-4 w-4" />
                        Buat Periode Payroll
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={payrollRuns.data}
                    keyExtractor={(run) => run.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Riwayat Periode Payroll</h2>}
                    footer={<Pagination links={payrollRuns.links} total={payrollRuns.total} />}
                />
            </div>

            <Modal open={openModal} onClose={() => setOpenModal(false)} title="Buat Periode Payroll Baru">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium">Kode Periode (YYYY-MM)</label>
                            <input
                                type="text"
                                value={data.period_code}
                                onChange={(e) => setData('period_code', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                            {errors.period_code && <p className="mt-1 text-xs text-rose-600">{errors.period_code}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Label Periode</label>
                            <input
                                type="text"
                                value={data.period_label}
                                onChange={(e) => setData('period_label', e.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Cut-Off Mulai</label>
                            <input
                                type="date"
                                value={data.attendance_start_date}
                                onChange={(e) => setData('attendance_start_date', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Cut-Off Selesai</label>
                            <input
                                type="date"
                                value={data.attendance_end_date}
                                onChange={(e) => setData('attendance_end_date', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium">Tanggal Pembayaran</label>
                        <input
                            type="date"
                            value={data.payment_date}
                            onChange={(e) => setData('payment_date', e.target.value)}
                            className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setOpenModal(false)} className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold">
                            Batal
                        </button>
                        <button type="submit" disabled={processing} className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800">
                            Simpan Periode
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
