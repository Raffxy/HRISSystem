import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatRupiah } from '@/lib/format';
import type { Department, Employee, OfficeLocation, Position, WorkSchedule } from '@/types/hris';

interface MastersProps {
    departments: Department[];
    positions: Position[];
    officeLocations: OfficeLocation[];
    workSchedules: WorkSchedule[];
    salaryComponents: Array<{
        id: number;
        code: string;
        name: string;
        type: string;
        calculation_type: string;
        default_amount: string | number;
    }>;
    leaveTypes: Array<{
        id: number;
        code: string;
        name: string;
        deducts_annual_quota: boolean;
        is_paid: boolean;
    }>;
    approvalLines: Array<{
        id: number;
        module: string;
        level: number;
        department?: { name: string };
        employee?: { full_name: string };
        approver?: { full_name: string };
    }>;
    employees: Employee[];
}

const inputCls =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

const TABS: Array<[
    'departments' | 'positions' | 'locations' | 'schedules' | 'components' | 'leaves' | 'approvals',
    string,
]> = [
    ['departments', 'Divisi'],
    ['positions', 'Jabatan'],
    ['locations', 'Lokasi GPS/IP'],
    ['schedules', 'Jam Kerja'],
    ['components', 'Komponen Gaji'],
    ['leaves', 'Jenis Cuti'],
    ['approvals', 'Approval Line'],
];

export default function AdminMastersIndex({
    departments,
    positions,
    officeLocations,
    workSchedules,
    salaryComponents,
    leaveTypes,
    approvalLines,
    employees,
}: MastersProps) {
    const [tab, setTab] = useState<(typeof TABS)[number][0]>('departments');

    const [deptForm, setDeptForm] = useState({ code: '', name: '', head_employee_id: '' });
    const [posForm, setPosForm] = useState({
        department_id: String(departments[0]?.id ?? ''),
        code: '',
        name: '',
        level: 'staff',
    });
    const [locForm, setLocForm] = useState({
        code: '',
        name: '',
        address: '',
        latitude: '-6.224697',
        longitude: '106.809921',
        radius_meters: '150',
    });
    const [schedForm, setSchedForm] = useState({
        code: '',
        name: '',
        clock_in_time: '08:30',
        clock_out_time: '17:30',
        late_tolerance_minutes: '15',
    });
    const [compForm, setCompForm] = useState({
        code: '',
        name: '',
        type: 'allowance',
        calculation_type: 'fixed',
        default_amount: '500000',
    });
    const [leaveForm, setLeaveForm] = useState({
        code: '',
        name: '',
        deducts_annual_quota: true,
        is_paid: true,
        max_days_per_year: '12',
    });
    const [lineForm, setLineForm] = useState({
        department_id: String(departments[0]?.id ?? ''),
        module: 'all',
        approver_employee_id: String(employees[0]?.id ?? ''),
        level: '1',
    });

    return (
        <AppLayout title="Master Organisasi & Lokasi" breadcrumb="Super Admin / Master Data">
            <Head title="Master Data" />

            <div className="space-y-6">
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200/90 bg-white p-1.5 dark:border-zinc-800 dark:bg-zinc-900">
                    {TABS.map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setTab(key)}
                            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                                tab === key
                                    ? 'bg-teal-700 text-white'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    {tab === 'departments' && (
                        <div className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-4">
                                <input
                                    type="text"
                                    placeholder="Kode (mis. ENG)"
                                    value={deptForm.code}
                                    onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="text"
                                    placeholder="Nama Divisi"
                                    value={deptForm.name}
                                    onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                                    className={inputCls}
                                />
                                <select
                                    value={deptForm.head_employee_id}
                                    onChange={(e) =>
                                        setDeptForm({ ...deptForm, head_employee_id: e.target.value })
                                    }
                                    className={inputCls}
                                >
                                    <option value="">-- Kepala Divisi --</option>
                                    {employees.map((e) => (
                                        <option key={e.id} value={e.id}>
                                            {e.full_name}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => router.post('/admin/masters/departments', deptForm)}
                                    className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                                >
                                    Tambah Divisi
                                </button>
                            </div>

                            <ul className="divide-y divide-slate-100 text-sm dark:divide-zinc-800">
                                {departments.map((d) => (
                                    <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <div>
                                            <span className="num-tabular font-semibold text-slate-900 dark:text-zinc-100">
                                                {d.code}
                                            </span>
                                            <span className="mx-2 text-slate-300 dark:text-zinc-700">—</span>
                                            <span className="text-slate-700 dark:text-zinc-300">{d.name}</span>
                                        </div>
                                        <span className="text-xs text-slate-500 dark:text-zinc-400">
                                            Kepala: {d.head_employee?.full_name ?? '-'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {tab === 'positions' && (
                        <div className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-5">
                                <select
                                    value={posForm.department_id}
                                    onChange={(e) => setPosForm({ ...posForm, department_id: e.target.value })}
                                    className={inputCls}
                                >
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    placeholder="Kode"
                                    value={posForm.code}
                                    onChange={(e) => setPosForm({ ...posForm, code: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="text"
                                    placeholder="Nama Jabatan"
                                    value={posForm.name}
                                    onChange={(e) => setPosForm({ ...posForm, name: e.target.value })}
                                    className={inputCls}
                                />
                                <select
                                    value={posForm.level}
                                    onChange={(e) => setPosForm({ ...posForm, level: e.target.value })}
                                    className={inputCls}
                                >
                                    <option value="staff">Staff</option>
                                    <option value="supervisor">Supervisor</option>
                                    <option value="manager">Manager</option>
                                    <option value="head">Head</option>
                                    <option value="director">Director</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() => router.post('/admin/masters/positions', posForm)}
                                    className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                                >
                                    Tambah Jabatan
                                </button>
                            </div>

                            <ul className="divide-y divide-slate-100 text-sm dark:divide-zinc-800">
                                {positions.map((p) => (
                                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <div>
                                            <span className="num-tabular font-semibold text-slate-900 dark:text-zinc-100">
                                                {p.code}
                                            </span>
                                            <span className="mx-2 text-slate-300 dark:text-zinc-700">—</span>
                                            <span className="text-slate-700 dark:text-zinc-300">{p.name}</span>
                                        </div>
                                        <span className="text-xs text-slate-500 dark:text-zinc-400">
                                            {p.department?.name ?? '-'} ({p.level})
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {tab === 'locations' && (
                        <div className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-6">
                                <input
                                    type="text"
                                    placeholder="Kode"
                                    value={locForm.code}
                                    onChange={(e) => setLocForm({ ...locForm, code: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="text"
                                    placeholder="Nama Lokasi"
                                    value={locForm.name}
                                    onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
                                    className={inputCls}
                                />
                                <input
                                    type="text"
                                    placeholder="Alamat"
                                    value={locForm.address}
                                    onChange={(e) => setLocForm({ ...locForm, address: e.target.value })}
                                    className={inputCls}
                                />
                                <input
                                    type="text"
                                    placeholder="Latitude"
                                    value={locForm.latitude}
                                    onChange={(e) => setLocForm({ ...locForm, latitude: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="text"
                                    placeholder="Longitude"
                                    value={locForm.longitude}
                                    onChange={(e) => setLocForm({ ...locForm, longitude: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <button
                                    type="button"
                                    onClick={() => router.post('/admin/masters/office-locations', locForm)}
                                    className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                                >
                                    Tambah
                                </button>
                            </div>

                            <ul className="divide-y divide-slate-100 text-sm dark:divide-zinc-800">
                                {officeLocations.map((l) => (
                                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <div>
                                            <span className="num-tabular font-semibold text-slate-900 dark:text-zinc-100">
                                                {l.code}
                                            </span>
                                            <span className="mx-2 text-slate-300 dark:text-zinc-700">—</span>
                                            <span className="text-slate-700 dark:text-zinc-300">{l.name}</span>
                                        </div>
                                        <span className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                                            Radius {l.radius_meters} m ({l.latitude}, {l.longitude})
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {tab === 'schedules' && (
                        <div className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-6">
                                <input
                                    type="text"
                                    placeholder="Kode"
                                    value={schedForm.code}
                                    onChange={(e) => setSchedForm({ ...schedForm, code: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="text"
                                    placeholder="Nama Shift"
                                    value={schedForm.name}
                                    onChange={(e) => setSchedForm({ ...schedForm, name: e.target.value })}
                                    className={inputCls}
                                />
                                <input
                                    type="time"
                                    value={schedForm.clock_in_time}
                                    onChange={(e) =>
                                        setSchedForm({ ...schedForm, clock_in_time: e.target.value })
                                    }
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="time"
                                    value={schedForm.clock_out_time}
                                    onChange={(e) =>
                                        setSchedForm({ ...schedForm, clock_out_time: e.target.value })
                                    }
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="number"
                                    placeholder="Toleransi (mnt)"
                                    value={schedForm.late_tolerance_minutes}
                                    onChange={(e) =>
                                        setSchedForm({ ...schedForm, late_tolerance_minutes: e.target.value })
                                    }
                                    className={`${inputCls} num-tabular`}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.post('/admin/masters/work-schedules', {
                                            ...schedForm,
                                            work_days: [1, 2, 3, 4, 5],
                                        })
                                    }
                                    className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                                >
                                    Tambah
                                </button>
                            </div>

                            <ul className="divide-y divide-slate-100 text-sm dark:divide-zinc-800">
                                {workSchedules.map((w) => (
                                    <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <div>
                                            <span className="num-tabular font-semibold text-slate-900 dark:text-zinc-100">
                                                {w.code}
                                            </span>
                                            <span className="mx-2 text-slate-300 dark:text-zinc-700">—</span>
                                            <span className="text-slate-700 dark:text-zinc-300">{w.name}</span>
                                        </div>
                                        <span className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                                            {w.clock_in_time} – {w.clock_out_time} (Toleransi {w.late_tolerance_minutes} mnt)
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {tab === 'components' && (
                        <div className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-6">
                                <input
                                    type="text"
                                    placeholder="Kode"
                                    value={compForm.code}
                                    onChange={(e) => setCompForm({ ...compForm, code: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="text"
                                    placeholder="Nama Komponen"
                                    value={compForm.name}
                                    onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
                                    className={inputCls}
                                />
                                <select
                                    value={compForm.type}
                                    onChange={(e) => setCompForm({ ...compForm, type: e.target.value })}
                                    className={inputCls}
                                >
                                    <option value="allowance">Tunjangan</option>
                                    <option value="deduction">Potongan</option>
                                </select>
                                <select
                                    value={compForm.calculation_type}
                                    onChange={(e) =>
                                        setCompForm({ ...compForm, calculation_type: e.target.value })
                                    }
                                    className={inputCls}
                                >
                                    <option value="fixed">Tetap</option>
                                    <option value="percentage_base">% Gaji Pokok</option>
                                    <option value="per_attendance">Per Kehadiran</option>
                                </select>
                                <input
                                    type="number"
                                    placeholder="Default (Rp)"
                                    value={compForm.default_amount}
                                    onChange={(e) =>
                                        setCompForm({ ...compForm, default_amount: e.target.value })
                                    }
                                    className={`${inputCls} num-tabular`}
                                />
                                <button
                                    type="button"
                                    onClick={() => router.post('/admin/masters/salary-components', compForm)}
                                    className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                                >
                                    Tambah
                                </button>
                            </div>

                            <ul className="divide-y divide-slate-100 text-sm dark:divide-zinc-800">
                                {salaryComponents.map((c) => (
                                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <div>
                                            <span className="num-tabular font-semibold text-slate-900 dark:text-zinc-100">
                                                {c.code}
                                            </span>
                                            <span className="mx-2 text-slate-300 dark:text-zinc-700">—</span>
                                            <span className="text-slate-700 dark:text-zinc-300">{c.name}</span>
                                        </div>
                                        <span className="num-tabular text-xs text-slate-500 dark:text-zinc-400">
                                            {c.type === 'allowance' ? 'Tunjangan' : 'Potongan'} • {c.calculation_type} •{' '}
                                            {formatRupiah(Number(c.default_amount))}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {tab === 'leaves' && (
                        <div className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-4">
                                <input
                                    type="text"
                                    placeholder="Kode (CUTI_KHUSUS)"
                                    value={leaveForm.code}
                                    onChange={(e) => setLeaveForm({ ...leaveForm, code: e.target.value })}
                                    className={`${inputCls} num-tabular`}
                                />
                                <input
                                    type="text"
                                    placeholder="Nama Jenis Cuti"
                                    value={leaveForm.name}
                                    onChange={(e) => setLeaveForm({ ...leaveForm, name: e.target.value })}
                                    className={inputCls}
                                />
                                <input
                                    type="number"
                                    placeholder="Maks/Tahun"
                                    value={leaveForm.max_days_per_year}
                                    onChange={(e) =>
                                        setLeaveForm({ ...leaveForm, max_days_per_year: e.target.value })
                                    }
                                    className={`${inputCls} num-tabular`}
                                />
                                <button
                                    type="button"
                                    onClick={() => router.post('/admin/masters/leave-types', leaveForm)}
                                    className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                                >
                                    Tambah Jenis Cuti
                                </button>
                            </div>

                            <ul className="divide-y divide-slate-100 text-sm dark:divide-zinc-800">
                                {leaveTypes.map((lt) => (
                                    <li key={lt.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <div>
                                            <span className="num-tabular font-semibold text-slate-900 dark:text-zinc-100">
                                                {lt.code}
                                            </span>
                                            <span className="mx-2 text-slate-300 dark:text-zinc-700">—</span>
                                            <span className="text-slate-700 dark:text-zinc-300">{lt.name}</span>
                                        </div>
                                        <span className="text-xs text-slate-500 dark:text-zinc-400">
                                            {lt.deducts_annual_quota ? 'Potong Kuota Tahunan' : 'Tidak Potong Kuota'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {tab === 'approvals' && (
                        <div className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-4">
                                <select
                                    value={lineForm.department_id}
                                    onChange={(e) => setLineForm({ ...lineForm, department_id: e.target.value })}
                                    className={inputCls}
                                >
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={lineForm.module}
                                    onChange={(e) => setLineForm({ ...lineForm, module: e.target.value })}
                                    className={inputCls}
                                >
                                    <option value="all">Semua Modul</option>
                                    <option value="leave">Cuti &amp; Izin</option>
                                    <option value="overtime">Lembur</option>
                                </select>
                                <select
                                    value={lineForm.approver_employee_id}
                                    onChange={(e) =>
                                        setLineForm({ ...lineForm, approver_employee_id: e.target.value })
                                    }
                                    className={inputCls}
                                >
                                    {employees.map((e) => (
                                        <option key={e.id} value={e.id}>
                                            {e.full_name}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => router.post('/admin/masters/approval-lines', lineForm)}
                                    className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800"
                                >
                                    Tambah Approval Line
                                </button>
                            </div>

                            <ul className="divide-y divide-slate-100 text-sm dark:divide-zinc-800">
                                {approvalLines.map((al) => (
                                    <li key={al.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <span className="text-slate-700 dark:text-zinc-300">
                                            Divisi:{' '}
                                            <strong className="font-semibold text-slate-900 dark:text-zinc-100">
                                                {al.department?.name ?? 'Semua'}
                                            </strong>{' '}
                                            • Modul: {al.module} (Level{' '}
                                            <span className="num-tabular">{al.level}</span>)
                                        </span>
                                        <span className="text-xs font-medium text-teal-700 dark:text-teal-400">
                                            Approver: {al.approver?.full_name ?? '-'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
