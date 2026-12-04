import { Link, usePage } from '@inertiajs/react';
import { FlashToast } from '@/components/FlashToast';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { SharedProps } from '@/types/hris';
import type { ReactNode } from 'react';

interface PublicLayoutProps {
    children: ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
    const { auth, flash } = usePage<SharedProps>().props;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
            <FlashToast success={flash?.success} error={flash?.error} />

            <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-900/95">
                <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
                    <Link href="/karir" className="flex items-center gap-2.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-teal-700 dark:bg-teal-500" />
                        <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                            Nusantara HRIS
                        </span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/karir"
                            className="text-sm font-medium text-slate-600 transition hover:text-teal-700 dark:text-zinc-300 dark:hover:text-teal-400"
                        >
                            Lowongan Karir
                        </Link>

                        <ThemeToggle />

                        {auth.user ? (
                            <Link
                                href="/dashboard"
                                className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white transition hover:bg-teal-800"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <Link
                                href="/login"
                                className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white transition hover:bg-teal-800"
                            >
                                Masuk Karyawan
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
        </div>
    );
}
