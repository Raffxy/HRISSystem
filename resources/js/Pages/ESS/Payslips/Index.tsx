import { Head } from '@inertiajs/react';
import { FileDown } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { Pagination } from '@/components/Pagination';
import { AppLayout } from '@/Layouts/AppLayout';
import { formatDateId, formatRupiah } from '@/lib/format';
import type { Paginated } from '@/types/hris';

interface PayslipItem {
    id: number;
    payslip_number: string;
    gross_salary: string | number;
    total_deductions: string | number;
    net_salary: string | number;
    pdf_path?: string | null;
    published_at?: string | null;
    payroll_run?: {
        period_code: string;
        period_label: string;
        payment_date?: string | null;
    };
}

export default function EssPayslipsIndex({ payslips }: { payslips: Paginated<PayslipItem> }) {
    const columns: DataTableColumn<PayslipItem>[] = [
        {
            key: 'number',
            header: 'No. Slip',
            render: (slip) => <span className="num-tabular font-semibold">{slip.payslip_number}</span>,
        },
        {
            key: 'period',
            header: 'Periode',
            render: (slip) => <span>{slip.payroll_run?.period_label}</span>,
        },
        {
            key: 'gross',
            header: 'Bruto',
            render: (slip) => <span className="num-tabular">{formatRupiah(slip.gross_salary)}</span>,
        },
        {
            key: 'deductions',
            header: 'Potongan',
            render: (slip) => <span className="num-tabular text-rose-600 dark:text-rose-400">{formatRupiah(slip.total_deductions)}</span>,
        },
        {
            key: 'net',
            header: 'Take Home Pay',
            render: (slip) => (
                <span className="num-tabular font-bold text-teal-700 dark:text-teal-400">
                    {formatRupiah(slip.net_salary)}
                </span>
            ),
        },
        {
            key: 'published',
            header: 'Tanggal Terbit',
            render: (slip) => <span className="num-tabular text-xs text-slate-500">{formatDateId(slip.published_at)}</span>,
        },
        {
            key: 'download',
            header: 'Dokumen',
            render: (slip) =>
                slip.pdf_path ? (
                    <a
                        href={`/files/private/payslip/${slip.id}?download=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                        <FileDown className="h-3.5 w-3.5" />
                        Unduh PDF
                    </a>
                ) : (
                    <span className="text-xs text-slate-400">Diproses</span>
                ),
        },
    ];

    return (
        <AppLayout title="Slip Gaji Saya" breadcrumb="Layanan Mandiri / Slip Gaji">
            <Head title="Slip Gaji" />

            <DataTable
                columns={columns}
                data={payslips.data}
                keyExtractor={(slip) => slip.id}
                toolbar={<h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">Daftar Slip Gaji Terbit</h2>}
                emptyMessage="Belum ada slip gaji yang diterbitkan."
                footer={<Pagination links={payslips.links} total={payslips.total} />}
            />
        </AppLayout>
    );
}
