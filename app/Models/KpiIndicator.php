<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KpiIndicator extends Model
{
    protected $fillable = [
        'name',
        'description',
        'weight',
        'sort_order',
    ];

    public const SCORE_GUIDELINES = [
        1 => ['category' => 'Sangat kurang', 'converted' => 20, 'guideline' => 'Hasil pekerjaan jauh di bawah target'],
        2 => ['category' => 'Kurang', 'converted' => 40, 'guideline' => 'Hasil pekerjaan masih di bawah target'],
        3 => ['category' => 'Cukup', 'converted' => 60, 'guideline' => 'Memenuhi sebagian besar target'],
        4 => ['category' => 'Baik', 'converted' => 80, 'guideline' => 'Memenuhi target yang ditetapkan'],
        5 => ['category' => 'Sangat baik', 'converted' => 100, 'guideline' => 'Melampaui target yang ditetapkan'],
    ];

    public static function categoryFromFinalScore(float $score): string
    {
        if ($score >= 85) {
            return 'Sangat baik';
        }
        if ($score >= 75) {
            return 'Baik';
        }
        if ($score >= 60) {
            return 'Cukup';
        }
        if ($score >= 40) {
            return 'Kurang';
        }

        return 'Sangat kurang';
    }
}
