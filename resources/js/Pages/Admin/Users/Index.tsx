import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { StatusBadge } from '@/components/StatusBadge';
import type { Paginated } from '@/types/hris';

interface RbacUser {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    roles: Array<{ id: number; name: string }>;
    employee?: { employee_code: string; department?: { name: string } } | null;
}

export default function AdminUsersIndex({
    users,
    roles,
}: {
    users: Paginated<RbacUser>;
    roles: Array<{ id: number; name: string }>;
}) {
    const [selectedRoles, setSelectedRoles] = useState<Record<number, string>>(
        Object.fromEntries(users.data.map((u) => [u.id, u.roles[0]?.name ?? 'employee'])),
    );

    const saveUser = (user: RbacUser, isActive: boolean) => {
        router.put(
            `/admin/users/${user.id}`,
            {
                role: selectedRoles[user.id] ?? user.roles[0]?.name ?? 'employee',
                is_active: isActive,
            },
            { preserveScroll: true },
        );
    };

    const columns: DataTableColumn<RbacUser>[] = [
        {
            key: 'user',
            header: 'Pengguna',
            render: (u) => (
                <div>
                    <div className="font-medium text-slate-900 dark:text-zinc-100">{u.name}</div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">{u.email}</div>
                </div>
            ),
        },
        {
            key: 'employee',
            header: 'Karyawan / Divisi',
            render: (u) =>
                u.employee ? (
                    <div>
                        <div className="num-tabular text-xs font-medium text-slate-800 dark:text-zinc-200">
                            {u.employee.employee_code}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400">
                            {u.employee.department?.name ?? '-'}
                        </div>
                    </div>
                ) : (
                    <span className="text-xs text-slate-400 dark:text-zinc-500">-</span>
                ),
        },
        {
            key: 'role',
            header: 'Role RBAC',
            render: (u) => (
                <select
                    value={selectedRoles[u.id] ?? 'employee'}
                    onChange={(e) => setSelectedRoles({ ...selectedRoles, [u.id]: e.target.value })}
                    className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                    {roles.map((r) => (
                        <option key={r.id} value={r.name}>
                            {r.name}
                        </option>
                    ))}
                </select>
            ),
        },
        {
            key: 'status',
            header: 'Status Akun',
            render: (u) => (
                <StatusBadge
                    status={u.is_active ? 'available' : 'closed'}
                    label={u.is_active ? 'Aktif' : 'Nonaktif'}
                />
            ),
        },
        {
            key: 'actions',
            header: 'Aksi',
            className: 'text-right',
            render: (u) => (
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => saveUser(u, u.is_active)}
                        className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-teal-800"
                    >
                        Simpan Role
                    </button>
                    <button
                        type="button"
                        onClick={() => saveUser(u, !u.is_active)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                        {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                </div>
            ),
        },
    ];

    return (
        <AppLayout title="Manajemen User & RBAC" breadcrumb="Super Admin / User RBAC">
            <Head title="Manajemen User RBAC" />

            <div className="space-y-6">
                <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                        Hak Akses Pengguna Sistem
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">
                        Atur peran RBAC dan status keaktifan akun untuk seluruh pengguna internal.
                    </p>
                </div>

                <DataTable
                    columns={columns}
                    data={users.data}
                    keyExtractor={(row) => row.id}
                    emptyMessage="Tidak ada akun pengguna."
                    footer={<Pagination links={users.links} total={users.total} />}
                />
            </div>
        </AppLayout>
    );
}
