import { Link } from '@inertiajs/react';
import type { PaginationLink } from '@/types/hris';

interface PaginationProps {
    links: PaginationLink[];
    total?: number;
}

export function Pagination({ links, total }: PaginationProps) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            {total !== undefined && (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Total <span className="num-tabular font-medium text-slate-700 dark:text-zinc-200">{total}</span> data
                </p>
            )}
            <div className="flex flex-wrap items-center gap-1">
                {links.map((link, index) => {
                    const text = link.label
                        .replace('&laquo; Previous', 'Sebelumnya')
                        .replace('Next &raquo;', 'Berikutnya')
                        .replace('&laquo;', '«')
                        .replace('&raquo;', '»');

                    if (!link.url) {
                        return (
                            <span
                                key={index}
                                className="rounded-lg px-2.5 py-1.5 text-xs text-slate-400 dark:text-zinc-600"
                            >
                                {text}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            className={`num-tabular rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                                link.active
                                    ? 'bg-teal-700 text-white'
                                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                            }`}
                        >
                            {text}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
