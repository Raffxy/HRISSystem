interface StatusBadgeProps {
    status: string;
    label?: string;
}

const EMERALD =
    'border-emerald-200 bg-emerald-50/80 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300';
const AMBER =
    'border-amber-200 bg-amber-50/80 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300';
const ROSE =
    'border-rose-200 bg-rose-50/80 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300';
const SKY =
    'border-sky-200 bg-sky-50/80 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300';
const SLATE =
    'border-slate-200 bg-slate-100/80 text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';

const STATUS_MAP: Record<string, { label: string; style: string }> = {
    published: { label: 'Dipublikasikan', style: EMERALD },
    draft: { label: 'Draf', style: SLATE },
    closed: { label: 'Ditutup', style: ROSE },
    applied: { label: 'Lamaran Masuk', style: SKY },
    screening: { label: 'Seleksi Berkas', style: SKY },
    interview_hr: { label: 'Interview HRD', style: AMBER },
    interview_user: { label: 'Interview User', style: AMBER },
    technical_test: { label: 'Tes Teknis', style: SKY },
    offering: { label: 'Offering', style: EMERALD },
    hired: { label: 'Diterima (PKWT)', style: EMERALD },
    rejected: { label: 'Ditolak', style: ROSE },
    withdrawn: { label: 'Mengundurkan Diri', style: SLATE },
    pending: { label: 'Menunggu', style: AMBER },
    confirmed: { label: 'Dikonfirmasi', style: EMERALD },
    reschedule_requested: { label: 'Ajukan Reschedule', style: AMBER },
    cancelled: { label: 'Dibatalkan', style: SLATE },
    accepted: { label: 'Disetujui', style: EMERALD },
    declined: { label: 'Ditolak', style: ROSE },
    approved: { label: 'Disetujui', style: EMERALD },
    disbursed: { label: 'Dicairkan', style: SKY },
    settled: { label: 'Lunas', style: EMERALD },
    paid: { label: 'Dibayarkan', style: EMERALD },
    calculated: { label: 'Sudah Dihitung', style: SKY },
    present: { label: 'Hadir', style: EMERALD },
    late: { label: 'Terlambat', style: AMBER },
    half_day: { label: 'Setengah Hari', style: AMBER },
    leave: { label: 'Cuti', style: SKY },
    sick: { label: 'Sakit', style: SKY },
    permit: { label: 'Izin', style: SKY },
    absent: { label: 'Alpha', style: ROSE },
    holiday: { label: 'Hari Libur', style: SLATE },
    available: { label: 'Tersedia', style: EMERALD },
    borrowed: { label: 'Dipinjam', style: AMBER },
    returned: { label: 'Dikembalikan', style: SLATE },
    maintenance: { label: 'Perawatan', style: AMBER },
    retired: { label: 'Nonaktif', style: SLATE },
    ready: { label: 'PDF Siap', style: EMERALD },
    generating: { label: 'Memproses PDF', style: AMBER },
    failed: { label: 'Gagal', style: ROSE },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
    const meta = STATUS_MAP[status] ?? { label: label ?? status, style: SLATE };

    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.style}`}>
            {label ?? meta.label}
        </span>
    );
}
