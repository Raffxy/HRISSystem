import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Modal } from '@/components/Modal';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatRupiah } from '@/lib/format';
import type { Department, Employee, OfficeLocation, Paginated, Position, WorkSchedule } from '@/types/hris';

const INPUT_CLASS =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950';

export default function HrEmployeesIndex({
    employees,
    departments,
    positions,
    locations,
    schedules,
    filters,
}: {
    employees: Paginated<Employee>;
    departments: Department[];
    positions: Position[];
    locations: OfficeLocation[];
    schedules: WorkSchedule[];
    filters: { department_id?: string; employment_status?: string; search?: string };
}) {
    const [editing, setEditing] = useState<Employee | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');

    const { data, setData, put, processing } = useForm({
        department_id: '',
        position_id: '',
        manager_id: '',
        office_location_id: '',
        work_schedule_id: '',
        employment_status: 'pkwt',
        marital_status: 'TK/0',
        base_salary: '0',
        fixed_allowance: '0',
        annual_leave_quota: '12',
        is_active: true,
    });

    const openEdit = (emp: Employee) => {
        setEditing(emp);
        setData({
            department_id: String(emp.department_id),
            position_id: String(emp.position_id),
            manager_id: emp.manager_id ? String(emp.manager_id) : '',
            office_location_id: emp.office_location_id ? String(emp.office_location_id) : '',
            work_schedule_id: emp.work_schedule_id ? String(emp.work_schedule_id) : '',
            employment_status: emp.employment_status,
            marital_status: emp.marital_status,
            base_salary: String(emp.base_salary),
            fixed_allowance: String(emp.fixed_allowance),
            annual_leave_quota: String(emp.annual_leave_quota),
            is_active: emp.is_active,
        });
    };

    const submitEdit = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) {
            return;
        }
        put(`/hr/employees/${editing.id}`, {
            onSuccess: () => setEditing(null),
        });
    };

    const columns: DataTableColumn<Employee>[] = [
        {
            key: 'code',
            header: 'NIK Karyawan',
            render: (emp) => <span className="num-tabular font-semibold">{emp.employee_code}</span>,
        },
        {
            key: 'name',
            header: 'Nama & Email',
            render: (emp) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{emp.full_name}</p>
                    <p className="text-xs text-slate-500">{emp.email}</p>
                </div>
            ),
        },
        {
            key: 'org',
            header: 'Divisi & Jabatan',
            render: (emp) => (
                <span className="text-xs text-slate-600 dark:text-zinc-300">
                    {emp.department?.name} &middot; {emp.position?.name}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (emp) => <StatusBadge status={emp.is_active ? 'available' : 'closed'} label={emp.employment_status.toUpperCase()} />,
        },
        {
            key: 'salary',
            header: 'Gaji Pokok',
            render: (emp) => <span className="num-tabular text-xs font-semibold">{formatRupiah(emp.base_salary)}</span>,
        },
        {
            key: 'action',
            header: 'Aksi',
            render: (emp) => (
                <button type="button" onClick={() => openEdit(emp)} className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400">
                    Ubah
                </button>
            ),
        },
    ];

    return (
        <AppLayout title="Data Karyawan" breadcrumb="HR & Finance / Karyawan">
            <Head title="Data Karyawan" />

            <DataTable
                columns={columns}
                data={employees.data}
                keyExtractor={(emp) => emp.id}
                toolbar={
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Database Karyawan</h2>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        router.get('/hr/employees', { search: search || undefined });
                                    }
                                }}
                                placeholder="Cari nama / NIK..."
                                className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            <button
                                type="button"
                                onClick={() => router.get('/hr/employees', { search: search || undefined })}
                                className="h-9 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800"
                            >
                                Cari
                            </button>
                        </div>
                    </div>
                }
                footer={<Pagination links={employees.links} total={employees.total} />}
            />

            <Modal
                open={editing !== null}
                onClose={() => setEditing(null)}
                title={`Edit Karyawan: ${editing?.full_name ?? ''}`}
                subtitle={editing?.employee_code}
                maxWidth="2xl"
            >
                <form onSubmit={submitEdit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium">Divisi</label>
                            <select value={data.department_id} onChange={(e) => setData('department_id', e.target.value)} className={INPUT_CLASS}>
                                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Jabatan</label>
                            <select value={data.position_id} onChange={(e) => setData('position_id', e.target.value)} className={INPUT_CLASS}>
                                {positions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Lokasi Kantor</label>
                            <select value={data.office_location_id} onChange={(e) => setData('office_location_id', e.target.value)} className={INPUT_CLASS}>
                                {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Jadwal Kerja</label>
                            <select value={data.work_schedule_id} onChange={(e) => setData('work_schedule_id', e.target.value)} className={INPUT_CLASS}>
                                {schedules.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Status Kerja</label>
                            <select value={data.employment_status} onChange={(e) => setData('employment_status', e.target.value)} className={INPUT_CLASS}>
                                <option value="pkwt">PKWT</option>
                                <option value="pkwtt">PKWTT</option>
                                <option value="probation">Probation</option>
                                <option value="resigned">Resigned</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Status PTKP</label>
                            <select value={data.marital_status} onChange={(e) => setData('marital_status', e.target.value)} className={INPUT_CLASS}>
                                {['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'].map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Gaji Pokok (Rp)</label>
                            <input type="number" value={data.base_salary} onChange={(e) => setData('base_salary', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium">Tunjangan Tetap (Rp)</label>
                            <input type="number" value={data.fixed_allowance} onChange={(e) => setData('fixed_allowance', e.target.value)} className={`num-tabular ${INPUT_CLASS}`} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setEditing(null)} className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold">
                            Batal
                        </button>
                        <button type="submit" disabled={processing} className="h-10 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800">
                            Simpan Perubahan
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
