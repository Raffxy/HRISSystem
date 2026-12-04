import { Head } from '@inertiajs/react';
import { Pin } from 'lucide-react';
import { Pagination } from '@/components/Pagination';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateTimeId } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface AnnouncementItem {
    id: number;
    title: string;
    category: string;
    content: string;
    is_pinned: boolean;
    published_at?: string | null;
    department?: { name: string } | null;
    creator?: { name: string } | null;
}

export default function EssAnnouncementsIndex({ announcements }: { announcements: Paginated<AnnouncementItem> }) {
    return (
        <AppLayout title="Papan Pengumuman Internal" breadcrumb="Utama / Pengumuman">
            <Head title="Pengumuman" />

            <div className="space-y-4">
                {announcements.data.length === 0 ? (
                    <div className="rounded-xl border border-slate-200/90 bg-white p-10 text-center text-sm text-slate-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                        Belum ada pengumuman internal saat ini.
                    </div>
                ) : (
                    announcements.data.map((item) => (
                        <article
                            key={item.id}
                            className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    {item.is_pinned && <Pin className="h-4 w-4 text-teal-700 dark:text-teal-400" />}
                                    <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">{item.title}</h2>
                                </div>
                                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium uppercase text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                    {item.category}
                                </span>
                            </div>
                            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                                {item.content}
                            </p>
                            <p className="num-tabular mt-4 text-xs text-slate-400 dark:text-zinc-500">
                                {item.department ? `Divisi ${item.department.name}` : 'Seluruh Perusahaan'} &middot; {item.creator?.name ?? 'HR'} &middot; {formatDateTimeId(item.published_at)}
                            </p>
                        </article>
                    ))
                )}

                <Pagination links={announcements.links} total={announcements.total} />
            </div>
        </AppLayout>
    );
}
