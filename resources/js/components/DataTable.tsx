import type { ReactNode } from 'react';

export interface DataTableColumn<T> {
    key: string;
    header: string;
    className?: string;
    render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
    columns: DataTableColumn<T>[];
    data: T[];
    keyExtractor: (row: T) => string | number;
    toolbar?: ReactNode;
    emptyMessage?: string;
    footer?: ReactNode;
}

export function DataTable<T>({
    columns,
    data,
    keyExtractor,
    toolbar,
    emptyMessage = 'Belum ada data untuk ditampilkan.',
    footer,
}: DataTableProps<T>) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            {toolbar && (
                <div className="border-b border-slate-200/80 px-5 py-3.5 dark:border-zinc-800">
                    {toolbar}
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-zinc-800/50 dark:text-zinc-400">
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key} className={`px-4 py-3 ${col.className ?? ''}`}>
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                        {data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-10 text-center text-sm text-slate-500 dark:text-zinc-400"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr
                                    key={keyExtractor(row)}
                                    className="transition-colors hover:bg-slate-50/60 dark:hover:bg-zinc-800/30"
                                >
                                    {columns.map((col) => (
                                        <td key={col.key} className={`px-4 py-3.5 align-middle ${col.className ?? ''}`}>
                                            {col.render(row)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {footer && (
                <div className="border-t border-slate-200/80 px-5 py-3.5 dark:border-zinc-800">
                    {footer}
                </div>
            )}
        </div>
    );
}
