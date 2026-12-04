import { Head, router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface LeaveTypeItem {
    id: number;
    code: string;
    name: string;
    deducts_annual_quota: boolean;
    requires_attachment: boolean;
}

interface LeaveRequestItem {
    id: number;
    start_date: string;
    end_date: string;
    total_days: number;
    reason: string;
    attachment_path?: string | null;
    status: string;
    rejection_reason?: string | null;
    leave_type?: LeaveTypeItem;
    approver?: { name: string } | null;
}

interface EssLeavesProps {
    leaveRequests: Paginated<LeaveRequestItem>;
    leaveTypes: LeaveTypeItem[];
    quota: {
        total: number;
        used: number;
        remaining: number;
    };
}

export default function EssLeavesIndex({ leaveRequests, leaveTypes, quota }: EssLeavesProps) {
    const [openModal, setOpenModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<{
        leave_type_id: string;
        start_date: string;
        end_date: string;
        reason: string;
        attachment: File | null;
    }>({
        leave_type_id: leaveTypes[0] ? String(leaveTypes[0].id) : '',
        start_date: '',
        end_date: '',
        reason: '',
        attachment: null,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/ess/leaves', {
            forceFormData: true,
            onSuccess: () => {
                reset('start_date', 'end_date', 'reason', 'attachment');
                setOpenModal(false);
            },
        });
    };

    const columns: DataTableColumn<LeaveRequestItem>[] = [
        {
            key: 'type',
            header: 'Jenis',
            render: (item) => <span className="font-medium text-slate-900 dark:text-zinc-100">{item.leave_type?.name}</span>,
        },
        {
            key: 'period',
            header: 'Periode',
            render: (item) => (
                <span className="num-tabular text-xs text-slate-600 dark:text-zinc-300">
                    {formatDateId(item.start_date)} - {formatDateId(item.end_date)}
                </span>
            ),
        },
        {
            key: 'days',
            header: 'Durasi',
            render: (item) => <span className="num-tabular text-xs">{item.total_days} hari</span>,
        },
        {
            key: 'reason',
            header: 'Keterangan',
            render: (item) => (
                <div className="max-w-xs text-xs text-slate-600 dark:text-zinc-400">
                    <p>{item.reason}</p>
                    {item.rejection_reason && (
                        <p className="mt-0.5 text-rose-600 dark:text-rose-400">Ditolak: {item.rejection_reason}</p>
                    )}
                </div>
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
            render: (item) => (
                <div className="flex items-center gap-3 text-xs">
                    {item.status === 'pending' && (
                        <button
                            type="button"
                            onClick={() => router.patch(`/ess/leaves/${item.id}/cancel`)}
                            className="font-semibold text-rose-600 hover:underline dark:text-rose-400"
                        >
                            Batalkan
                        </button>
                    )}
                    {item.attachment_path && (
                        <a
                            href={`/files/private/leave/${item.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-teal-700 hover:underline dark:text-teal-400"
                        >
                            Lampiran
                        </a>
                    )}
                </div>
            ),
        },
    ];

    return (
        <AppLayout title="Cuti & Izin" breadcrumb="Layanan Mandiri / Cuti">
            <Head title="Cuti & Izin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Kelola pengajuan cuti tahunan, izin sakit, dan izin pribadi Anda.
                    </p>
                    <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <Plus className="h-4 w-4" />
                        Ajukan Cuti / Izin
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard label="Total Kuota Tahunan" value={`${quota.total} Hari`} />
                    <StatCard label="Kuota Terpakai" value={`${quota.used} Hari`} accent="amber" />
                    <StatCard label="Sisa Kuota Tersedia" value={`${quota.remaining} Hari`} accent="teal" />
                </div>

                <DataTable
                    columns={columns}
                    data={leaveRequests.data}
                    keyExtractor={(item) => item.id}
                    toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Riwayat Pengajuan</h2>}
                    footer={<Pagination links={leaveRequests.links} total={leaveRequests.total} />}
                />
            </div>

            <Modal
                open={openModal}
                onClose={() => setOpenModal(false)}
                title="Ajukan Cuti / Izin"
                subtitle="Pengajuan akan diteruskan ke Manager divisi Anda untuk persetujuan."
            >
                <form id="leave-form" onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Jenis Pengajuan
                        </label>
                        <select
                            value={data.leave_type_id}
                            onChange={(e) => setData('leave_type_id', e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        >
                            {leaveTypes.map((type) => (
                                <option key={type.id} value={type.id}>
                                    {type.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                Tanggal Mulai
                            </label>
                            <input
                                type="date"
                                value={data.start_date}
                                onChange={(e) => setData('start_date', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                            {errors.start_date && <p className="mt-1 text-xs text-rose-600">{errors.start_date}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                Tanggal Selesai
                            </label>
                            <input
                                type="date"
                                value={data.end_date}
                                onChange={(e) => setData('end_date', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Alasan Pengajuan
                        </label>
                        <textarea
                            rows={3}
                            value={data.reason}
                            onChange={(e) => setData('reason', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            required
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Lampiran Pendukung (Opsional / Surat Dokter)
                        </label>
                        <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setData('attachment', e.target.files?.[0] ?? null)}
                            className="w-full text-xs text-slate-600 dark:text-zinc-400"
                        />
                        {errors.attachment && <p className="mt-1 text-xs text-rose-600">{errors.attachment}</p>}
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
                            {processing ? 'Mengirim...' : 'Kirim Pengajuan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
