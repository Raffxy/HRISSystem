import { Head, router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import type { Department, JobPosting, OfficeLocation, Paginated, Position } from '@/types/hris';

const INPUT_CLASS =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950';

export default function HrJobs({
    jobs,
    departments,
    positions,
    locations,
    filters,
}: {
    jobs: Paginated<JobPosting>;
    departments: Department[];
    positions: Position[];
    locations: OfficeLocation[];
    filters: { status?: string; search?: string };
}) {
    const [openModal, setOpenModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');

    const { data, setData, post, put, processing, reset } = useForm({
        department_id: departments[0] ? String(departments[0].id) : '',
        position_id: positions[0] ? String(positions[0].id) : '',
        office_location_id: locations[0] ? String(locations[0].id) : '',
        title: '',
        employment_type: 'pkwt',
        work_mode: 'onsite',
        salary_min: '',
        salary_max: '',
        show_salary: true,
        quota: '1',
        description: '',
        requirements: '',
        benefits: '',
        status: 'published',
        closing_date: '',
    });

    const openCreate = () => {
        setEditingId(null);
        reset();
        setOpenModal(true);
    };

    const startEdit = (job: JobPosting) => {
        setEditingId(job.id);
        setData({
            department_id: String(job.department_id),
            position_id: String(job.position_id),
            office_location_id: job.office_location_id ? String(job.office_location_id) : '',
            title: job.title,
            employment_type: job.employment_type,
            work_mode: job.work_mode,
            salary_min: job.salary_min ? String(job.salary_min) : '',
            salary_max: job.salary_max ? String(job.salary_max) : '',
            show_salary: job.show_salary,
            quota: String(job.quota),
            description: job.description,
            requirements: job.requirements,
            benefits: job.benefits ?? '',
            status: job.status,
            closing_date: job.closing_date ?? '',
        });
        setOpenModal(true);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            put(`/hr/recruitment/jobs/${editingId}`, {
                onSuccess: () => {
                    setEditingId(null);
                    reset();
                    setOpenModal(false);
                },
            });
            return;
        }
        post('/hr/recruitment/jobs', {
            onSuccess: () => {
                reset();
                setOpenModal(false);
            },
        });
    };

    const columns: DataTableColumn<JobPosting>[] = [
        {
            key: 'title',
            header: 'Posisi',
            render: (job) => (
                <div>
                    <p className="font-semibold text-slate-900 dark:text-zinc-100">{job.title}</p>
                    <p className="text-xs uppercase text-slate-500 dark:text-zinc-400">
                        {job.employment_type} &middot; {job.work_mode}
                    </p>
                </div>
            ),
        },
        {
            key: 'dept',
            header: 'Divisi',
            render: (job) => <span className="text-xs text-slate-600 dark:text-zinc-300">{job.department?.name}</span>,
        },
        {
            key: 'applicants',
            header: 'Pelamar',
            render: (job) => <span className="num-tabular text-xs font-medium">{job.applicants_count ?? 0} pelamar</span>,
        },
        {
            key: 'status',
            header: 'Status',
            render: (job) => <StatusBadge status={job.status} />,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (job) => (
                <div className="flex items-center gap-3 text-xs">
                    <button type="button" onClick={() => startEdit(job)} className="font-semibold text-teal-700 hover:underline dark:text-teal-400">
                        Ubah
                    </button>
                    <button type="button" onClick={() => router.delete(`/hr/recruitment/jobs/${job.id}`)} className="font-semibold text-rose-600 hover:underline dark:text-rose-400">
                        Hapus
                    </button>
                </div>
            ),
        },
    ];

    return (
        <AppLayout title="Lowongan Kerja" breadcrumb="HR & Finance / Rekrutmen">
            <Head title="Kelola Lowongan" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                        Kelola lowongan pekerjaan yang tampil di portal karir publik.
                    </p>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <Plus className="h-4 w-4" />
                        Buat Lowongan
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={jobs.data}
                    keyExtractor={(job) => job.id}
                    toolbar={
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Daftar Lowongan</h2>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            router.get('/hr/recruitment/jobs', { search: search || undefined });
                                        }
                                    }}
                                    placeholder="Cari lowongan..."
                                    className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                <button
                                    type="button"
                                    onClick={() => router.get('/hr/recruitment/jobs', { search: search || undefined })}
                                    className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 dark:border-zinc-700 dark:text-zinc-200"
                                >
                                    Cari
                                </button>
                            </div>
                        </div>
                    }
                    footer={<Pagination links={jobs.links} total={jobs.total} />}
                />
            </div>

            <Modal
                open={openModal}
                onClose={() => setOpenModal(false)}
                title={editingId ? 'Edit Lowongan Kerja' : 'Buat Lowongan Baru'}
                maxWidth="2xl"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-medium">Judul Posisi *</label>
                            <input type="text" value={data.title} onChange={(e) => setData('title', e.target.value)} className={INPUT_CLASS} required />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Status</label>
                            <select value={data.status} onChange={(e) => setData('status', e.target.value)} className={INPUT_CLASS}>
                                <option value="published">Published (Tayang)</option>
                                <option value="draft">Draft</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Divisi</label>
                            <select value={data.department_id} onChange={(e) => setData('department_id', e.target.value)} className={INPUT_CLASS}>
                                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Jabatan</label>
                            <select value={data.position_id} onChange={(e) => setData('position_id', e.target.value)} className={INPUT_CLASS}>
                                {positions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Lokasi Kerja</label>
                            <select value={data.office_location_id} onChange={(e) => setData('office_location_id', e.target.value)} className={INPUT_CLASS}>
                                {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Tipe Kontrak</label>
                            <select value={data.employment_type} onChange={(e) => setData('employment_type', e.target.value)} className={INPUT_CLASS}>
                                <option value="pkwt">PKWT</option>
                                <option value="pkwtt">PKWTT</option>
                                <option value="internship">Magang</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Sistem Kerja</label>
                            <select value={data.work_mode} onChange={(e) => setData('work_mode', e.target.value)} className={INPUT_CLASS}>
                                <option value="onsite">Onsite</option>
                                <option value="hybrid">Hybrid</option>
                                <option value="remote">Remote</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Kuota</label>
                            <input type="number" min={1} value={data.quota} onChange={(e) => setData('quota', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} required />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Gaji Min (Rp)</label>
                            <input type="number" value={data.salary_min} onChange={(e) => setData('salary_min', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Gaji Maks (Rp)</label>
                            <input type="number" value={data.salary_max} onChange={(e) => setData('salary_max', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium">Batas Tutup</label>
                            <input type="date" value={data.closing_date} onChange={(e) => setData('closing_date', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium">Deskripsi Pekerjaan *</label>
                        <textarea rows={3} value={data.description} onChange={(e) => setData('description', e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950" required />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-medium">Kualifikasi *</label>
                        <textarea rows={3} value={data.requirements} onChange={(e) => setData('requirements', e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950" required />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setOpenModal(false)} className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold text-slate-700 dark:border-zinc-700 dark:text-zinc-200">
                            Batal
                        </button>
                        <button type="submit" disabled={processing} className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50">
                            {editingId ? 'Simpan Perubahan' : 'Publikasikan Lowongan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
