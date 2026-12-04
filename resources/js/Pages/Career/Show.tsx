import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, MapPin, Upload, Users } from 'lucide-react';
import type { FormEvent } from 'react';
import { PublicLayout } from '@/Layouts/PublicLayout';
import { formatDateId, formatRupiah } from '@/lib/format';
import type { JobPosting } from '@/types/hris';

interface CareerShowProps {
    job: JobPosting;
}

const INPUT_CLASS =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

export default function CareerShow({ job }: CareerShowProps) {
    const { data, setData, post, processing, errors } = useForm<{
        full_name: string;
        email: string;
        phone: string;
        nik: string;
        birth_place: string;
        birth_date: string;
        gender: 'L' | 'P';
        address: string;
        last_education: string;
        institution: string;
        years_of_experience: number;
        expected_salary: string;
        portfolio_url: string;
        cover_letter: string;
        cv: File | null;
    }>({
        full_name: '',
        email: '',
        phone: '',
        nik: '',
        birth_place: '',
        birth_date: '',
        gender: 'L',
        address: '',
        last_education: '',
        institution: '',
        years_of_experience: 0,
        expected_salary: '',
        portfolio_url: '',
        cover_letter: '',
        cv: null,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(`/karir/${job.slug}/lamar`, {
            forceFormData: true,
        });
    };

    return (
        <PublicLayout>
            <Head title={job.title} />

            <Link
                href="/karir"
                className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Lowongan Karir
            </Link>

            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                    <div className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                            {job.department?.name}
                        </span>
                        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                            {job.title}
                        </h1>

                        <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-zinc-400">
                            <p className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                                {job.office_location?.name ?? 'Kantor Pusat'} ({job.work_mode.toUpperCase()})
                            </p>
                            <p className="flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                                <span className="num-tabular">Kuota {job.quota}</span> &middot; {job.employment_type.toUpperCase()}
                            </p>
                            {job.show_salary && job.salary_min && (
                                <p className="num-tabular font-semibold text-slate-800 dark:text-zinc-200">
                                    Kisaran Gaji: {formatRupiah(job.salary_min)}
                                    {job.salary_max ? ` - ${formatRupiah(job.salary_max)}` : ''}
                                </p>
                            )}
                            {job.closing_date && <p className="num-tabular">Batas Lamaran: {formatDateId(job.closing_date)}</p>}
                        </div>

                        <div className="mt-5 space-y-4 border-t border-slate-100 pt-4 text-sm dark:border-zinc-800">
                            <div>
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                                    Deskripsi Pekerjaan
                                </h2>
                                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                                    {job.description}
                                </p>
                            </div>
                            <div>
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                                    Kualifikasi
                                </h2>
                                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                                    {job.requirements}
                                </p>
                            </div>
                            {job.benefits && (
                                <div>
                                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                                        Benefit
                                    </h2>
                                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                                        {job.benefits}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-7">
                    <form
                        onSubmit={handleSubmit}
                        className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                            Formulir Lamaran Kandidat
                        </h2>
                        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                            Tautan tracking pribadi akan dikirim otomatis ke email Anda setelah lamaran tersimpan.
                        </p>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Nama Lengkap Sesuai KTP *
                                </label>
                                <input
                                    type="text"
                                    value={data.full_name}
                                    onChange={(e) => setData('full_name', e.target.value)}
                                    className={INPUT_CLASS}
                                    required
                                />
                                {errors.full_name && <p className="mt-1 text-xs text-rose-600">{errors.full_name}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Email Aktif *
                                </label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className={INPUT_CLASS}
                                    required
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Nomor HP / WhatsApp *
                                </label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="0812xxxxxxxx"
                                    className={`num-tabular ${INPUT_CLASS}`}
                                    required
                                />
                                {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    NIK KTP (16 Digit) *
                                </label>
                                <input
                                    type="text"
                                    maxLength={16}
                                    value={data.nik}
                                    onChange={(e) => setData('nik', e.target.value)}
                                    className={`num-tabular ${INPUT_CLASS}`}
                                    required
                                />
                                {errors.nik && <p className="mt-1 text-xs text-rose-600">{errors.nik}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Jenis Kelamin *
                                </label>
                                <select
                                    value={data.gender}
                                    onChange={(e) => setData('gender', e.target.value as 'L' | 'P')}
                                    className={INPUT_CLASS}
                                >
                                    <option value="L">Laki-laki</option>
                                    <option value="P">Perempuan</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Tempat Lahir *
                                </label>
                                <input
                                    type="text"
                                    value={data.birth_place}
                                    onChange={(e) => setData('birth_place', e.target.value)}
                                    className={INPUT_CLASS}
                                    required
                                />
                                {errors.birth_place && <p className="mt-1 text-xs text-rose-600">{errors.birth_place}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Tanggal Lahir *
                                </label>
                                <input
                                    type="date"
                                    value={data.birth_date}
                                    onChange={(e) => setData('birth_date', e.target.value)}
                                    className={`num-tabular ${INPUT_CLASS}`}
                                    required
                                />
                                {errors.birth_date && <p className="mt-1 text-xs text-rose-600">{errors.birth_date}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Alamat Domisili Lengkap *
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                                    required
                                />
                                {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Pendidikan Terakhir *
                                </label>
                                <input
                                    type="text"
                                    value={data.last_education}
                                    onChange={(e) => setData('last_education', e.target.value)}
                                    placeholder="S1 Teknik Informatika"
                                    className={INPUT_CLASS}
                                    required
                                />
                                {errors.last_education && <p className="mt-1 text-xs text-rose-600">{errors.last_education}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Institusi / Universitas
                                </label>
                                <input
                                    type="text"
                                    value={data.institution}
                                    onChange={(e) => setData('institution', e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Pengalaman Kerja (Tahun) *
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    max={60}
                                    value={data.years_of_experience}
                                    onChange={(e) => setData('years_of_experience', Number(e.target.value))}
                                    className={`num-tabular ${INPUT_CLASS}`}
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Ekspektasi Gaji (Rp)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={data.expected_salary}
                                    onChange={(e) => setData('expected_salary', e.target.value)}
                                    className={`num-tabular ${INPUT_CLASS}`}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    URL Portofolio / LinkedIn
                                </label>
                                <input
                                    type="url"
                                    value={data.portfolio_url}
                                    onChange={(e) => setData('portfolio_url', e.target.value)}
                                    placeholder="https://..."
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Ringkasan Diri / Cover Letter
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.cover_letter}
                                    onChange={(e) => setData('cover_letter', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                    Unggah CV (PDF, Maksimal 5 MB) *
                                </label>
                                <label className="flex h-11 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-600 transition hover:border-teal-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                                    <Upload className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                                    <span className="truncate">{data.cv ? data.cv.name : 'Pilih berkas CV format .pdf'}</span>
                                    <input
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        className="hidden"
                                        onChange={(e) => setData('cv', e.target.files?.[0] ?? null)}
                                        required
                                    />
                                </label>
                                {errors.cv && <p className="mt-1 text-xs text-rose-600">{errors.cv}</p>}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-6 h-10 w-full rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
                        >
                            {processing ? 'Mengirim Lamaran...' : 'Kirim Lamaran Sekarang'}
                        </button>
                    </form>
                </div>
            </div>
        </PublicLayout>
    );
}
