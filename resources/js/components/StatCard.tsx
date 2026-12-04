import type { ReactNode } from 'react';

interface StatCardProps {
    label: string;
    value: string | number;
    description?: string;
    footer?: ReactNode;
    accent?: 'default' | 'teal' | 'amber' | 'rose';
}

const ACCENT_CLASSES: Record<NonNullable<StatCardProps['accent']>, string> = {
    default: 'text-slate-900 dark:text-zinc-50',
    teal: 'text-teal-700 dark:text-teal-400',
    amber: 'text-amber-700 dark:text-amber-400',
    rose: 'text-rose-700 dark:text-rose-400',
};

export function StatCard({ label, value, description, footer, accent = 'default' }: StatCardProps) {
    return (
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">{label}</p>
            <p className={`num-tabular mt-2 text-2xl font-bold tracking-tight ${ACCENT_CLASSES[accent]}`}>
                {value}
            </p>
            {description && (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">{description}</p>
            )}
            {footer && <div className="mt-2.5">{footer}</div>}
        </div>
    );
}
