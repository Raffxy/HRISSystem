<?php

namespace App\Exports;

use App\Models\Attendance;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithTitle;

class AttendanceExport implements FromCollection, ShouldAutoSize, WithHeadings, WithMapping, WithTitle
{
    public function __construct(
        private readonly string $startDate,
        private readonly string $endDate,
        private readonly ?int $departmentId = null,
    ) {}

    public function collection(): Collection
    {
        return Attendance::query()
            ->with(['employee.department:id,name', 'employee.position:id,name', 'officeLocation:id,name'])
            ->whereBetween('attendance_date', [$this->startDate, $this->endDate])
            ->when($this->departmentId, fn ($q) => $q->whereHas('employee', fn ($e) => $e->where('department_id', $this->departmentId)))
            ->orderBy('attendance_date')
            ->orderBy('employee_id')
            ->get();
    }

    public function title(): string
    {
        return 'Rekap Absensi';
    }

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return [
            'Tanggal',
            'Kode Karyawan',
            'Nama Karyawan',
            'Divisi',
            'Jabatan',
            'Lokasi Kantor',
            'Jam Masuk',
            'Jam Keluar',
            'Status',
            'Terlambat (Menit)',
            'Durasi Kerja (Menit)',
            'Jarak Clock-In (m)',
            'IP Clock-In',
        ];
    }

    /**
     * @param  Attendance  $row
     * @return array<int, mixed>
     */
    public function map($row): array
    {
        return [
            $row->attendance_date?->format('Y-m-d'),
            $row->employee?->employee_code,
            $row->employee?->full_name,
            $row->employee?->department?->name,
            $row->employee?->position?->name,
            $row->officeLocation?->name ?? '-',
            $row->clock_in_at?->format('H:i:s') ?? '-',
            $row->clock_out_at?->format('H:i:s') ?? '-',
            $row->status->label(),
            $row->late_minutes,
            $row->work_duration_minutes,
            $row->clock_in_distance_meters ?? '-',
            $row->clock_in_ip ?? '-',
        ];
    }
}
