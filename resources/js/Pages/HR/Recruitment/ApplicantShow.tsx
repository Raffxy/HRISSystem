import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, ExternalLink, FileDown, FileText, UserCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Modal } from '@/components/Modal';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatDateTimeId, formatRupiah } from '@/lib/format';
import type { Applicant, Department, Position } from '@/types/hris';

interface ApplicantShowProps {
    applicant: Applicant;
    cvPreviewUrl: string;
    cvDownloadUrl: string;
    trackingUrl: string;
    templates: Array<{ id: number; code: string; name: string; is_default: boolean }>;
    departments: Department[];
    positions: Position[];
    picUsers: Array<{ id: number; name: string; email: string }>;
    stages: Array<{ value: string; label: string }>;
}

const INPUT_CLASS =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950';

export default function HrApplicantShow({
    applicant,
    cvPreviewUrl,
    cvDownloadUrl,
    trackingUrl,
    templates,
    departments,
    positions,
    picUsers,
    stages,
}: ApplicantShowProps) {
    const [cvModalOpen, setCvModalOpen] = useState(false);
    const [interviewModalOpen, setInterviewModalOpen] = useState(false);
    const [hireModalOpen, setHireModalOpen] = useState(false);

    const stageForm = useForm({
        stage: applicant.stage === 'hired' ? 'offering' : applicant.stage,
        hr_notes: applicant.hr_notes ?? '',
        rejection_reason: applicant.rejection_reason ?? '',
    });

    const interviewForm = useForm({
        stage_name: 'Interview HRD',
        scheduled_at: '',
        duration_minutes: '45',
        method: 'online',
        location_address: '',
        meeting_or_maps_url: '',
        pic_user_id: picUsers[0] ? String(picUsers[0].id) : '',
        pic_name: picUsers[0]?.name ?? '',
        pic_phone: '',
        hr_notes: '',
    });

    const hireForm = useForm({
        pkwt_template_id: templates[0] ? String(templates[0].id) : '',
        department_id: String(applicant.job_posting?.department_id ?? departments[0]?.id ?? ''),
        position_id: String(applicant.job_posting?.position_id ?? positions[0]?.id ?? ''),
        base_salary: String(applicant.expected_salary ?? '8000000'),
        allowance: '1000000',
        start_date: '',
        end_date: '',
        work_location: 'Kantor Pusat Jakarta Selatan',
        additional_terms: '',
    });

    const submitStage = (e: FormEvent) => {
        e.preventDefault();
        stageForm.patch(`/hr/recruitment/applicants/${applicant.id}/stage`, { preserveScroll: true });
    };

    const submitInterview = (e: FormEvent) => {
        e.preventDefault();
        interviewForm.post(`/hr/recruitment/applicants/${applicant.id}/interviews`, {
            preserveScroll: true,
            onSuccess: () => {
                interviewForm.reset('scheduled_at', 'meeting_or_maps_url', 'hr_notes');
                setInterviewModalOpen(false);
            },
        });
    };

    const submitHire = (e: FormEvent) => {
        e.preventDefault();
        hireForm.post(`/hr/recruitment/applicants/${applicant.id}/hire`, {
            preserveScroll: true,
            onSuccess: () => setHireModalOpen(false),
        });
    };

    const hasContracts = applicant.pkwt_contracts && applicant.pkwt_contracts.length > 0;

    return (
        <AppLayout title={applicant.full_name} breadcrumb="Pipeline Pelamar / Detail Kandidat">
            <Head title={applicant.full_name} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/hr/recruitment/applicants"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 dark:text-zinc-400"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Daftar Pelamar
                </Link>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setCvModalOpen(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                        <FileText className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                        Preview CV PDF
                    </button>
                    <button
                        type="button"
                        onClick={() => setInterviewModalOpen(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                        <Calendar className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                        Jadwalkan Interview
                    </button>
                    {!hasContracts && (
                        <button
                            type="button"
                            onClick={() => setHireModalOpen(true)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                            <UserCheck className="h-3.5 w-3.5" />
                            Hire &amp; Terbitkan PKWT
                        </button>
                    )}
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-6">
                    <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <span className="num-tabular text-xs font-semibold text-slate-400">{applicant.application_code}</span>
                                <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-zinc-50">{applicant.full_name}</h2>
                                <p className="text-xs text-slate-500 dark:text-zinc-400">{applicant.job_posting?.title}</p>
                            </div>
                            <StatusBadge status={applicant.stage} />
                        </div>

                        <div className="mt-4 grid gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-zinc-800 dark:text-zinc-300 sm:grid-cols-2">
                            <p>Email: <strong>{applicant.email}</strong></p>
                            <p>No. HP: <strong className="num-tabular">{applicant.phone}</strong></p>
                            <p>NIK: <strong className="num-tabular">{applicant.nik}</strong></p>
                            <p>TTL: <strong>{applicant.birth_place}, <span className="num-tabular">{formatDateId(applicant.birth_date)}</span></strong></p>
                            <p>Pendidikan: <strong>{applicant.last_education} ({applicant.institution ?? '-'})</strong></p>
                            <p>Pengalaman: <strong className="num-tabular">{applicant.years_of_experience} tahun</strong></p>
                            <p>Ekspektasi: <strong className="num-tabular">{applicant.expected_salary ? formatRupiah(applicant.expected_salary) : '-'}</strong></p>
                            <p>
                                Portal Tracking:{' '}
                                <a href={trackingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400">
                                    Buka <ExternalLink className="h-3 w-3" />
                                </a>
                            </p>
                        </div>

                        <p className="mt-3 text-xs text-slate-600 dark:text-zinc-400">Alamat: {applicant.address}</p>

                        <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-xs dark:border-zinc-800">
                            <a href={cvDownloadUrl} className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400">
                                <FileDown className="h-3.5 w-3.5" />
                                Unduh CV PDF
                            </a>
                        </div>
                    </section>

                    {applicant.stage !== 'hired' && (
                        <form onSubmit={submitStage} className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                            <h3 className="mb-3 text-sm font-semibold">Perbarui Tahap Seleksi</h3>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <select
                                    value={stageForm.data.stage}
                                    onChange={(e) => stageForm.setData('stage', e.target.value)}
                                    className={INPUT_CLASS}
                                >
                                    {stages.filter((s) => s.value !== 'hired').map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    placeholder="Catatan HRD..."
                                    value={stageForm.data.hr_notes}
                                    onChange={(e) => stageForm.setData('hr_notes', e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            </div>
                            {stageForm.data.stage === 'rejected' && (
                                <input
                                    type="text"
                                    placeholder="Alasan penolakan (wajib)..."
                                    value={stageForm.data.rejection_reason}
                                    onChange={(e) => stageForm.setData('rejection_reason', e.target.value)}
                                    className={`mt-3 ${INPUT_CLASS}`}
                                    required
                                />
                            )}
                            <button type="submit" disabled={stageForm.processing} className="mt-3 h-9 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-zinc-800">
                                Simpan Tahap
                            </button>
                        </form>
                    )}
                </div>

                <div className="space-y-6 lg:col-span-6">
                    <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <h3 className="mb-3 text-sm font-semibold">Riwayat Jadwal Interview</h3>
                        {!applicant.interviews || applicant.interviews.length === 0 ? (
                            <p className="text-xs text-slate-500 dark:text-zinc-400">Belum ada jadwal interview.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {applicant.interviews.map((iv) => (
                                    <div key={iv.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950">
                                        <div>
                                            <p className="font-semibold text-slate-900 dark:text-zinc-100">{iv.stage_name}</p>
                                            <p className="num-tabular text-slate-500">{formatDateTimeId(iv.scheduled_at)}</p>
                                            {iv.candidate_notes && <p className="mt-1 text-amber-700 dark:text-amber-300">Catatan kandidat: {iv.candidate_notes}</p>}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <StatusBadge status={iv.candidate_response} />
                                            {iv.candidate_response !== 'cancelled' && (
                                                <button type="button" onClick={() => router.patch(`/hr/recruitment/interviews/${iv.id}/cancel`)} className="text-rose-600 hover:underline">
                                                    Batal
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <h3 className="mb-3 text-sm font-semibold">Kontrak PKWT Diterbitkan</h3>
                        {!hasContracts ? (
                            <p className="text-xs text-slate-500 dark:text-zinc-400">
                                Belum ada kontrak PKWT. Klik tombol &ldquo;Hire &amp; Terbitkan PKWT&rdquo; di atas saat kandidat lolos.
                            </p>
                        ) : (
                            <div className="space-y-2.5 text-xs">
                                {applicant.pkwt_contracts!.map((c) => (
                                    <div key={c.id} className="rounded-lg border border-slate-200 p-3.5 dark:border-zinc-800">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="num-tabular font-bold">{c.contract_number}</span>
                                            <div className="flex gap-1.5">
                                                <StatusBadge status={c.pdf_status} />
                                                <StatusBadge status={c.candidate_status} />
                                            </div>
                                        </div>
                                        <p className="num-tabular mt-1.5 text-slate-500">
                                            {formatDateId(c.start_date)} s.d. {formatDateId(c.end_date)} &middot; Gaji Pokok: {formatRupiah(c.base_salary)}
                                        </p>
                                        {c.pdf_status === 'ready' && (
                                            <a
                                                href={`/files/private/pkwt/${c.id}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-2 inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400"
                                            >
                                                <FileDown className="h-3.5 w-3.5" /> Unduh PDF PKWT
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>

            {/* Modal Preview CV PDF */}
            <Modal
                open={cvModalOpen}
                onClose={() => setCvModalOpen(false)}
                title={`Preview CV — ${applicant.full_name}`}
                subtitle={applicant.cv_original_name ?? applicant.application_code}
                maxWidth="4xl"
                footer={
                    <a
                        href={cvDownloadUrl}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                        <FileDown className="h-3.5 w-3.5" />
                        Unduh CV PDF
                    </a>
                }
            >
                <iframe
                    src={cvPreviewUrl}
                    title={`CV ${applicant.full_name}`}
                    className="h-[70vh] w-full rounded-lg border border-slate-200 bg-slate-100 dark:border-zinc-800"
                />
            </Modal>

            {/* Modal Jadwalkan Interview */}
            <Modal
                open={interviewModalOpen}
                onClose={() => setInterviewModalOpen(false)}
                title="Jadwalkan Pemanggilan Interview"
                subtitle={applicant.full_name}
            >
                <form onSubmit={submitInterview} className="space-y-3.5">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium">Tahap Seleksi *</label>
                            <input type="text" value={interviewForm.data.stage_name} onChange={(e) => interviewForm.setData('stage_name', e.target.value)} className={INPUT_CLASS} required />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Tanggal &amp; Jam *</label>
                            <input type="datetime-local" value={interviewForm.data.scheduled_at} onChange={(e) => interviewForm.setData('scheduled_at', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} required />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Metode</label>
                            <select value={interviewForm.data.method} onChange={(e) => interviewForm.setData('method', e.target.value as 'offline' | 'online')} className={INPUT_CLASS}>
                                <option value="online">Online (Meet / Zoom)</option>
                                <option value="offline">Offline (+ Google Maps)</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">
                                {interviewForm.data.method === 'offline' ? 'Link Google Maps *' : 'Link Meeting *'}
                            </label>
                            <input type="url" value={interviewForm.data.meeting_or_maps_url} onChange={(e) => interviewForm.setData('meeting_or_maps_url', e.target.value)} className={INPUT_CLASS} required />
                        </div>
                    </div>
                    {interviewForm.data.method === 'offline' && (
                        <div>
                            <label className="mb-1 block text-xs font-medium">Alamat Lokasi Interview *</label>
                            <input type="text" value={interviewForm.data.location_address} onChange={(e) => interviewForm.setData('location_address', e.target.value)} className={INPUT_CLASS} required />
                        </div>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium">Nama PIC *</label>
                            <input type="text" value={interviewForm.data.pic_name} onChange={(e) => interviewForm.setData('pic_name', e.target.value)} className={INPUT_CLASS} required />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Catatan HRD</label>
                            <input type="text" value={interviewForm.data.hr_notes} onChange={(e) => interviewForm.setData('hr_notes', e.target.value)} className={INPUT_CLASS} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setInterviewModalOpen(false)} className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold">
                            Batal
                        </button>
                        <button type="submit" disabled={interviewForm.processing} className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800">
                            Kirim Undangan
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Hire & Terbitkan PKWT */}
            <Modal
                open={hireModalOpen}
                onClose={() => setHireModalOpen(false)}
                title="Hire & Terbitkan Kontrak PKWT"
                subtitle={`Kandidat: ${applicant.full_name}`}
            >
                <form onSubmit={submitHire} className="space-y-3.5">
                    <div>
                        <label className="mb-1 block text-xs font-medium">Template PKWT</label>
                        <select value={hireForm.data.pkwt_template_id} onChange={(e) => hireForm.setData('pkwt_template_id', e.target.value)} className={INPUT_CLASS}>
                            {templates.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.code})</option>)}
                        </select>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium">Divisi</label>
                            <select value={hireForm.data.department_id} onChange={(e) => hireForm.setData('department_id', e.target.value)} className={INPUT_CLASS}>
                                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Jabatan</label>
                            <select value={hireForm.data.position_id} onChange={(e) => hireForm.setData('position_id', e.target.value)} className={INPUT_CLASS}>
                                {positions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Gaji Pokok (Rp)</label>
                            <input type="number" value={hireForm.data.base_salary} onChange={(e) => hireForm.setData('base_salary', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} required />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Tunjangan Tetap (Rp)</label>
                            <input type="number" value={hireForm.data.allowance} onChange={(e) => hireForm.setData('allowance', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} required />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Tanggal Mulai</label>
                            <input type="date" value={hireForm.data.start_date} onChange={(e) => hireForm.setData('start_date', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} required />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Tanggal Berakhir</label>
                            <input type="date" value={hireForm.data.end_date} onChange={(e) => hireForm.setData('end_date', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} required />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setHireModalOpen(false)} className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold">
                            Batal
                        </button>
                        <button type="submit" disabled={hireForm.processing} className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800">
                            Terbitkan PKWT (PDF)
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
