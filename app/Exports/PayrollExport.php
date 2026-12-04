<?php

namespace App\Exports;

use App\Models\PayrollRun;
use App\Models\Payslip;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithTitle;

class PayrollExport implements FromCollection, ShouldAutoSize, WithHeadings, WithMapping, WithTitle
{
    public function __construct(
        private readonly PayrollRun $payrollRun
    ) {}

    public function collection(): Collection
    {
        return Payslip::query()
            ->with(['employee.department:id,name', 'employee.position:id,name'])
            ->where('payroll_run_id', $this->payrollRun->id)
            ->orderBy('payslip_number')
            ->get();
    }

    public function title(): string
    {
        return "Payroll {$this->payrollRun->period_code}";
    }

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return [
            'No Slip',
            'Kode Karyawan',
            'Nama Karyawan',
            'Divisi',
            'Jabatan',
            'Hadir',
            'Terlambat (x)',
            'Alpha',
            'Gaji Pokok',
            'Tunjangan Tetap',
            'Tunjangan Lain',
            'Upah Lembur',
            'Reimbursement',
            'Total Bruto',
            'Pot. Terlambat',
            'Pot. Alpha',
            'BPJS Kes (Karyawan)',
            'BPJS TK (Karyawan)',
            'PPh 21',
            'Cicilan Kasbon',
            'Potongan Lain',
            'Total Potongan',
            'Gaji Bersih (THP)',
        ];
    }

    /**
     * @param  Payslip  $row
     * @return array<int, mixed>
     */
    public function map($row): array
    {
        return [
            $row->payslip_number,
            $row->employee?->employee_code,
            $row->employee?->full_name,
            $row->employee?->department?->name,
            $row->employee?->position?->name,
            $row->present_days,
            $row->late_count,
            $row->absent_days,
            (float) $row->base_salary,
            (float) $row->fixed_allowance,
            (float) $row->other_allowances,
            (float) $row->overtime_pay,
            (float) $row->reimbursement_pay,
            (float) $row->gross_salary,
            (float) $row->late_deduction,
            (float) $row->absent_deduction,
            (float) $row->bpjs_kesehatan_employee,
            (float) $row->bpjs_ketenagakerjaan_employee,
            (float) $row->pph21_amount,
            (float) $row->cash_advance_deduction,
            (float) $row->other_deductions,
            (float) $row->total_deductions,
            (float) $row->net_salary,
        ];
    }
}
