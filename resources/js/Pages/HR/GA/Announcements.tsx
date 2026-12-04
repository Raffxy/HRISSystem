import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { formatDateTimeId } from '@/lib/format';
import type { Department, Paginated } from '@/types/hris';

interface AnnouncementItem {
    id: number;
    title: string;
    category: string;
    content: string;
    is_pinned: boolean;
    published_at?: string | null;
    department?: { name: string } | null;
}

interface Props {
    announcements: Paginated<AnnouncementItem>;
    departments: Department[];
}

const inputCls =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

export default function Announcements({ announcements, departments }: Props) {
    const [showCreate, setShowCreate] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        category: 'Info Umum',
        department_id: '',
        is_pinned: false,
        content: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/hr/announcements', {
            onSuccess: () => {
                reset();
                setShowCreate(false);
            },
        });
    };

    const handleDelete = (item: AnnouncementItem) => {
        if (!confirm(`Hapus pengumuman "${item.title}"?`)) {
            return;
        }
        router.delete(`/hr/announcements/${item.id}`);
    };

    return (
        <AppLayout title="Kelola Pengumuman Internal" breadcrumb="General Affairs / Pengumuman">
            <Head title="Kelola Pengumuman Internal" />

            <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                            Papan Pengumuman Perusahaan
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">
                            Publikasikan memo kebijakan, informasi acara, atau pemberitahuan divisi.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowCreate(true)}
                        className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                    >
                        + Buat Pengumuman
                    </button>
                </div>

                {announcements.data.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                        Belum ada pengumuman internal yang diterbitkan.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {announcements.data.map((item) => (
                            <article
                                key={item.id}
                                className="rounded-xl border border-slate-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {item.is_pinned && (
                                                <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                                                    Disematkan
                                                </span>
                                            )}
                                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                                {item.category}
                                            </span>
                                            <span className="text-xs text-slate-500 dark:text-zinc-400">
                                                {item.department?.name ? `Divisi: ${item.department.name}` : 'Semua Divisi'}
                                            </span>
                                            {item.published_at && (
                                                <span className="num-tabular text-xs text-slate-400 dark:text-zinc-500">
                                                    • {formatDateTimeId(item.published_at)}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                                            {item.title}
                                        </h3>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(item)}
                                        className="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                    >
                                        Hapus
                                    </button>
                                </div>

                                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                                    {item.content}
                                </p>
                            </article>
                        ))}

                        <Pagination links={announcements.links} total={announcements.total} />
                    </div>
                )}
            </div>

            <Modal
                open={showCreate}
                onClose={() => setShowCreate(false)}
                title="Buat Pengumuman Internal"
                subtitle="Pengumuman langsung tampil pada dasbor karyawan sesuai target divisi."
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
                            form="create-announcement-form"
                            disabled={processing}
                            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-50"
                        >
                            Publikasikan
                        </button>
                    </>
                }
            >
                <form id="create-announcement-form" onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Judul Pengumuman
                        </label>
                        <input
                            type="text"
                            required
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Contoh: Jadwal Libur Nasional & Cuti Bersama"
                            className={inputCls}
                        />
                        {errors.title && (
                            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                Kategori
                            </label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className={inputCls}
                            >
                                <option value="Info Umum">Info Umum</option>
                                <option value="Kebijakan HR">Kebijakan HR</option>
                                <option value="Acara Kantor">Acara Kantor</option>
                                <option value="Penting">Penting</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                Target Divisi
                            </label>
                            <select
                                value={data.department_id}
                                onChange={(e) => setData('department_id', e.target.value)}
                                className={inputCls}
                            >
                                <option value="">Semua Divisi</option>
                                {departments.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Isi Pengumuman
                        </label>
                        <textarea
                            rows={5}
                            required
                            value={data.content}
                            onChange={(e) => setData('content', e.target.value)}
                            placeholder="Tuliskan isi pengumuman secara jelas..."
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </div>

                    <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-zinc-300">
                        <input
                            type="checkbox"
                            checked={data.is_pinned}
                            onChange={(e) => setData('is_pinned', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                        />
                        Sematkan di bagian atas papan pengumuman
                    </label>
                </form>
            </Modal>
        </AppLayout>
    );
}
