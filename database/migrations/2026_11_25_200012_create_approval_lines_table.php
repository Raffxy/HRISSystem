<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('approval_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('department_id')->nullable()->constrained('departments')->cascadeOnDelete();
            $table->foreignId('employee_id')->nullable()->constrained('employees')->cascadeOnDelete();
            $table->enum('module', ['all', 'leave', 'overtime', 'reimbursement', 'cash_advance', 'asset_loan'])->default('all');
            $table->foreignId('approver_employee_id')->constrained('employees')->cascadeOnDelete();
            $table->unsignedTinyInteger('level')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['department_id', 'module', 'is_active']);
            $table->index(['employee_id', 'module', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('approval_lines');
    }
};
