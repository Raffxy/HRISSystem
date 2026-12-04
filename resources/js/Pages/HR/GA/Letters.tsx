import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { formatDateId } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface LetterItem {
    id: number;
    letter_number: string;
    letter_type: string;
    subject: string;
    issued_date: string;
    pdf_path?: string | null;
    employee?: { employee_code: string; full_name: string };
}

interface EmployeeOption {
    id: number;
    employee_code: string;
    full_name: string;
}

interface LetterTypeOption {
    value: string;
    label: string;
}

interface Props {
    letters: Paginated<LetterItem>;
    employees: EmployeeOption[];
    letterTypes: LetterTypeOption[];
}

const inputCls =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

export default function Letters({ letters, employees, letterTypes }: Props) {
    const [showModal, setShowModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        employee_id: employees[0]?.id ? String(employees[0].id) : '',
        letter_type: letterTypes[0]?.value ?? '',
        subject: '',
        issued_date: new Date().toISOString().slice(0, 10),
        effective_date: '',
        end_date: '',
        destination_or_purpose: '',
    });

    const typeLabel = (val: string) =>
        letterTypes.find((t) => t.value === val)?.label ?? val;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/hr/letters', {
            onSuccess: () => {
                reset('subject', 'effective_date', 'end_date', 'destination_or_purpose');
                setShowModal(false);
            },
        });
    };

    const columns: DataTableColumn<LetterItem>[] = [
        {
            key: 'letter_number',
            header: 'Nomor Surat',
            render: (row) => (
                <span className="num-tabular font-medium text-slate-900 dark:text-zinc-100">
                    {row.letter_number}
                </span>
            ),
        },
        {
            key: 'letter_type',
            header: 'Jenis Surat',
            render: (row) => (
                <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {typeLabel(row.letter_type)}
                </span>
            ),
        },
        {
            key: 'employee',
            header: 'Karyawan',
            render: (row) => (
                <div>
                    <div className="font-medium text-slate-900 dark:text-zinc-100">
                        {row.employee?.full_name ?? '-'}
                    </div>
                    <div className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                        {row.employee?.employee_code ?? '-'}
                    </div>
                </div>
            ),
        },
        {
            key: 'subject',
            header: 'Perihal',
            render: (row) => (
                <span className="text-slate-700 dark:text-zinc-300">{row.subject}</span>
            ),
        },
        {
            key: 'issued_date',
            header: 'Tanggal Terbit',
            render: (row) => (
                <span className="num-tabular text-xs text-slate-600 dark:text-zinc-400">
                    {formatDateId(row.issued_date)}
                </span>
            ),
        },
        {
            key: 'actions',
            header: 'Dokumen',
            className: 'text-right',
            render: (row) => (
                <a
                    href={'/files/private/letter/' + row.id}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                    Unduh PDF
                </a>
            ),
        },
    ];

    return (
        <AppLayout title="Generator Surat Administrasi" breadcrumb="General Affairs / Surat">
            <Head title="Generator Surat Administrasi" />

            <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                            Arsip Surat Resmi Karyawan
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">
                            Terbitkan Surat Keterangan Kerja, Surat Tugas, atau Paklaring secara otomatis ke PDF.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowModal(true)}
                        className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                    >
                        + Terbitkan Surat
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={letters.data}
                    keyExtractor={(row) => row.id}
                    emptyMessage="Belum ada surat administrasi yang diterbitkan."
                    footer={<Pagination links={letters.links} total={letters.total} />}
                />
            </div>

            <Modal
                open={showModal}
                onClose={() => setShowModal(false)}
                title="Terbitkan Surat Administrasi"
                subtitle="Pilih karyawan dan jenis surat untuk langsung menghasilkan dokumen PDF."
                maxWidth="lg"
                footer={
                    <>
                        <button
                            type="button"
                            onClick={() => setShowModal(false)}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            form="create-letter-form"
                            disabled={processing}
                            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-50"
                        >
                            Generate PDF Surat
                        </button>
                    </>
                }
            >
                <form id="create-letter-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Karyawan
                        </label>
                        <select
                            required
                            value={data.employee_id}
                            onChange={(e) => setData('employee_id', e.target.value)}
                            className={inputCls}
                        >
                            <option value="">Pilih Karyawan</option>
                            {employees.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.employee_code} — {emp.full_name}
                                </option>
                            ))}
                        </select>
                        {errors.employee_id && (
                            <p className="mt-1 text-xs text-rose-600">{errors.employee_id}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Jenis Surat
                        </label>
                        <select
                            required
                            value={data.letter_type}
                            onChange={(e) => setData('letter_type', e.target.value)}
                            className={inputCls}
                        >
                            {letterTypes.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Perihal / Subjek Surat
                        </label>
                        <input
                            type="text"
                            required
                            value={data.subject}
                            onChange={(e) => setData('subject', e.target.value)}
                            placeholder="Contoh: Surat Keterangan Aktif Bekerja"
                            className={inputCls}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Tanggal Terbit
                        </label>
                        <input
                            type="date"
                            required
                            value={data.issued_date}
                            onChange={(e) => setData('issued_date', e.target.value)}
                            className={`${inputCls} num-tabular`}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Tanggal Berlaku / Mulai
                        </label>
                        <input
                            type="date"
                            value={data.effective_date}
                            onChange={(e) => setData('effective_date', e.target.value)}
                            className={`${inputCls} num-tabular`}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Tanggal Berakhir (Opsional)
                        </label>
                        <input
                            type="date"
                            value={data.end_date}
                            onChange={(e) => setData('end_date', e.target.value)}
                            className={`${inputCls} num-tabular`}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                            Tujuan / Keperluan
                        </label>
                        <input
                            type="text"
                            value={data.destination_or_purpose}
                            onChange={(e) => setData('destination_or_purpose', e.target.value)}
                            placeholder="Contoh: Pengajuan KPR / Kunjungan Klien"
                            className={inputCls}
                        />
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
