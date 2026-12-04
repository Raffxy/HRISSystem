<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('official_letters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->string('letter_number', 60)->unique();
            $table->enum('letter_type', ['work_certificate', 'assignment_letter', 'paklaring']);
            $table->string('subject', 200);
            $table->date('issued_date');
            $table->date('effective_date')->nullable();
            $table->date('end_date')->nullable();
            $table->text('destination_or_purpose')->nullable();
            $table->json('payload')->nullable();
            $table->string('pdf_path')->nullable();
            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['employee_id', 'letter_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('official_letters');
    }
};
