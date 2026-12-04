<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('applicants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_posting_id')->constrained('job_postings')->cascadeOnDelete();
            $table->string('tracking_token', 40)->unique();
            $table->string('application_code', 30)->unique();
            $table->string('full_name', 150);
            $table->string('email', 150);
            $table->string('phone', 25);
            $table->string('nik', 16);
            $table->string('birth_place', 100);
            $table->date('birth_date');
            $table->enum('gender', ['L', 'P']);
            $table->text('address');
            $table->string('last_education', 100);
            $table->string('institution', 150)->nullable();
            $table->unsignedSmallInteger('years_of_experience')->default(0);
            $table->decimal('expected_salary', 15, 2)->nullable();
            $table->string('portfolio_url')->nullable();
            $table->text('cover_letter')->nullable();
            $table->string('cv_path');
            $table->string('cv_original_name');
            $table->enum('stage', [
                'applied',
                'screening',
                'interview_hr',
                'interview_user',
                'technical_test',
                'offering',
                'hired',
                'rejected',
                'withdrawn',
            ])->default('applied');
            $table->text('hr_notes')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamp('applied_at');
            $table->timestamp('hired_at')->nullable();
            $table->timestamp('converted_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['job_posting_id', 'stage']);
            $table->index(['email', 'job_posting_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applicants');
    }
};
