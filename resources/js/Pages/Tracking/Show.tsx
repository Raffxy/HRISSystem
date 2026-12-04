import { Head, router } from '@inertiajs/react';
import { Check, ExternalLink, FileDown, MapPin, ShieldCheck, Video } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { PublicLayout } from '@/Layouts/PublicLayout';
import { formatDateId, formatDateTimeId, formatRupiah } from '@/lib/format';
import type { Interview, PkwtContract } from '@/types/hris';

interface TrackingShowProps {
    applicant: {
        application_code: string;
        full_name: string;
        email: string;
        masked_nik: string;
        masked_phone: string;
        last_education: string;
        stage: string;
        stage_label: string;
        applied_at?: string | null;
        hired_at?: string | null;
        converted_at?: string | null;
        job_posting: {
            title?: string;
            slug?: string;
            department?: string;
            position?: string;
        };
    };
    interviews: Interview[];
    pkwt_contract: PkwtContract | null;
    tracking_token: string;
}

const PIPELINE_STEPS = [
    { key: 'applied', label: 'Lamaran Masuk', stages: ['applied'] },
    { key: 'screening', label: 'Seleksi Berkas', stages: ['screening'] },
    { key: 'interview', label: 'Interview & Tes', stages: ['interview_hr', 'interview_user', 'technical_test'] },
    { key: 'offering', label: 'Offering', stages: ['offering'] },
    { key: 'hired', label: 'Diterima (PKWT)', stages: ['hired'] },
];

function getStepIndex(stage: string): number {
    const idx = PIPELINE_STEPS.findIndex((s) => s.stages.includes(stage));
    return idx === -1 ? 0 : idx;
}

export default function TrackingShow({ applicant, interviews, pkwt_contract, tracking_token }: TrackingShowProps) {
    const [rescheduleId, setRescheduleId] = useState<number | null>(null);
    const [rescheduleReason, setRescheduleReason] = useState('');
    const [signedName, setSignedName] = useState(applicant.full_name);
    const [pkwtNotes, setPkwtNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const isTerminatedStage = applicant.stage === 'rejected' || applicant.stage === 'withdrawn';
    const currentStepIdx = getStepIndex(applicant.stage);

    const handleConfirmInterview = (interviewId: number) => {
        setSubmitting(true);
        router.patch(
            `/tracking/${tracking_token}/interviews/${interviewId}`,
            { candidate_response: 'confirmed' },
            { onFinish: () => setSubmitting(false), preserveScroll: true }
        );
    };

    const handleRescheduleSubmit = (interviewId: number) => {
        setSubmitting(true);
        router.patch(
            `/tracking/${tracking_token}/interviews/${interviewId}`,
            { candidate_response: 'reschedule_requested', candidate_notes: rescheduleReason },
            {
                onSuccess: () => {
                    setRescheduleId(null);
                    setRescheduleReason('');
                },
                onFinish: () => setSubmitting(false),
                preserveScroll: true,
            }
        );
    };

    const handlePkwtDecision = (decision: 'accepted' | 'declined') => {
        if (!pkwt_contract) {
            return;
        }
        setSubmitting(true);
        router.post(
            `/tracking/${tracking_token}/pkwt/${pkwt_contract.id}/respond`,
            {
                decision,
                signed_name: decision === 'accepted' ? signedName : undefined,
                notes: pkwtNotes || undefined,
            },
            { onFinish: () => setSubmitting(false), preserveScroll: true }
        );
    };

    return (
        <PublicLayout>
            <Head title={`Tracking Lamaran ${applicant.application_code}`} />

            <div className="space-y-6">
                {/* Header Identitas Kandidat */}
                <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="num-tabular rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                                    {applicant.application_code}
                                </span>
                                <StatusBadge status={applicant.stage} label={applicant.stage_label} />
                            </div>
                            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                                {applicant.full_name}
                            </h1>
                            <p className="mt-0.5 text-sm text-slate-600 dark:text-zinc-400">
                                Posisi: <strong className="text-slate-900 dark:text-zinc-200">{applicant.job_posting.title}</strong> ({applicant.job_posting.department})
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950">
                            <p className="flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-400">
                                <ShieldCheck className="h-4 w-4" />
                                Data Sensitif Disensor
                            </p>
                            <p className="num-tabular mt-1.5 text-slate-600 dark:text-zinc-300">NIK: {applicant.masked_nik}</p>
                            <p className="num-tabular text-slate-600 dark:text-zinc-300">HP: {applicant.masked_phone}</p>
                        </div>
                    </div>

                    <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-zinc-800 dark:text-zinc-400 sm:grid-cols-3">
                        <p>
                            Email: <strong className="text-slate-800 dark:text-zinc-200">{applicant.email}</strong>
                        </p>
                        <p>
                            Pendidikan: <strong className="text-slate-800 dark:text-zinc-200">{applicant.last_education}</strong>
                        </p>
                        <p>
                            Tanggal Melamar:{' '}
                            <strong className="num-tabular text-slate-800 dark:text-zinc-200">{formatDateTimeId(applicant.applied_at)}</strong>
                        </p>
                    </div>

                    {/* Horizontal Stepper */}
                    <div className="mt-6 border-t border-slate-100 pt-5 dark:border-zinc-800">
                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                            Progres Tahapan Seleksi
                        </p>
                        {isTerminatedStage ? (
                            <div className="rounded-lg border border-rose-200 bg-rose-50/60 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-300">
                                Status lamaran saat ini: <strong>{applicant.stage_label}</strong>.
                            </div>
                        ) : (
                            <ol className="grid gap-3 sm:grid-cols-5">
                                {PIPELINE_STEPS.map((step, index) => {
                                    const completed = index < currentStepIdx || (applicant.stage === 'hired' && index === 4);
                                    const active = index === currentStepIdx && applicant.stage !== 'hired';
                                    return (
                                        <li key={step.key} className="flex items-center gap-2.5">
                                            <span
                                                className={`num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                                                    completed
                                                        ? 'border-teal-700 bg-teal-700 text-white'
                                                        : active
                                                        ? 'border-teal-700 bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                                                        : 'border-slate-200 bg-white text-slate-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-500'
                                                }`}
                                            >
                                                {completed ? <Check className="h-3.5 w-3.5" /> : index + 1}
                                            </span>
                                            <span
                                                className={`text-xs font-medium ${
                                                    completed || active
                                                        ? 'text-slate-900 dark:text-zinc-100'
                                                        : 'text-slate-400 dark:text-zinc-500'
                                                }`}
                                            >
                                                {step.label}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </div>
                </section>

                {/* Kartu Jadwal Interview */}
                <section className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                        Jadwal Pemanggilan Interview
                    </h2>

                    {interviews.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                            Belum ada jadwal interview yang diterbitkan oleh tim HRD.
                        </p>
                    ) : (
                        <div className="mt-4 space-y-4">
                            {interviews.map((interview) => (
                                <div
                                    key={interview.id}
                                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
                                                    {interview.stage_name}
                                                </h3>
                                                <StatusBadge status={interview.candidate_response} label={interview.candidate_response_label} />
                                            </div>
                                            <p className="num-tabular mt-1.5 text-sm font-medium text-slate-700 dark:text-zinc-300">
                                                {formatDateTimeId(interview.scheduled_at)} ({interview.duration_minutes} menit)
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                                                PIC: {interview.pic_name} {interview.pic_phone ? <span className="num-tabular">({interview.pic_phone})</span> : ''}
                                            </p>
                                            {interview.location_address && (
                                                <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
                                                    Lokasi: {interview.location_address}
                                                </p>
                                            )}
                                            {interview.hr_notes && (
                                                <p className="mt-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                                                    Catatan HRD: {interview.hr_notes}
                                                </p>
                                            )}
                                            {interview.candidate_notes && (
                                                <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                                                    Catatan Anda: {interview.candidate_notes}
                                                </p>
                                            )}
                                        </div>

                                        <a
                                            href={interview.meeting_or_maps_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-teal-700 transition hover:border-teal-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-teal-400"
                                        >
                                            {interview.method === 'offline' ? <MapPin className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
                                            {interview.method === 'offline' ? 'Buka Google Maps' : 'Buka Link Meeting'}
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    </div>

                                    {interview.candidate_response !== 'cancelled' && (
                                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3 dark:border-zinc-800">
                                            <button
                                                type="button"
                                                disabled={submitting || interview.candidate_response === 'confirmed'}
                                                onClick={() => handleConfirmInterview(interview.id)}
                                                className="h-9 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
                                            >
                                                Konfirmasi Hadir
                                            </button>
                                            <button
                                                type="button"
                                                disabled={submitting}
                                                onClick={() => setRescheduleId(rescheduleId === interview.id ? null : interview.id)}
                                                className="h-9 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                                            >
                                                Ajukan Reschedule
                                            </button>
                                        </div>
                                    )}

                                    {rescheduleId === interview.id && (
                                        <div className="mt-3 space-y-2.5 rounded-lg border border-amber-200 bg-white p-3.5 dark:border-amber-800/60 dark:bg-zinc-900">
                                            <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                                Alasan &amp; Usulan Jadwal Pengganti *
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={rescheduleReason}
                                                onChange={(e) => setRescheduleReason(e.target.value)}
                                                placeholder="Tuliskan alasan dan ketersediaan waktu Anda..."
                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                            />
                                            <button
                                                type="button"
                                                disabled={submitting || !rescheduleReason.trim()}
                                                onClick={() => handleRescheduleSubmit(interview.id)}
                                                className="h-9 rounded-lg bg-amber-600 px-3.5 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
                                            >
                                                Kirim Pengajuan Reschedule
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Panel Kontrak PKWT */}
                {pkwt_contract && (
                    <section className="rounded-xl border border-teal-700/30 bg-white p-6 dark:border-teal-800/60 dark:bg-zinc-900">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                                    Penawaran Kontrak Kerja (PKWT)
                                </h2>
                                <p className="num-tabular mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                                    Nomor Surat: {pkwt_contract.contract_number}
                                </p>
                            </div>
                            <StatusBadge status={pkwt_contract.candidate_status} label={pkwt_contract.candidate_status_label} />
                        </div>

                        <div className="mt-4 grid gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <p className="text-xs text-slate-500 dark:text-zinc-400">Jabatan / Divisi</p>
                                <p className="mt-0.5 font-semibold text-slate-900 dark:text-zinc-100">
                                    {typeof pkwt_contract.position === 'string' ? pkwt_contract.position : pkwt_contract.position?.name} &middot;{' '}
                                    {typeof pkwt_contract.department === 'string' ? pkwt_contract.department : pkwt_contract.department?.name}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 dark:text-zinc-400">Periode Kontrak</p>
                                <p className="num-tabular mt-0.5 font-semibold text-slate-900 dark:text-zinc-100">
                                    {formatDateId(pkwt_contract.start_date)} s.d. {formatDateId(pkwt_contract.end_date)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 dark:text-zinc-400">Gaji Pokok</p>
                                <p className="num-tabular mt-0.5 font-semibold text-teal-700 dark:text-teal-400">
                                    {formatRupiah(pkwt_contract.base_salary)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 dark:text-zinc-400">Tunjangan Tetap</p>
                                <p className="num-tabular mt-0.5 font-semibold text-slate-900 dark:text-zinc-100">
                                    {formatRupiah(pkwt_contract.allowance)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4">
                            {pkwt_contract.pdf_ready && pkwt_contract.download_url ? (
                                <a
                                    href={pkwt_contract.download_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-teal-700 px-3.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-50 dark:border-teal-500 dark:text-teal-300 dark:hover:bg-teal-950/40"
                                >
                                    <FileDown className="h-4 w-4" />
                                    Unduh Dokumen PKWT (PDF)
                                </a>
                            ) : (
                                <span className="text-xs text-amber-600 dark:text-amber-400">
                                    Dokumen PDF sedang diproses oleh antrean server...
                                </span>
                            )}
                        </div>

                        {pkwt_contract.candidate_status === 'pending' && (
                            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 dark:border-zinc-800">
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                                    Persetujuan Kontrak PKWT
                                </h3>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                            Nama Lengkap (Tanda Tangan Persetujuan) *
                                        </label>
                                        <input
                                            type="text"
                                            value={signedName}
                                            onChange={(e) => setSignedName(e.target.value)}
                                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
                                            Catatan (Wajib jika menolak)
                                        </label>
                                        <input
                                            type="text"
                                            value={pkwtNotes}
                                            onChange={(e) => setPkwtNotes(e.target.value)}
                                            placeholder="Catatan tambahan..."
                                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2.5">
                                    <button
                                        type="button"
                                        disabled={submitting || !signedName.trim()}
                                        onClick={() => handlePkwtDecision('accepted')}
                                        className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
                                    >
                                        Setujui PKWT &amp; Aktifkan Akun Karyawan
                                    </button>
                                    <button
                                        type="button"
                                        disabled={submitting || !pkwtNotes.trim()}
                                        onClick={() => handlePkwtDecision('declined')}
                                        className="h-10 rounded-lg border border-rose-300 px-4 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-800 dark:text-rose-300"
                                    >
                                        Tolak Penawaran
                                    </button>
                                </div>
                            </div>
                        )}

                        {pkwt_contract.candidate_status === 'accepted' && applicant.converted_at && (
                            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200">
                                Kontrak telah disetujui atas nama <strong>{pkwt_contract.candidate_signed_name}</strong>. Akun karyawan Anda aktif dan detail login telah dikirim ke <strong>{applicant.email}</strong>.
                            </div>
                        )}
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
