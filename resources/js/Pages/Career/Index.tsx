import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Pagination } from '@/components/Pagination';
import { PublicLayout } from '@/Layouts/PublicLayout';
import { formatDateId, formatRupiah } from '@/lib/format';
import type { Department, JobPosting, Paginated } from '@/types/hris';

interface CareerIndexProps {
    jobs: Paginated<JobPosting>;
    departments: Department[];
    filters: {
        department_id?: string;
        work_mode?: string;
        search?: string;
    };
}

export default function CareerIndex({ jobs, departments, filters }: CareerIndexProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [departmentId, setDepartmentId] = useState(filters.department_id ?? '');
    const [workMode, setWorkMode] = useState(filters.work_mode ?? '');

    const handleFilter = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/karir',
            {
                search: search || undefined,
                department_id: departmentId || undefined,
                work_mode: workMode || undefined,
            },
            { preserveState: true }
        );
    };

    return (
        <PublicLayout>
            <Head title="Lowongan Karir" />

            <section className="mb-6 rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    Karir &amp; Rekrutmen Terbuka
                </p>
                <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                    Temukan Peran Terbaik Anda
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-zinc-400">
                    Lamar langsung tanpa registrasi akun. Setiap pelamar memperoleh tautan pelacakan pribadi untuk memantau jadwal interview hingga penawaran kontrak PKWT.
                </p>

                <form onSubmit={handleFilter} className="mt-5 grid gap-3 sm:grid-cols-4">
                    <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari posisi atau keahlian..."
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                        />
                    </div>
                    <select
                        value={departmentId}
                        onChange={(e) => setDepartmentId(e.target.value)}
                        className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                    >
                        <option value="">Semua Divisi</option>
                        {departments.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                                {dept.name}
                            </option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                        <select
                            value={workMode}
                            onChange={(e) => setWorkMode(e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950"
                        >
                            <option value="">Semua Sistem</option>
                            <option value="onsite">Onsite</option>
                            <option value="hybrid">Hybrid</option>
                            <option value="remote">Remote</option>
                        </select>
                        <button
                            type="submit"
                            className="h-10 shrink-0 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
                        >
                            Cari
                        </button>
                    </div>
                </form>
            </section>

            {jobs.data.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                        Belum ada lowongan sesuai kriteria pencarian
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                        Ubah kata kunci atau filter divisi untuk melihat posisi lainnya.
                    </p>
                </div>
            ) : (
                <div className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                    {jobs.data.map((job) => (
                        <div
                            key={job.id}
                            className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 sm:flex-row sm:items-center"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                                        {job.department?.name}
                                    </span>
                                    <span className="text-slate-300 dark:text-zinc-700">&middot;</span>
                                    <span className="uppercase text-slate-500 dark:text-zinc-400">
                                        {job.employment_type} &middot; {job.work_mode}
                                    </span>
                                    <span className="text-slate-300 dark:text-zinc-700">&middot;</span>
                                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-zinc-400">
                                        <MapPin className="h-3.5 w-3.5" />
                                        {job.office_location?.name ?? 'Indonesia'}
                                    </span>
                                </div>
                                <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-zinc-50">
                                    {job.title}
                                </h2>
                                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                                    <span className="num-tabular">Kuota {job.quota} posisi</span>
                                    {job.show_salary && job.salary_min ? (
                                        <span className="num-tabular font-medium text-slate-700 dark:text-zinc-300">
                                            {formatRupiah(job.salary_min)}
                                            {job.salary_max ? ` - ${formatRupiah(job.salary_max)}` : ''}
                                        </span>
                                    ) : null}
                                    {job.closing_date && (
                                        <span className="num-tabular">Batas {formatDateId(job.closing_date)}</span>
                                    )}
                                </div>
                            </div>

                            <Link
                                href={`/karir/${job.slug}`}
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:border-teal-700 hover:text-teal-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-teal-500 dark:hover:text-teal-400"
                            >
                                Lihat Detail
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-5">
                <Pagination links={jobs.links} total={jobs.total} />
            </div>
        </PublicLayout>
    );
}
