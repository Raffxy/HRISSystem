import { Head, router, useForm } from '@inertiajs/react';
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

interface OvertimeItem {
    id: number;
    overtime_date: string;
    start_time: string;
    end_time: string;
    duration_minutes: number;
    reason: string;
    overtime_pay?: string | number | null;
    status: string;
    rejection_reason?: string | null;
}

export default function EssOvertimesIndex({ overtimes }: { overtimes: Paginated<OvertimeItem> }) {
    const [openModal, setOpenModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        overtime_date: '',
        start_time: '18:00',
        end_time: '20:00',
        reason: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/ess/overtimes', {
            onSuccess: () => {
                reset('overtime_date', 'reason');
                setOpenModal(false);
            },
        });
    };

    const columns: DataTableColumn<OvertimeItem>[] = [
        {
            key: 'date',
            header: 'Tanggal',
            render: (item) => <span className="num-tabular font-medium">{formatDateId(item.overtime_date)}</span>,
        },
        {
            key: 'time',
            header: 'Jam Lembur',
            render: (item) => (
                <span className="num-tabular text-xs">
                    {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
                </span>
            ),
        },
        {
            key: 'duration',
            header: 'Durasi',
            render: (item) => <span className="num-tabular text-xs">{item.duration_minutes} menit</span>,
        },
        {
            key: 'reason',
            header: 'Keterangan',
            render: (item) => <span className="text-xs text-slate-600 dark:text-zinc-400">{item.reason}</span>,
        },
        {
            key: 'pay',
            header: 'Estimasi Upah',
            render: (item) => (
                <span className="num-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {item.overtime_pay ? formatRupiah(item.overtime_pay) : '-'}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (item) => <StatusBadge status={item.status} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (item) =>
                item.status === 'pending' ? (
                    <button
                        type="button"
                        onClick={() => router.patch(`/ess/overtimes/${item.id}/cancel`)}
                        className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                    >
                        Batalkan
                    </button>
                ) : (
                    <span className="text-xs text-slate-400">-</span>
                ),
        },
    ];

    return (
        <AppLayout title="Pengajuan Lembur" breadcrumb="Layanan Mandiri / Lembur">
            <Head title="Pengajuan Lembur" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Ajukan jam kerja lembur untuk dihitung otomatis ke payroll setelah disetujui atasan.
                    </p>
                    <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <Plus className="h-4 w-4" />
                        Ajukan Lembur
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={overtimes.data}
                    keyExtractor={(item) => item.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Riwayat Lembur</h2>}
                    footer={<Pagination links={overtimes.links} total={overtimes.total} />}
                />
            </div>

            <Modal open={openModal} onClose={() => setOpenModal(false)} title="Ajukan Lembur Baru">
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Tanggal Lembur</label>
                        <input
                            type="date"
                            value={data.overtime_date}
                            onChange={(e) => setData('overtime_date', e.target.value)}
                            className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            required
                        />
                        {errors.overtime_date && <p className="mt-1 text-xs text-rose-600">{errors.overtime_date}</p>}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Jam Mulai</label>
                            <input
                                type="time"
                                value={data.start_time}
                                onChange={(e) => setData('start_time', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Jam Selesai</label>
                            <input
                                type="time"
                                value={data.end_time}
                                onChange={(e) => setData('end_time', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                            {errors.end_time && <p className="mt-1 text-xs text-rose-600">{errors.end_time}</p>}
                        </div>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Keterangan Pekerjaan</label>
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
                            Kirim Pengajuan
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
