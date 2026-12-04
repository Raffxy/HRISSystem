import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    maxWidth?: 'md' | 'lg' | 'xl' | '2xl' | '4xl';
    children: ReactNode;
    footer?: ReactNode;
}

const WIDTH_MAP: Record<NonNullable<ModalProps['maxWidth']>, string> = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
};

export function Modal({ open, onClose, title, subtitle, maxWidth = 'lg', children, footer }: ModalProps) {
    useEffect(() => {
        if (!open) {
            return;
        }
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
            onClick={onClose}
        >
            <div
                className={`flex max-h-[90vh] w-full flex-col rounded-xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${WIDTH_MAP[maxWidth]}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4 dark:border-zinc-800">
                    <div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-zinc-50">{title}</h3>
                        {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">{subtitle}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

                {footer && (
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200/80 px-5 py-3.5 dark:border-zinc-800">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
