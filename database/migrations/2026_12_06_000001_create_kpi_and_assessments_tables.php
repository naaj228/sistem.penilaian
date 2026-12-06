<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('kpi_indicators', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description');
            $table->unsignedTinyInteger('weight'); // Persentase bobot (total = 100)
            $table->unsignedTinyInteger('sort_order')->default(1);
            $table->timestamps();
        });

        Schema::create('assessment_periods', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->unsignedTinyInteger('month');
            $table->unsignedSmallInteger('year');
            $table->enum('status', ['draft', 'open', 'closed'])->default('draft');
            $table->timestamp('opened_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('period_id')->constrained('assessment_periods')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('supervisor_id')->constrained('users');
            $table->foreignId('department_id')->constrained('departments');
            $table->enum('status', ['pending', 'completed'])->default('pending');
            $table->decimal('final_score', 5, 2)->nullable();
            $table->string('category', 50)->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('assessed_at')->nullable();
            $table->timestamps();

            $table->unique(['period_id', 'employee_id']);
        });

        Schema::create('assessment_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('assessments')->cascadeOnDelete();
            $table->foreignId('kpi_indicator_id')->constrained('kpi_indicators');
            $table->unsignedTinyInteger('score'); // Skala 1 - 5
            $table->unsignedTinyInteger('converted_score'); // 20, 40, 60, 80, 100
            $table->decimal('weighted_score', 5, 2); // (converted_score * weight) / 100
            $table->timestamps();

            $table->unique(['assessment_id', 'kpi_indicator_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessment_details');
        Schema::dropIfExists('assessments');
        Schema::dropIfExists('assessment_periods');
        Schema::dropIfExists('kpi_indicators');
    }
};
