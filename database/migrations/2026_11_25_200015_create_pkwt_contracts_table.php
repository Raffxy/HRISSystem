<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pkwt_contracts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('applicant_id')->constrained('applicants')->cascadeOnDelete();
            $table->foreignId('pkwt_template_id')->nullable()->constrained('pkwt_templates')->nullOnDelete();
            $table->foreignId('department_id')->constrained('departments')->restrictOnDelete();
            $table->foreignId('position_id')->constrained('positions')->restrictOnDelete();
            $table->string('contract_number', 60)->unique();
            $table->decimal('base_salary', 15, 2);
            $table->decimal('allowance', 15, 2)->default(0);
            $table->date('start_date');
            $table->date('end_date');
            $table->string('work_location')->nullable();
            $table->text('additional_terms')->nullable();
            $table->longText('rendered_html')->nullable();
            $table->string('pdf_path')->nullable();
            $table->enum('pdf_status', ['pending', 'generating', 'ready', 'failed'])->default('pending');
            $table->text('pdf_error')->nullable();
            $table->enum('candidate_status', ['pending', 'accepted', 'declined'])->default('pending');
            $table->string('candidate_signed_name', 150)->nullable();
            $table->text('candidate_notes')->nullable();
            $table->timestamp('candidate_responded_at')->nullable();
            $table->string('candidate_ip', 45)->nullable();
            $table->timestamp('email_sent_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['applicant_id', 'candidate_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pkwt_contracts');
    }
};
