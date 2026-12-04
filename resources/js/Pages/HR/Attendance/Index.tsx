import { Head, router } from '@inertiajs/react';
import { FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatTimeShort } from '@/lib/format';
import type { Attendance, Department, Paginated } from '@/types/hris';

export default function HrAttendanceIndex({
    attendances,
    departments,
    filters,
}: {
    attendances: Paginated<Attendance>;
    departments: Department[];
    filters: { start_date: string; end_date: string; department_id?: number | null };
}) {
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);
    const [departmentId, setDepartmentId] = useState(filters.department_id ? String(filters.department_id) : '');

    const applyFilter = () => {
        router.get(
            '/hr/attendance',
            {
                start_date: startDate,
                end_date: endDate,
                department_id: departmentId || undefined,
            },
            { preserveState: true }
        );
    };

    const exportUrl = `/hr/attendance/export?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}&department_id=${encodeURIComponent(departmentId)}`;

    const columns: DataTableColumn<Attendance>[] = [
        {
            key: 'date',
            header: 'Tanggal',
            render: (row) => <span className="num-tabular text-xs">{formatDateId(row.attendance_date)}</span>,
        },
        {
            key: 'employee',
            header: 'Karyawan',
            render: (row) => <span className="font-medium text-slate-900 dark:text-zinc-100">{row.employee?.full_name}</span>,
        },
        {
            key: 'dept',
            header: 'Divisi',
            render: (row) => <span className="text-xs text-slate-500">{row.employee?.department?.name}</span>,
        },
        {
            key: 'in',
            header: 'Masuk',
            render: (row) => <span className="num-tabular text-xs">{formatTimeShort(row.clock_in_at)}</span>,
        },
        {
            key: 'out',
            header: 'Keluar',
            render: (row) => <span className="num-tabular text-xs">{formatTimeShort(row.clock_out_at)}</span>,
        },
        {
            key: 'late',
            header: 'Terlambat',
            render: (row) => (
                <span className="num-tabular text-xs">{row.late_minutes > 0 ? `${row.late_minutes} mnt` : '-'}</span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => <StatusBadge status={row.status} />,
        },
    ];

    return (
        <AppLayout title="Rekap Absensi & Cut-Off" breadcrumb="HR & Finance / Absensi">
            <Head title="Rekap Absensi" />

            <DataTable
                columns={columns}
                data={attendances.data}
                keyExtractor={(row) => row.id}
                toolbar={
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div className="flex flex-wrap gap-2.5">
                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-slate-500">Mulai</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="num-tabular h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-slate-500">Selesai</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="num-tabular h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-slate-500">Divisi</label>
                                <select
                                    value={departmentId}
                                    onChange={(e) => setDepartmentId(e.target.value)}
                                    className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                                >
                                    <option value="">Semua Divisi</option>
                                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <button
                                type="button"
                                onClick={applyFilter}
                                className="h-9 self-end rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-zinc-800"
                            >
                                Tampilkan
                            </button>
                        </div>

                        <a
                            href={exportUrl}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white transition hover:bg-teal-800"
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            Export Excel (.xlsx)
                        </a>
                    </div>
                }
                footer={<Pagination links={attendances.links} total={attendances.total} />}
            />
        </AppLayout>
    );
}
