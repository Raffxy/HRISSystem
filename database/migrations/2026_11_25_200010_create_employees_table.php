<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained('users')->nullOnDelete();
            $table->foreignId('applicant_id')->nullable()->unique()->constrained('applicants')->nullOnDelete();
            $table->string('employee_code', 30)->unique();
            $table->string('nik', 16)->unique();
            $table->string('npwp', 30)->nullable();
            $table->string('bpjs_kesehatan_no', 30)->nullable();
            $table->string('bpjs_ketenagakerjaan_no', 30)->nullable();
            $table->string('full_name', 150);
            $table->string('email', 150)->unique();
            $table->string('phone', 25);
            $table->string('birth_place', 100)->nullable();
            $table->date('birth_date')->nullable();
            $table->enum('gender', ['L', 'P'])->nullable();
            $table->enum('marital_status', ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'])->default('TK/0');
            $table->string('religion', 30)->nullable();
            $table->text('address')->nullable();
            $table->string('emergency_contact_name', 150)->nullable();
            $table->string('emergency_contact_phone', 25)->nullable();
            $table->foreignId('department_id')->constrained('departments')->restrictOnDelete();
            $table->foreignId('position_id')->constrained('positions')->restrictOnDelete();
            $table->foreignId('manager_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('office_location_id')->nullable()->constrained('office_locations')->nullOnDelete();
            $table->foreignId('work_schedule_id')->nullable()->constrained('work_schedules')->nullOnDelete();
            $table->enum('employment_status', ['pkwt', 'pkwtt', 'probation', 'internship', 'resigned', 'terminated'])->default('pkwt');
            $table->date('join_date');
            $table->date('contract_end_date')->nullable();
            $table->date('resign_date')->nullable();
            $table->decimal('base_salary', 15, 2)->default(0);
            $table->decimal('fixed_allowance', 15, 2)->default(0);
            $table->string('bank_name', 60)->nullable();
            $table->string('bank_account_number', 50)->nullable();
            $table->string('bank_account_holder', 120)->nullable();
            $table->unsignedSmallInteger('annual_leave_quota')->default(12);
            $table->unsignedSmallInteger('annual_leave_used')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['department_id', 'is_active']);
        });

        Schema::table('departments', function (Blueprint $table) {
            $table->foreign('head_employee_id')->references('id')->on('employees')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('departments', function (Blueprint $table) {
            $table->dropForeign(['head_employee_id']);
        });

        Schema::dropIfExists('employees');
    }
};
