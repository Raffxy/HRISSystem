<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\MasterDataController;
use App\Http\Controllers\Admin\PolicyController;
use App\Http\Controllers\Admin\UserRbacController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Career\CareerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ESS\AnnouncementController as EssAnnouncementController;
use App\Http\Controllers\ESS\AssetController as EssAssetController;
use App\Http\Controllers\ESS\AttendanceController as EssAttendanceController;
use App\Http\Controllers\ESS\CashAdvanceController as EssCashAdvanceController;
use App\Http\Controllers\ESS\LeaveController as EssLeaveController;
use App\Http\Controllers\ESS\OvertimeController as EssOvertimeController;
use App\Http\Controllers\ESS\PayslipController as EssPayslipController;
use App\Http\Controllers\ESS\ReimbursementController as EssReimbursementController;
use App\Http\Controllers\ESS\RoomBookingController as EssRoomBookingController;
use App\Http\Controllers\HR\AnnouncementController as HrAnnouncementController;
use App\Http\Controllers\HR\ApplicantController;
use App\Http\Controllers\HR\AssetController as HrAssetController;
use App\Http\Controllers\HR\AttendanceController as HrAttendanceController;
use App\Http\Controllers\HR\CashAdvanceController as HrCashAdvanceController;
use App\Http\Controllers\HR\EmployeeController;
use App\Http\Controllers\HR\HireController;
use App\Http\Controllers\HR\InterviewController;
use App\Http\Controllers\HR\JobPostingController;
use App\Http\Controllers\HR\OfficialLetterController;
use App\Http\Controllers\HR\PayrollController;
use App\Http\Controllers\HR\PkwtTemplateController;
use App\Http\Controllers\HR\ReimbursementController as HrReimbursementController;
use App\Http\Controllers\Manager\ApprovalController;
use App\Http\Controllers\Manager\TeamAttendanceController;
use App\Http\Controllers\PrivateFileController;
use App\Http\Controllers\Tracking\TrackingController;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', [CareerController::class, 'index'])->name('home');

// Portal Karir Publik & Lamaran (Model A Tanpa Login)
Route::prefix('karir')->name('careers.')->group(function () {
    Route::get('/', [CareerController::class, 'index'])->name('index');
    Route::get('/{jobPosting:slug}', [CareerController::class, 'show'])->name('show');
    Route::post('/{jobPosting:slug}/lamar', [CareerController::class, 'apply'])->name('apply');
});

// Tracking Pelamar Model A (Token URL 40 Karakter)
Route::prefix('tracking/{token}')
    ->name('tracking.')
    ->middleware('tracking.token')
    ->group(function () {
        Route::get('/', [TrackingController::class, 'show'])->name('show');
        Route::patch('/interviews/{interview}', [TrackingController::class, 'respondInterview'])->name('interview.respond');
        Route::post('/pkwt/{contract}/respond', [TrackingController::class, 'respondPkwt'])->name('pkwt.respond');
        Route::get('/pkwt/{contract}/download', [TrackingController::class, 'downloadPkwt'])->name('pkwt.download');

        Route::get('/verify', function (Request $request) {
            $applicant = $request->attributes->get('tracked_applicant');

            return response()->json([
                'application_code' => $applicant->application_code,
                'masked_nik' => $applicant->maskedNik(),
                'masked_phone' => $applicant->maskedPhone(),
            ]);
        })->name('verify');
    });

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::middleware(['auth', 'active.user'])->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::get('/files/private/{type}/{id}', [PrivateFileController::class, 'show'])
        ->whereNumber('id')
        ->name('private.files.show');

    Route::patch('/notifications/{id}/read', function (Request $request, string $id) {
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->markAsRead();

        return back();
    })->name('notifications.read');

    Route::patch('/notifications/read-all', function (Request $request) {
        $request->user()->unreadNotifications->markAsRead();

        return back();
    })->name('notifications.read-all');

    // Employee Self Service (ESS) - semua role internal yang memiliki profil karyawan
    Route::prefix('ess')->name('ess.')->group(function () {
        Route::get('/attendance', [EssAttendanceController::class, 'index'])->name('attendance.index');
        Route::post('/attendance/clock-in', [EssAttendanceController::class, 'clockIn'])->name('attendance.clock-in');
        Route::post('/attendance/clock-out', [EssAttendanceController::class, 'clockOut'])->name('attendance.clock-out');

        Route::get('/leaves', [EssLeaveController::class, 'index'])->name('leaves.index');
        Route::post('/leaves', [EssLeaveController::class, 'store'])->name('leaves.store');
        Route::patch('/leaves/{leaveRequest}/cancel', [EssLeaveController::class, 'cancel'])->name('leaves.cancel');

        Route::get('/overtimes', [EssOvertimeController::class, 'index'])->name('overtimes.index');
        Route::post('/overtimes', [EssOvertimeController::class, 'store'])->name('overtimes.store');
        Route::patch('/overtimes/{overtimeRequest}/cancel', [EssOvertimeController::class, 'cancel'])->name('overtimes.cancel');

        Route::get('/payslips', [EssPayslipController::class, 'index'])->name('payslips.index');

        Route::get('/reimbursements', [EssReimbursementController::class, 'index'])->name('reimbursements.index');
        Route::post('/reimbursements', [EssReimbursementController::class, 'store'])->name('reimbursements.store');

        Route::get('/cash-advances', [EssCashAdvanceController::class, 'index'])->name('cash-advances.index');
        Route::post('/cash-advances', [EssCashAdvanceController::class, 'store'])->name('cash-advances.store');

        Route::get('/room-bookings', [EssRoomBookingController::class, 'index'])->name('room-bookings.index');
        Route::post('/room-bookings', [EssRoomBookingController::class, 'store'])->name('room-bookings.store');
        Route::patch('/room-bookings/{roomBooking}/cancel', [EssRoomBookingController::class, 'cancel'])->name('room-bookings.cancel');

        Route::get('/assets', [EssAssetController::class, 'index'])->name('assets.index');
        Route::post('/assets/{asset}/borrow', [EssAssetController::class, 'borrow'])->name('assets.borrow');

        Route::get('/announcements', [EssAnnouncementController::class, 'index'])->name('announcements.index');
    });

    // Manager / Kepala Divisi (dibatasi department_id yang sama)
    Route::prefix('manager')
        ->name('manager.')
        ->middleware(['role:manager|hr_finance|super_admin', 'department.scope'])
        ->group(function () {
            Route::get('/scope-check/{employee?}', function (Request $request, ?Employee $employee = null) {
                return response()->json([
                    'scoped_department_id' => $request->attributes->get('scoped_department_id'),
                    'employee_id' => $employee?->id,
                ]);
            })->name('scope-check');

            Route::get('/team-attendance', [TeamAttendanceController::class, 'index'])->name('team-attendance.index');
            Route::get('/approvals', [ApprovalController::class, 'index'])->name('approvals.index');
            Route::patch('/approvals/leaves/{leaveRequest}', [ApprovalController::class, 'decideLeave'])->name('approvals.leaves.decide');
            Route::patch('/approvals/overtimes/{overtimeRequest}', [ApprovalController::class, 'decideOvertime'])->name('approvals.overtimes.decide');
        });

    // HR & Finance: Rekrutmen, PKWT, Core HR, Absensi, Payroll & General Affairs
    Route::prefix('hr')
        ->name('hr.')
        ->middleware(['role:hr_finance|super_admin'])
        ->group(function () {
            Route::prefix('recruitment')->name('recruitment.')->group(function () {
                Route::get('/jobs', [JobPostingController::class, 'index'])->name('jobs.index');
                Route::post('/jobs', [JobPostingController::class, 'store'])->name('jobs.store');
                Route::put('/jobs/{jobPosting}', [JobPostingController::class, 'update'])->name('jobs.update');
                Route::delete('/jobs/{jobPosting}', [JobPostingController::class, 'destroy'])->name('jobs.destroy');

                Route::get('/applicants', [ApplicantController::class, 'index'])->name('applicants.index');
                Route::get('/applicants/{applicant}', [ApplicantController::class, 'show'])->name('applicants.show');
                Route::patch('/applicants/{applicant}/stage', [ApplicantController::class, 'updateStage'])->name('applicants.stage');

                Route::post('/applicants/{applicant}/interviews', [InterviewController::class, 'store'])->name('interviews.store');
                Route::patch('/interviews/{interview}/cancel', [InterviewController::class, 'cancel'])->name('interviews.cancel');

                Route::post('/applicants/{applicant}/hire', [HireController::class, 'store'])->name('applicants.hire');
            });

            Route::get('/pkwt-templates', [PkwtTemplateController::class, 'index'])->name('pkwt-templates.index');
            Route::post('/pkwt-templates', [PkwtTemplateController::class, 'store'])->name('pkwt-templates.store');
            Route::put('/pkwt-templates/{template}', [PkwtTemplateController::class, 'update'])->name('pkwt-templates.update');
            Route::delete('/pkwt-templates/{template}', [PkwtTemplateController::class, 'destroy'])->name('pkwt-templates.destroy');

            Route::get('/employees', [EmployeeController::class, 'index'])->name('employees.index');
            Route::put('/employees/{employee}', [EmployeeController::class, 'update'])->name('employees.update');

            Route::get('/attendance', [HrAttendanceController::class, 'index'])->name('attendance.index');
            Route::get('/attendance/export', [HrAttendanceController::class, 'export'])->name('attendance.export');

            Route::get('/payroll', [PayrollController::class, 'index'])->name('payroll.index');
            Route::post('/payroll', [PayrollController::class, 'store'])->name('payroll.store');
            Route::get('/payroll/{payrollRun}', [PayrollController::class, 'show'])->name('payroll.show');
            Route::post('/payroll/{payrollRun}/calculate', [PayrollController::class, 'calculate'])->name('payroll.calculate');
            Route::post('/payroll/{payrollRun}/publish', [PayrollController::class, 'publish'])->name('payroll.publish');
            Route::get('/payroll/{payrollRun}/export', [PayrollController::class, 'export'])->name('payroll.export');

            Route::get('/reimbursements', [HrReimbursementController::class, 'index'])->name('reimbursements.index');
            Route::patch('/reimbursements/{reimbursement}/verify', [HrReimbursementController::class, 'verify'])->name('reimbursements.verify');

            Route::get('/cash-advances', [HrCashAdvanceController::class, 'index'])->name('cash-advances.index');
            Route::patch('/cash-advances/{cashAdvance}/verify', [HrCashAdvanceController::class, 'verify'])->name('cash-advances.verify');

            Route::get('/assets', [HrAssetController::class, 'index'])->name('assets.index');
            Route::post('/assets', [HrAssetController::class, 'store'])->name('assets.store');
            Route::patch('/assets/loans/{assetLoan}/decide', [HrAssetController::class, 'decideLoan'])->name('assets.loans.decide');
            Route::patch('/assets/loans/{assetLoan}/return', [HrAssetController::class, 'markReturned'])->name('assets.loans.return');

            Route::get('/letters', [OfficialLetterController::class, 'index'])->name('letters.index');
            Route::post('/letters', [OfficialLetterController::class, 'store'])->name('letters.store');

            Route::get('/announcements', [HrAnnouncementController::class, 'index'])->name('announcements.index');
            Route::post('/announcements', [HrAnnouncementController::class, 'store'])->name('announcements.store');
            Route::delete('/announcements/{announcement}', [HrAnnouncementController::class, 'destroy'])->name('announcements.destroy');
        });

    // Super Admin: Master Organisasi, Kebijakan, RBAC & Audit Log
    Route::prefix('admin')
        ->name('admin.')
        ->middleware(['role:super_admin'])
        ->group(function () {
            Route::get('/masters', [MasterDataController::class, 'index'])->name('masters.index');
            Route::post('/masters/departments', [MasterDataController::class, 'storeDepartment'])->name('masters.departments.store');
            Route::post('/masters/positions', [MasterDataController::class, 'storePosition'])->name('masters.positions.store');
            Route::post('/masters/office-locations', [MasterDataController::class, 'storeOfficeLocation'])->name('masters.office-locations.store');
            Route::post('/masters/work-schedules', [MasterDataController::class, 'storeWorkSchedule'])->name('masters.work-schedules.store');
            Route::post('/masters/salary-components', [MasterDataController::class, 'storeSalaryComponent'])->name('masters.salary-components.store');
            Route::post('/masters/leave-types', [MasterDataController::class, 'storeLeaveType'])->name('masters.leave-types.store');
            Route::post('/masters/approval-lines', [MasterDataController::class, 'storeApprovalLine'])->name('masters.approval-lines.store');

            Route::get('/policies', [PolicyController::class, 'index'])->name('policies.index');
            Route::put('/policies', [PolicyController::class, 'update'])->name('policies.update');

            Route::get('/users', [UserRbacController::class, 'index'])->name('users.index');
            Route::put('/users/{user}', [UserRbacController::class, 'update'])->name('users.update');

            Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
        });
});
