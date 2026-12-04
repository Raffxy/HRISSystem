import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId } from '@/lib/format';
import type { Applicant, JobPosting, Paginated } from '@/types/hris';

export default function HrApplicants({
    applicants,
    jobs,
    stages,
    filters,
}: {
    applicants: Paginated<Applicant>;
    jobs: Array<Pick<JobPosting, 'id' | 'title'>>;
    stages: Array<{ value: string; label: string }>;
    filters: { job_posting_id?: string; stage?: string; search?: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [jobId, setJobId] = useState(filters.job_posting_id ?? '');
    const [stage, setStage] = useState(filters.stage ?? '');

    const applyFilter = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/hr/recruitment/applicants',
            {
                search: search || undefined,
                job_posting_id: jobId || undefined,
                stage: stage || undefined,
            },
            { preserveState: true }
        );
    };

    const columns: DataTableColumn<Applicant>[] = [
        {
            key: 'code',
            header: 'Kode',
            render: (app) => <span className="num-tabular font-semibold">{app.application_code}</span>,
        },
        {
            key: 'candidate',
            header: 'Kandidat',
            render: (app) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{app.full_name}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">{app.email}</p>
                </div>
            ),
        },
        {
            key: 'job',
            header: 'Posisi Dilamar',
            render: (app) => <span className="text-xs text-slate-600 dark:text-zinc-300">{app.job_posting?.title}</span>,
        },
        {
            key: 'date',
            header: 'Tanggal Lamar',
            render: (app) => <span className="num-tabular text-xs">{formatDateId(app.applied_at)}</span>,
        },
        {
            key: 'stage',
            header: 'Tahap Seleksi',
            render: (app) => <StatusBadge status={app.stage} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (app) => (
                <Link
                    href={`/hr/recruitment/applicants/${app.id}`}
                    className="inline-flex h-8 items-center rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white transition hover:bg-teal-800"
                >
                    Proses &amp; CV
                </Link>
            ),
        },
    ];

    return (
        <AppLayout title="Pipeline Pelamar" breadcrumb="HR & Finance / Rekrutmen">
            <Head title="Daftar Pelamar" />

            <DataTable
                columns={columns}
                data={applicants.data}
                keyExtractor={(app) => app.id}
                toolbar={
                    <form onSubmit={applyFilter} className="grid gap-3 sm:grid-cols-4">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, email, atau kode..."
                            className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <select
                            value={jobId}
                            onChange={(e) => setJobId(e.target.value)}
                            className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        >
                            <option value="">Semua Lowongan</option>
                            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
                        </select>
                        <select
                            value={stage}
                            onChange={(e) => setStage(e.target.value)}
                            className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        >
                            <option value="">Semua Tahap</option>
                            {stages.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                        <button type="submit" className="h-9 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800">
                            Filter Pelamar
                        </button>
                    </form>
                }
                footer={<Pagination links={applicants.links} total={applicants.total} />}
            />
        </AppLayout>
    );
}
