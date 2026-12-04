<?php

namespace Tests\Feature;

use App\Enums\ApprovalStatus;
use App\Enums\AssetStatus;
use App\Enums\AttendanceStatus;
use App\Enums\PayrollRunStatus;
use App\Jobs\GeneratePayslipPdfJob;
use App\Models\Asset;
use App\Models\AssetLoan;
use App\Models\Attendance;
use App\Models\CashAdvance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\MeetingRoom;
use App\Models\OfficeLocation;
use App\Models\OfficialLetter;
use App\Models\OvertimeRequest;
use App\Models\PayrollRun;
use App\Models\Payslip;
use App\Models\Reimbursement;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase4CoreHrPayrollGaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        config(['inertia.testing.ensure_pages_exist' => false]);
        $this->withoutVite();
    }

    public function test_gps_haversine_attendance_clock_in_and_out(): void
    {
        $staff = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $hq = OfficeLocation::query()->where('code', 'HQ-JKT')->firstOrFail();

        // Outside radius (> 150 m) must be rejected
        $this->actingAs($staff)->post('/ess/attendance/clock-in', [
            'latitude' => -6.175392,
            'longitude' => 106.827153,
        ])->assertSessionHasErrors('latitude');

        // Inside radius succeeds
        $this->actingAs($staff)->post('/ess/attendance/clock-in', [
            'latitude' => (float) $hq->latitude,
            'longitude' => (float) $hq->longitude,
        ])->assertRedirect();

        $this->assertTrue(
            Attendance::query()
                ->where('employee_id', $staff->employee->id)
                ->whereDate('attendance_date', now('Asia/Jakarta')->toDateString())
                ->exists()
        );

        // Duplicate clock-in fails
        $this->actingAs($staff)->post('/ess/attendance/clock-in', [
            'latitude' => (float) $hq->latitude,
            'longitude' => (float) $hq->longitude,
        ])->assertSessionHasErrors('attendance');

        // Clock-out succeeds
        $this->actingAs($staff)->post('/ess/attendance/clock-out', [
            'latitude' => (float) $hq->latitude,
            'longitude' => (float) $hq->longitude,
        ])->assertRedirect();
    }

    public function test_leave_and_overtime_approval_updates_quota_calendar_and_blocks_cross_department(): void
    {
        $staffIt = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $staffOps = User::query()->where('email', 'staff.ops@hris.local')->firstOrFail();
        $managerIt = User::query()->where('email', 'manager.it@hris.local')->firstOrFail();
        $annualType = LeaveType::query()->where('code', 'CUTI_TAHUNAN')->firstOrFail();

        $this->actingAs($staffIt)->post('/ess/leaves', [
            'leave_type_id' => $annualType->id,
            'start_date' => '2026-12-07',
            'end_date' => '2026-12-08',
            'reason' => 'Acara keluarga di luar kota',
        ])->assertRedirect();

        $leaveIt = LeaveRequest::query()->where('employee_id', $staffIt->employee->id)->firstOrFail();
        $this->assertSame(2, $leaveIt->total_days);

        // Manager IT approves IT staff leave
        $this->actingAs($managerIt)->patch("/manager/approvals/leaves/{$leaveIt->id}", [
            'decision' => 'approved',
        ])->assertRedirect();

        $leaveIt->refresh();
        $this->assertSame(ApprovalStatus::Approved, $leaveIt->status);
        $this->assertSame(2, $staffIt->employee->fresh()->annual_leave_used);

        // Attendance calendar rows auto-created for both leave dates
        $this->assertTrue(
            Attendance::query()
                ->where('employee_id', $staffIt->employee->id)
                ->whereDate('attendance_date', '2026-12-07')
                ->where('status', AttendanceStatus::Leave)
                ->exists()
        );
        $this->assertTrue(
            Attendance::query()
                ->where('employee_id', $staffIt->employee->id)
                ->whereDate('attendance_date', '2026-12-08')
                ->where('status', AttendanceStatus::Leave)
                ->exists()
        );

        // Cross-department OPS leave cannot be approved by IT Manager
        $leaveOps = LeaveRequest::query()->create([
            'employee_id' => $staffOps->employee->id,
            'leave_type_id' => $annualType->id,
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'total_days' => 1,
            'reason' => 'Keperluan pribadi',
        ]);

        $this->actingAs($managerIt)->patch("/manager/approvals/leaves/{$leaveOps->id}", [
            'decision' => 'approved',
        ])->assertForbidden();

        // Overtime submission & approval calculates overtime_pay
        $this->actingAs($staffIt)->post('/ess/overtimes', [
            'overtime_date' => '2026-11-26',
            'start_time' => '18:00',
            'end_time' => '20:00',
            'reason' => 'Rilis hotfix produksi',
        ])->assertRedirect();

        $overtime = OvertimeRequest::query()->where('employee_id', $staffIt->employee->id)->firstOrFail();
        $this->actingAs($managerIt)->patch("/manager/approvals/overtimes/{$overtime->id}", [
            'decision' => 'approved',
        ])->assertRedirect();

        $overtime->refresh();
        $this->assertSame(ApprovalStatus::Approved, $overtime->status);
        $this->assertGreaterThan(0, (float) $overtime->overtime_pay);
    }

    public function test_payroll_calculates_components_bpjs_pph21_kasbon_and_generates_pdf_and_excel(): void
    {
        Storage::fake('local');
        Queue::fake([GeneratePayslipPdfJob::class]);

        $staff = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $hr = User::query()->where('email', 'hr@hris.local')->firstOrFail();
        $manager = User::query()->where('email', 'manager.it@hris.local')->firstOrFail();

        // Approved overtime in payroll period
        $this->actingAs($staff)->post('/ess/overtimes', [
            'overtime_date' => '2026-11-18',
            'start_time' => '18:00',
            'end_time' => '20:00',
            'reason' => 'Maintenance server',
        ])->assertRedirect();
        $overtime = OvertimeRequest::query()->firstOrFail();
        $this->actingAs($manager)->patch("/manager/approvals/overtimes/{$overtime->id}", ['decision' => 'approved']);

        // Approved reimbursement
        $this->actingAs($staff)->post('/ess/reimbursements', [
            'category' => 'transport',
            'title' => 'Transportasi Klien',
            'claim_date' => '2026-11-18',
            'amount' => 150000,
            'receipt' => UploadedFile::fake()->create('struk.pdf', 100, 'application/pdf'),
        ])->assertRedirect();
        $reimbursement = Reimbursement::query()->firstOrFail();
        $this->actingAs($hr)->patch("/hr/reimbursements/{$reimbursement->id}/verify", ['decision' => 'approved']);

        // Disbursed cash advance starting 2026-11
        $this->actingAs($staff)->post('/ess/cash-advances', [
            'amount' => 1200000,
            'installment_months' => 3,
            'reason' => 'Biaya darurat',
            'start_deduction_period' => '2026-11',
        ])->assertRedirect();
        $cashAdvance = CashAdvance::query()->firstOrFail();
        $this->actingAs($hr)->patch("/hr/cash-advances/{$cashAdvance->id}/verify", ['decision' => 'disbursed']);
        $this->assertCount(3, $cashAdvance->installments);

        // Create, calculate, and publish PayrollRun
        $this->actingAs($hr)->post('/hr/payroll', [
            'period_code' => '2026-11',
            'period_label' => 'November 2026',
            'attendance_start_date' => '2026-10-26',
            'attendance_end_date' => '2026-11-25',
        ])->assertRedirect();

        $run = PayrollRun::query()->where('period_code', '2026-11')->firstOrFail();
        $this->actingAs($hr)->post("/hr/payroll/{$run->id}/calculate")->assertRedirect();

        $run->refresh();
        $this->assertSame(PayrollRunStatus::Calculated, $run->status);
        $this->assertSame(5, $run->total_employees);

        $staffPayslip = Payslip::query()
            ->where('payroll_run_id', $run->id)
            ->where('employee_id', $staff->employee->id)
            ->firstOrFail();

        $this->assertGreaterThan(0, (float) $staffPayslip->overtime_pay);
        $this->assertSame(150000.0, (float) $staffPayslip->reimbursement_pay);
        $this->assertSame(400000.0, (float) $staffPayslip->cash_advance_deduction);
        $this->assertGreaterThan(0, (float) $staffPayslip->bpjs_kesehatan_employee);
        $this->assertGreaterThan(0, (float) $staffPayslip->pph21_amount);

        // Publish run -> marks paid, settles installment, dispatches GeneratePayslipPdfJob
        $this->actingAs($hr)->post("/hr/payroll/{$run->id}/publish")->assertRedirect();

        $this->assertSame('paid', $reimbursement->fresh()->status);
        $this->assertSame(800000.0, (float) $cashAdvance->fresh()->remaining_balance);
        $this->assertTrue($staffPayslip->fresh()->is_published);

        Queue::assertPushed(GeneratePayslipPdfJob::class, fn (GeneratePayslipPdfJob $job): bool => $job->payslipId === $staffPayslip->id);
        app()->call([new GeneratePayslipPdfJob($staffPayslip->id), 'handle']);

        $staffPayslip->refresh();
        Storage::disk('local')->assertExists($staffPayslip->pdf_path);
        $this->assertStringStartsWith('%PDF', Storage::disk('local')->get($staffPayslip->pdf_path));

        // Excel exports
        $this->actingAs($hr)->get('/hr/attendance/export?start_date=2026-10-26&end_date=2026-11-25')->assertOk();
        $this->actingAs($hr)->get("/hr/payroll/{$run->id}/export")->assertOk();
    }

    public function test_general_affairs_room_booking_conflict_assets_and_official_letters(): void
    {
        Storage::fake('local');

        $staff = User::query()->where('email', 'staff@hris.local')->firstOrFail();
        $hr = User::query()->where('email', 'hr@hris.local')->firstOrFail();
        $room = MeetingRoom::query()->where('code', 'RM-GARUDA')->firstOrFail();
        $asset = Asset::query()->where('asset_code', 'AST-LPT-001')->firstOrFail();

        $bookingDate = now()->addDays(2)->toDateString();

        // First booking 10:00-12:00 succeeds
        $this->actingAs($staff)->post('/ess/room-bookings', [
            'meeting_room_id' => $room->id,
            'title' => 'Sprint Planning',
            'booking_date' => $bookingDate,
            'start_time' => '10:00',
            'end_time' => '12:00',
            'participants_count' => 8,
        ])->assertRedirect();

        // Overlapping booking 11:00-13:00 fails anti-conflict check
        $this->actingAs($hr)->post('/ess/room-bookings', [
            'meeting_room_id' => $room->id,
            'title' => 'HR Sync',
            'booking_date' => $bookingDate,
            'start_time' => '11:00',
            'end_time' => '13:00',
            'participants_count' => 4,
        ])->assertSessionHasErrors('start_time');

        // Asset borrow -> HR approve -> HR mark returned
        $this->actingAs($staff)->post("/ess/assets/{$asset->id}/borrow", [
            'purpose' => 'Demo klien di luar kantor',
            'loan_date' => $bookingDate,
            'expected_return_date' => now()->addDays(4)->toDateString(),
        ])->assertRedirect();

        $loan = AssetLoan::query()->where('asset_id', $asset->id)->firstOrFail();
        $this->actingAs($hr)->patch("/hr/assets/loans/{$loan->id}/decide", ['decision' => 'borrowed'])->assertRedirect();
        $this->assertSame(AssetStatus::Borrowed, $asset->fresh()->status);

        $this->actingAs($hr)->patch("/hr/assets/loans/{$loan->id}/return", ['condition_on_return' => 'good'])->assertRedirect();
        $this->assertSame(AssetStatus::Available, $asset->fresh()->status);

        // Official Letter PDF generation
        $this->actingAs($hr)->post('/hr/letters', [
            'employee_id' => $staff->employee->id,
            'letter_type' => 'work_certificate',
            'subject' => 'Surat Keterangan Kerja Karyawan',
            'issued_date' => now()->toDateString(),
            'destination_or_purpose' => 'Pengajuan KPR Bank',
        ])->assertRedirect();

        $letter = OfficialLetter::query()->where('employee_id', $staff->employee->id)->firstOrFail();
        Storage::disk('local')->assertExists($letter->pdf_path);
        $this->assertStringStartsWith('%PDF', Storage::disk('local')->get($letter->pdf_path));

        // Employee can download their own official letter
        $this->actingAs($staff)->get("/files/private/letter/{$letter->id}")->assertOk();
    }
}
