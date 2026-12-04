import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';

interface SettingItem {
    id: number;
    group: string;
    key: string;
    label: string;
    value: string | null;
    value_type: string;
}

const inputCls =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

export default function AdminPoliciesIndex({ settings }: { settings: SettingItem[] }) {
    const { data, setData, put, processing } = useForm({
        settings: settings.map((s) => ({ key: s.key, value: s.value ?? '' })),
    });

    const updateValue = (key: string, value: string) => {
        setData(
            'settings',
            data.settings.map((item) => (item.key === key ? { ...item, value } : item)),
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put('/admin/policies');
    };

    return (
        <AppLayout title="Kebijakan Sistem & Payroll" breadcrumb="Super Admin / Kebijakan">
            <Head title="Kebijakan Sistem" />

            <form
                onSubmit={submit}
                className="space-y-6 rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
                <div className="border-b border-slate-100 pb-4 dark:border-zinc-800">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                        Parameter Kebijakan Operasional, BPJS &amp; PPh 21
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-zinc-400">
                        Sesuaikan aturan jam kerja, kuota cuti tahunan, tarif potongan BPJS, dan parameter pajak.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {settings.map((setting) => {
                        const current = data.settings.find((s) => s.key === setting.key)?.value ?? '';
                        return (
                            <div
                                key={setting.id}
                                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
                            >
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                                    {setting.group}
                                </span>
                                <label className="mt-1 mb-2 block text-sm font-medium text-slate-900 dark:text-zinc-100">
                                    {setting.label}
                                </label>
                                {setting.value_type === 'boolean' ? (
                                    <select
                                        value={current}
                                        onChange={(e) => updateValue(setting.key, e.target.value)}
                                        className={inputCls}
                                    >
                                        <option value="true">Aktif (Ya)</option>
                                        <option value="false">Nonaktif (Tidak)</option>
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        value={current}
                                        onChange={(e) => updateValue(setting.key, e.target.value)}
                                        className={`${inputCls} num-tabular`}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-zinc-800">
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-50"
                    >
                        Simpan Seluruh Kebijakan
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
