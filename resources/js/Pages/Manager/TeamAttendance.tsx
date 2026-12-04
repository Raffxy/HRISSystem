import { Head, router } from '@inertiajs/react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatTimeShort } from '@/lib/format';
import type { Attendance, Employee } from '@/types/hris';

export default function ManagerTeamAttendance({
    attendances,
    teamMembers,
    selectedDate,
}: {
    attendances: Attendance[];
    teamMembers: Employee[];
    selectedDate: string;
}) {
    const attendanceMap = new Map(attendances.map((a) => [a.employee_id, a]));

    const columns: DataTableColumn<Employee>[] = [
        {
            key: 'code',
            header: 'Kode',
            render: (m) => <span className="num-tabular font-semibold">{m.employee_code}</span>,
        },
        {
            key: 'name',
            header: 'Nama Karyawan',
            render: (m) => <span className="font-medium text-slate-900 dark:text-zinc-100">{m.full_name}</span>,
        },
        {
            key: 'position',
            header: 'Jabatan',
            render: (m) => <span className="text-xs text-slate-500 dark:text-zinc-400">{m.position?.name}</span>,
        },
        {
            key: 'in',
            header: 'Masuk',
            render: (m) => <span className="num-tabular text-xs">{formatTimeShort(attendanceMap.get(m.id)?.clock_in_at)}</span>,
        },
        {
            key: 'out',
            header: 'Keluar',
            render: (m) => <span className="num-tabular text-xs">{formatTimeShort(attendanceMap.get(m.id)?.clock_out_at)}</span>,
        },
        {
            key: 'leave',
            header: 'Sisa Cuti',
            render: (m) => <span className="num-tabular text-xs">{m.annual_leave_quota - m.annual_leave_used} hari</span>,
        },
        {
            key: 'status',
            header: 'Status',
            render: (m) => {
                const rec = attendanceMap.get(m.id);
                return rec ? <StatusBadge status={rec.status} /> : <span className="text-xs text-slate-400">Belum Absen</span>;
            },
        },
    ];

    return (
        <AppLayout title="Kehadiran Anggota Divisi" breadcrumb="Manager / Kehadiran Tim">
            <Head title="Kehadiran Tim" />

            <DataTable
                columns={columns}
                data={teamMembers}
                keyExtractor={(m) => m.id}
                toolbar={
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Monitoring Kehadiran Divisi</h2>
                            <p className="text-xs text-slate-500 dark:text-zinc-400">Menampilkan anggota dalam divisi Anda.</p>
                        </div>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => router.get('/manager/team-attendance', { date: e.target.value }, { preserveState: true })}
                            className="num-tabular h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                        />
                    </div>
                }
            />
        </AppLayout>
    );
}
