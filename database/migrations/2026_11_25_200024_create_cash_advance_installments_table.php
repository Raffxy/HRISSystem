<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cash_advance_installments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cash_advance_id')->constrained('cash_advances')->cascadeOnDelete();
            $table->foreignId('payslip_id')->nullable()->constrained('payslips')->nullOnDelete();
            $table->string('period_code', 20);
            $table->unsignedTinyInteger('installment_number');
            $table->decimal('amount', 15, 2);
            $table->enum('status', ['scheduled', 'deducted', 'waived'])->default('scheduled');
            $table->timestamp('deducted_at')->nullable();
            $table->timestamps();

            $table->unique(['cash_advance_id', 'installment_number'], 'ca_installment_unique');
            $table->index(['period_code', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cash_advance_installments');
    }
};
