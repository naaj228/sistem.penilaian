<?php

namespace App\Http\Controllers;

use App\Models\KpiIndicator;
use Illuminate\View\View;

class KpiIndicatorController extends Controller
{
    /**
     * PRD 6.4, 7.3, 11.6:
     * Menampilkan 5 indikator KPI dan bobot tetap (read-only, tanpa tombol ubah/simpan pengaturan).
     */
    public function index(): View
    {
        $indicators = KpiIndicator::orderBy('sort_order')->get();
        $totalWeight = $indicators->sum('weight');
        $guidelines = KpiIndicator::SCORE_GUIDELINES;

        return view('kpi.index', compact('indicators', 'totalWeight', 'guidelines'));
    }
}
