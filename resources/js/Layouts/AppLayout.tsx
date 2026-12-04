import { Link, router, usePage } from '@inertiajs/react';
import {
    BadgeDollarSign,
    Bell,
    BriefcaseBusiness,
    Building2,
    CalendarCheck2,
    CalendarClock,
    CheckCheck,
    ChevronDown,
    ClipboardCheck,
    Clock,
    DoorOpen,
    FileBadge,
    FileText,
    FolderKanban,
    LayoutDashboard,
    LogOut,
    Megaphone,
    Menu,
    Package,
    Receipt,
    ScrollText,
    Settings,
    ShieldCheck,
    Users,
    Wallet,
    X,
} from 'lucide-react';
import { useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { FlashToast } from '@/components/FlashToast';
import { ThemeToggle } from '@/components/ThemeToggle';
import { formatDateTimeId } from '@/lib/format';
import type { SharedProps } from '@/types/hris';

interface NavItem {
    label: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
}

interface NavGroup {
    title: string;
    items: NavItem[];
}

interface AppLayoutProps {
    title: string;
    breadcrumb?: string;
    children: ReactNode;
}

export function AppLayout({ title, breadcrumb, children }: AppLayoutProps) {
    const { auth, flash, unreadNotificationsCount, recentNotifications } = usePage<SharedProps>().props;
    const { url } = usePage();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const user = auth.user;
    const roles = user?.roles ?? [];
    const isManager = roles.includes('manager') || roles.includes('hr_finance') || roles.includes('super_admin');
    const isHrFinance = roles.includes('hr_finance') || roles.includes('super_admin');
    const isSuperAdmin = roles.includes('super_admin');

    const navGroups: NavGroup[] = [
        {
            title: 'Utama',
            items: [
                { label: 'Beranda', href: '/dashboard', icon: LayoutDashboard },
                { label: 'Pengumuman', href: '/ess/announcements', icon: Megaphone },
            ],
        },
        {
            title: 'Layanan Mandiri',
            items: [
                { label: 'Absensi GPS', href: '/ess/attendance', icon: Clock },
                { label: 'Cuti & Izin', href: '/ess/leaves', icon: CalendarCheck2 },
                { label: 'Lembur', href: '/ess/overtimes', icon: CalendarClock },
                { label: 'Slip Gaji', href: '/ess/payslips', icon: Wallet },
                { label: 'Reimbursement', href: '/ess/reimbursements', icon: Receipt },
                { label: 'Kasbon', href: '/ess/cash-advances', icon: BadgeDollarSign },
                { label: 'Ruang Rapat', href: '/ess/room-bookings', icon: DoorOpen },
                { label: 'Aset Kantor', href: '/ess/assets', icon: Package },
            ],
        },
    ];

    if (isManager) {
        navGroups.push({
            title: 'Manager Divisi',
            items: [
                { label: 'Kehadiran Tim', href: '/manager/team-attendance', icon: Users },
                { label: 'Persetujuan Tim', href: '/manager/approvals', icon: ClipboardCheck },
            ],
        });
    }

    if (isHrFinance) {
        navGroups.push({
            title: 'HR & Finance',
            items: [
                { label: 'Lowongan Kerja', href: '/hr/recruitment/jobs', icon: BriefcaseBusiness },
                { label: 'Pipeline Pelamar', href: '/hr/recruitment/applicants', icon: FolderKanban },
                { label: 'Template PKWT', href: '/hr/pkwt-templates', icon: FileText },
                { label: 'Data Karyawan', href: '/hr/employees', icon: Users },
                { label: 'Rekap Absensi', href: '/hr/attendance', icon: Clock },
                { label: 'Payroll Bulanan', href: '/hr/payroll', icon: Wallet },
                { label: 'Verifikasi Klaim', href: '/hr/reimbursements', icon: Receipt },
                { label: 'Verifikasi Kasbon', href: '/hr/cash-advances', icon: BadgeDollarSign },
                { label: 'Inventaris Aset', href: '/hr/assets', icon: Package },
                { label: 'Surat Resmi', href: '/hr/letters', icon: FileBadge },
                { label: 'Kelola Pengumuman', href: '/hr/announcements', icon: Megaphone },
            ],
        });
    }

    if (isSuperAdmin) {
        navGroups.push({
            title: 'Administrasi Sistem',
            items: [
                { label: 'Master Organisasi', href: '/admin/masters', icon: Building2 },
                { label: 'Kebijakan & BPJS', href: '/admin/policies', icon: Settings },
                { label: 'Manajemen RBAC', href: '/admin/users', icon: ShieldCheck },
                { label: 'Audit Log', href: '/admin/audit-logs', icon: ScrollText },
            ],
        });
    }

    const handleLogout = () => {
        router.post('/logout');
    };

    const markAllRead = () => {
        router.patch('/notifications/read-all', {}, { preserveScroll: true });
    };

    const markRead = (id: string, actionUrl?: string | null) => {
        router.patch(
            `/notifications/${id}/read`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNotifOpen(false);
                    if (actionUrl) {
                        router.visit(actionUrl);
                    }
                },
            }
        );
    };

    const sidebarContent = (
        <div className="flex h-full flex-col bg-white dark:bg-zinc-900">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-zinc-800">
                <Link href="/dashboard" className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-teal-700 dark:bg-teal-500" />
                    <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                        Nusantara HRIS
                    </span>
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 lg:hidden"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {navGroups.map((group) => (
                    <div key={group.title}>
                        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                            {group.title}
                        </p>
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const active =
                                    url === item.href ||
                                    (item.href !== '/dashboard' && url.startsWith(`${item.href}/`)) ||
                                    (item.href !== '/dashboard' && url.startsWith(`${item.href}?`));
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                            active
                                                ? 'bg-teal-50/80 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        <span className="truncate">{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-slate-200 px-3 py-3 dark:border-zinc-800">
                <p className="truncate px-2 text-xs font-medium text-slate-700 dark:text-zinc-300">{user?.name}</p>
                <p className="num-tabular truncate px-2 text-[11px] text-slate-400 dark:text-zinc-500">
                    {user?.employee?.employee_code ?? user?.email}
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
            <FlashToast success={flash?.success} error={flash?.error} />

            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 w-60 transform border-r border-slate-200 transition-transform duration-200 dark:border-zinc-800 lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {sidebarContent}
            </aside>

            <div className="lg:pl-60">
                <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-900/95 sm:px-6">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800 lg:hidden"
                            aria-label="Buka Menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="min-w-0">
                            {breadcrumb && (
                                <p className="truncate text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                                    {breadcrumb}
                                </p>
                            )}
                            <h1 className="truncate text-sm font-semibold text-slate-900 dark:text-zinc-50 sm:text-base">
                                {title}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setNotifOpen((prev) => !prev);
                                    setProfileOpen(false);
                                }}
                                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                aria-label="Notifikasi"
                            >
                                <Bell className="h-4 w-4" />
                                {unreadNotificationsCount > 0 && (
                                    <span className="num-tabular absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-teal-700 px-1 text-[10px] font-semibold text-white">
                                        {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                                    </span>
                                )}
                            </button>

                            {notifOpen && (
                                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-zinc-800">
                                        <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                                            Notifikasi ({unreadNotificationsCount})
                                        </span>
                                        {unreadNotificationsCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={markAllRead}
                                                className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline dark:text-teal-400"
                                            >
                                                <CheckCheck className="h-3 w-3" />
                                                Tandai semua
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-72 space-y-1 overflow-y-auto">
                                        {recentNotifications.length === 0 ? (
                                            <p className="py-6 text-center text-xs text-slate-500 dark:text-zinc-400">
                                                Belum ada notifikasi baru.
                                            </p>
                                        ) : (
                                            recentNotifications.map((notif) => (
                                                <button
                                                    key={notif.id}
                                                    type="button"
                                                    onClick={() => markRead(notif.id, notif.data?.action_url)}
                                                    className={`w-full rounded-lg p-2.5 text-left transition ${
                                                        notif.read_at
                                                            ? 'text-slate-600 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-zinc-800/50'
                                                            : 'bg-teal-50/70 text-slate-900 hover:bg-teal-50 dark:bg-teal-950/40 dark:text-zinc-100'
                                                    }`}
                                                >
                                                    <p className="text-xs font-semibold">{notif.data?.title ?? 'Notifikasi'}</p>
                                                    <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-zinc-400">
                                                        {notif.data?.message}
                                                    </p>
                                                    <p className="num-tabular mt-1 text-[10px] text-slate-400 dark:text-zinc-500">
                                                        {formatDateTimeId(notif.created_at)}
                                                    </p>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <ThemeToggle />

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen((prev) => !prev);
                                    setNotifOpen(false);
                                }}
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-teal-700 text-[11px] font-semibold text-white">
                                    {user?.name?.charAt(0).toUpperCase() ?? 'U'}
                                </span>
                                <span className="hidden max-w-28 truncate sm:inline">{user?.name}</span>
                                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900">
                                    <div className="border-b border-slate-100 px-2.5 py-2 dark:border-zinc-800">
                                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-zinc-100">{user?.name}</p>
                                        <p className="truncate text-[11px] text-slate-500 dark:text-zinc-400">
                                            {user?.employee?.position_name ?? roles[0]}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                        Keluar dari Sistem
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
            </div>
        </div>
    );
}
