import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calculator, FileDown, FileSpreadsheet, Send } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatRupiah } from '@/lib/format';

interface PayslipRow {
    id: number;
    payslip_number: string;
    present_days: number;
    late_count: number;
    base_salary: string | number;
    overtime_pay: string | number;
    reimbursement_pay: string | number;
    gross_salary: string | number;
    bpjs_kesehatan_employee: string | number;
    bpjs_ketenagakerjaan_employee: string | number;
    pph21_amount: string | number;
    cash_advance_deduction: string | number;
    total_deductions: string | number;
    net_salary: string | number;
    is_published: boolean;
    pdf_path?: string | null;
    employee?: {
        employee_code: string;
        full_name: string;
        department?: { name: string };
    };
}

interface PayrollRunDetail {
    id: number;
    period_code: string;
    period_label: string;
    attendance_start_date: string;
    attendance_end_date: string;
    status: string;
    total_employees: number;
    total_gross: string | number;
    total_deductions: string | number;
    total_net: string | number;
    payslips: PayslipRow[];
}

export default function HrPayrollShow({ payrollRun }: { payrollRun: PayrollRunDetail }) {
    const columns: DataTableColumn<PayslipRow>[] = [
        {
            key: 'emp',
            header: 'Karyawan',
            render: (slip) => (
                <div>
                    <p className="font-medium text-slate-900 dark:text-zinc-100">{slip.employee?.full_name}</p>
                    <p className="num-tabular text-[11px] text-slate-500">{slip.payslip_number}</p>
                </div>
            ),
        },
        {
            key: 'attendance',
            header: 'Kehadiran',
            render: (slip) => (
                <span className="num-tabular text-xs">
                    {slip.present_days} hr ({slip.late_count} telat)
                </span>
            ),
        },
        {
            key: 'gross',
            header: 'Bruto',
            render: (slip) => <span className="num-tabular text-xs">{formatRupiah(slip.gross_salary)}</span>,
        },
        {
            key: 'bpjs',
            header: 'BPJS',
            render: (slip) => (
                <span className="num-tabular text-xs">
                    {formatRupiah(Number(slip.bpjs_kesehatan_employee) + Number(slip.bpjs_ketenagakerjaan_employee))}
                </span>
            ),
        },
        {
            key: 'pph21',
            header: 'PPh 21',
            render: (slip) => <span className="num-tabular text-xs">{formatRupiah(slip.pph21_amount)}</span>,
        },
        {
            key: 'kasbon',
            header: 'Kasbon',
            render: (slip) => <span className="num-tabular text-xs">{formatRupiah(slip.cash_advance_deduction)}</span>,
        },
        {
            key: 'net',
            header: 'Net THP',
            render: (slip) => (
                <span className="num-tabular text-xs font-bold text-teal-700 dark:text-teal-400">
                    {formatRupiah(slip.net_salary)}
                </span>
            ),
        },
        {
            key: 'pdf',
            header: 'PDF',
            render: (slip) =>
                slip.pdf_path ? (
                    <a
                        href={`/files/private/payslip/${slip.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                        <FileDown className="h-3.5 w-3.5" /> PDF
                    </a>
                ) : (
                    <span className="text-xs text-slate-400">-</span>
                ),
        },
    ];

    return (
        <AppLayout title={`Payroll ${payrollRun.period_label}`} breadcrumb="Payroll / Detail Periode">
            <Head title={`Payroll ${payrollRun.period_label}`} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/hr/payroll"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 dark:text-zinc-400"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Daftar Payroll
                    </Link>

                    <div className="flex flex-wrap gap-2">
                        {payrollRun.status !== 'paid' && (
                            <button
                                type="button"
                                onClick={() => router.post(`/hr/payroll/${payrollRun.id}/calculate`)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-zinc-800"
                            >
                                <Calculator className="h-3.5 w-3.5" />
                                Hitung Payroll
                            </button>
                        )}
                        {payrollRun.status === 'calculated' && (
                            <button
                                type="button"
                                onClick={() => router.post(`/hr/payroll/${payrollRun.id}/publish`)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800"
                            >
                                <Send className="h-3.5 w-3.5" />
                                Terbitkan Slip Gaji Massal
                            </button>
                        )}
                        <a
                            href={`/hr/payroll/${payrollRun.id}/export`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-teal-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-teal-400"
                        >
                            <FileSpreadsheet className="h-3.5 w-3.5" />
                            Export Excel
                        </a>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-bold">{payrollRun.period_label}</h2>
                            <StatusBadge status={payrollRun.status} />
                        </div>
                        <p className="num-tabular mt-0.5 text-xs text-slate-500">
                            Cut-off: {formatDateId(payrollRun.attendance_start_date)} s.d. {formatDateId(payrollRun.attendance_end_date)} &middot; {payrollRun.total_employees} karyawan
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard label="Total Penerimaan Bruto" value={formatRupiah(payrollRun.total_gross)} />
                    <StatCard label="Total Potongan" value={formatRupiah(payrollRun.total_deductions)} accent="rose" />
                    <StatCard label="Total Take Home Pay" value={formatRupiah(payrollRun.total_net)} accent="teal" />
                </div>

                <DataTable
                    columns={columns}
                    data={payrollRun.payslips}
                    keyExtractor={(slip) => slip.id}
                    toolbar={<h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Rincian Slip Gaji Karyawan</h3>}
                />
            </div>
        </AppLayout>
    );
}
