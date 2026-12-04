<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('interviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('applicant_id')->constrained('applicants')->cascadeOnDelete();
            $table->string('stage_name', 100);
            $table->dateTime('scheduled_at');
            $table->unsignedSmallInteger('duration_minutes')->default(45);
            $table->enum('method', ['offline', 'online']);
            $table->text('location_address')->nullable();
            $table->string('meeting_or_maps_url', 500);
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('pic_name', 120);
            $table->string('pic_phone', 25)->nullable();
            $table->text('hr_notes')->nullable();
            $table->enum('candidate_response', ['pending', 'confirmed', 'reschedule_requested', 'cancelled'])->default('pending');
            $table->text('candidate_notes')->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['applicant_id', 'scheduled_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('interviews');
    }
};
