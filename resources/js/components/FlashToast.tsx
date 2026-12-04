import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface FlashToastProps {
    success?: string | null;
    error?: string | null;
}

export function FlashToast({ success, error }: FlashToastProps) {
    const [visible, setVisible] = useState(false);
    const [payload, setPayload] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    useEffect(() => {
        if (success) {
            setPayload({ type: 'success', message: success });
            setVisible(true);
        } else if (error) {
            setPayload({ type: 'error', message: error });
            setVisible(true);
        }
    }, [success, error]);

    useEffect(() => {
        if (!visible) {
            return;
        }
        const timer = setTimeout(() => setVisible(false), 4500);
        return () => clearTimeout(timer);
    }, [visible, payload]);

    if (!visible || !payload) {
        return null;
    }

    const isSuccess = payload.type === 'success';

    return (
        <div
            role="status"
            className={`fixed right-4 top-16 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium transition-all ${
                isSuccess
                    ? 'border-emerald-200 bg-white text-emerald-800 dark:border-emerald-800/70 dark:bg-zinc-900 dark:text-emerald-300'
                    : 'border-rose-200 bg-white text-rose-800 dark:border-rose-800/70 dark:bg-zinc-900 dark:text-rose-300'
            }`}
        >
            {isSuccess ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
            ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <p className="flex-1 leading-relaxed">{payload.message}</p>
            <button
                type="button"
                onClick={() => setVisible(false)}
                aria-label="Tutup notifikasi"
                className="rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
            >
                <X className="h-3.5 w-3.5" />
            </button>
        </div>
    );
}
