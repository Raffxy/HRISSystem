import { Head, router, useForm } from '@inertiajs/react';
import { Copy, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';

interface TemplateItem {
    id: number;
    code: string;
    name: string;
    html_content: string;
    is_default: boolean;
    is_active: boolean;
}

export default function HrPkwtTemplates({
    templates,
    placeholders,
}: {
    templates: TemplateItem[];
    placeholders: string[];
}) {
    const [editingId, setEditingId] = useState<number | null>(templates[0]?.id ?? null);
    const [copiedTag, setCopiedTag] = useState<string | null>(null);
    const initial = templates[0];

    const { data, setData, post, put, processing } = useForm({
        code: initial?.code ?? 'PKWT-NEW-01',
        name: initial?.name ?? '',
        html_content: initial?.html_content ?? '',
        is_default: initial?.is_default ?? false,
        is_active: initial?.is_active ?? true,
    });

    const selectTemplate = (tpl: TemplateItem) => {
        setEditingId(tpl.id);
        setData({
            code: tpl.code,
            name: tpl.name,
            html_content: tpl.html_content,
            is_default: tpl.is_default,
            is_active: tpl.is_active,
        });
    };

    const createNew = () => {
        setEditingId(null);
        setData({
            code: `PKWT-${Date.now().toString().slice(-4)}`,
            name: 'Template PKWT Baru',
            html_content: '<p>Perjanjian Kerja {{nomor_surat}} untuk {{nama_kandidat}} ({{nik}})</p>',
            is_default: false,
            is_active: true,
        });
    };

    const insertAndCopyPlaceholder = (tag: string) => {
        setData('html_content', `${data.html_content} ${tag}`);
        if (navigator.clipboard) {
            navigator.clipboard.writeText(tag).catch(() => {});
        }
        setCopiedTag(tag);
        setTimeout(() => setCopiedTag(null), 1500);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            put(`/hr/pkwt-templates/${editingId}`);
            return;
        }
        post('/hr/pkwt-templates');
    };

    return (
        <AppLayout title="Editor Template PKWT" breadcrumb="HR & Finance / Template PKWT">
            <Head title="Template PKWT" />

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Editor Surat di Kiri */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-8"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Kode Template</label>
                            <input
                                type="text"
                                value={data.code}
                                onChange={(e) => setData('code', e.target.value)}
                                className="num-tabular h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">Nama Template</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-6 text-xs text-slate-700 dark:text-zinc-300">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={data.is_default}
                                onChange={(e) => setData('is_default', e.target.checked)}
                                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                            />
                            Jadikan Template Default
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                            />
                            Status Aktif
                        </label>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Isi Dokumen HTML (Render ke PDF A4)
                        </label>
                        <textarea
                            rows={18}
                            value={data.html_content}
                            onChange={(e) => setData('html_content', e.target.value)}
                            className="num-tabular w-full rounded-lg border border-slate-300 bg-white p-3.5 text-xs leading-relaxed focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="h-10 rounded-lg bg-teal-700 px-5 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
                    >
                        {editingId ? 'Simpan Pembaruan Template' : 'Simpan Template Baru'}
                    </button>
                </form>

                {/* Panel Variabel Dinamis & Daftar Template di Kanan */}
                <aside className="space-y-5 lg:col-span-4">
                    <div className="rounded-xl border border-slate-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Daftar Template</h2>
                            <button
                                type="button"
                                onClick={createNew}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-teal-700 px-2.5 text-xs font-semibold text-white hover:bg-teal-800"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Baru
                            </button>
                        </div>
                        <div className="space-y-2">
                            {templates.map((tpl) => (
                                <div
                                    key={tpl.id}
                                    onClick={() => selectTemplate(tpl)}
                                    className={`cursor-pointer rounded-lg border p-3 text-xs transition ${
                                        editingId === tpl.id
                                            ? 'border-teal-700 bg-teal-50/70 dark:border-teal-600 dark:bg-teal-950/40'
                                            : 'border-slate-200 hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-slate-900 dark:text-zinc-100">{tpl.name}</span>
                                        {tpl.is_default && (
                                            <span className="rounded-full bg-teal-700 px-2 py-0.5 text-[10px] font-medium text-white">
                                                Default
                                            </span>
                                        )}
                                    </div>
                                    <p className="num-tabular mt-1 text-slate-500">{tpl.code}</p>
                                    {!tpl.is_default && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                router.delete(`/hr/pkwt-templates/${tpl.id}`);
                                            }}
                                            className="mt-2 font-medium text-rose-600 hover:underline"
                                        >
                                            Hapus
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Variabel Dinamis</h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                            Klik variabel untuk menyalin &amp; menyisipkan ke editor surat.
                        </p>
                        <div className="mt-3 space-y-1.5">
                            {placeholders.map((tag) => (
                                <button
                                    key={tag}
                                    type="button"
                                    onClick={() => insertAndCopyPlaceholder(tag)}
                                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs transition hover:border-teal-700 dark:border-zinc-800 dark:bg-zinc-950"
                                >
                                    <span className="num-tabular font-medium text-slate-800 dark:text-zinc-200">{tag}</span>
                                    <span className="inline-flex items-center gap-1 text-[11px] text-teal-700 dark:text-teal-400">
                                        <Copy className="h-3 w-3" />
                                        {copiedTag === tag ? 'Disalin' : 'Sisipkan'}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>
        </AppLayout>
    );
}
