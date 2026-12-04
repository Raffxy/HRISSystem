import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { PublicLayout } from '@/Layouts/PublicLayout';

const DEMO_ACCOUNTS = [
    { role: 'Super Admin', email: 'superadmin@hris.local' },
    { role: 'HR & Finance', email: 'hr@hris.local' },
    { role: 'Manager IT', email: 'manager.it@hris.local' },
    { role: 'Karyawan IT', email: 'staff@hris.local' },
];

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    const fillDemo = (email: string) => {
        setData((prev) => ({
            ...prev,
            email,
            password: 'Password123!',
            remember: true,
        }));
    };

    return (
        <PublicLayout>
            <Head title="Masuk ke Portal HRIS" />

            <div className="mx-auto max-w-md py-8">
                <div className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
                    <div className="mb-6">
                        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                            Portal Internal
                        </p>
                        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                            Masuk ke Nusantara HRIS
                        </h1>
                        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                            Gunakan email dan kata sandi akun karyawan Anda.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                Alamat Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@perusahaan.co.id"
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                required
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                Kata Sandi
                            </label>
                            <input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Masukkan kata sandi"
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                required
                            />
                            {errors.password && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.password}</p>}
                        </div>

                        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-zinc-700"
                            />
                            Ingat sesi saya
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="h-10 w-full rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-6 border-t border-slate-100 pt-5 dark:border-zinc-800">
                        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                            Akun Demo (Kata sandi: <span className="num-tabular">Password123!</span>)
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {DEMO_ACCOUNTS.map((acc) => (
                                <button
                                    key={acc.email}
                                    type="button"
                                    onClick={() => fillDemo(acc.email)}
                                    className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left transition hover:border-teal-700/40 hover:bg-teal-50/50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-teal-700"
                                >
                                    <span className="block text-xs font-semibold text-slate-800 dark:text-zinc-200">{acc.role}</span>
                                    <span className="num-tabular block truncate text-[11px] text-slate-500 dark:text-zinc-400">{acc.email}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
