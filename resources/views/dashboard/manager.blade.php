@extends('layouts.app')
@section('title', 'Dashboard Manager HRD')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">RINGKASAN KINERJA PERUSAHAAN</p>
      <h1 class="page-title">Dashboard Manager HRD</h1>
      <p class="page-subtitle">Grafik rata-rata nilai kinerja setiap departemen dan tren perkembangan bulanan (skala 0–100).</p>
    </div>
    <a href="{{ route('assessments.recap') }}" class="btn btn-primary">Rekap & Unduh Laporan →</a>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <p class="text-xs text-muted">Total Karyawan Aktif</p>
      <p class="stat-value">{{ $totalEmployees }}</p>
      <p class="text-xs text-muted">{{ $departmentStats->count() }} departemen aktif</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Periode Terbaru</p>
      <p class="stat-value" style="font-size: 20px;">{{ $latestPeriod?->name ?? 'Belum ada' }}</p>
      <p class="text-xs text-muted">{{ $latestPeriod?->status_label ?? '—' }}</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Rata-Rata Nilai Perusahaan</p>
      <p class="stat-value">{{ $overallAvg }}</p>
      <p class="text-xs text-muted">Skala 0–100</p>
    </div>
  </div>

  <div class="grid-2" style="margin-bottom: 20px;">
    <div class="card">
      <h2 class="text-lg">Rata-Rata Nilai Kinerja per Departemen</h2>
      <p class="text-xs text-muted" style="margin-bottom: 16px;">Klik batang departemen atau nama departemen di bawah untuk melihat detail karyawan.</p>
      @if($departmentStats->isEmpty())
        <div class="empty-state">
          <p class="text-sm text-muted">Belum ada data departemen.</p>
        </div>
      @else
        <div style="height: 280px;">
          <canvas id="deptAvgChart"></canvas>
        </div>
      @endif
    </div>

    <div class="card">
      <h2 class="text-lg">Perkembangan Rata-Rata Nilai per Departemen</h2>
      <p class="text-xs text-muted" style="margin-bottom: 16px;">Tren bulanan berdasarkan data riwayat penilaian tersimpan (skala 0–100).</p>
      @if($chartLabels->isEmpty())
        <div class="empty-state">
          <p class="text-sm text-muted">Belum ada riwayat periode penilaian.</p>
        </div>
      @else
        <div style="height: 280px;">
          <canvas id="deptTrendChart"></canvas>
        </div>
      @endif
    </div>
  </div>

  <div class="card">
    <h2 class="text-lg" style="margin-bottom: 16px;">Daftar Departemen (Klik untuk Detail)</h2>
    @if($departmentStats->isEmpty())
      <div class="empty-state">
        <p class="text-sm text-muted">Belum ada departemen terdaftar.</p>
      </div>
    @else
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Departemen</th>
              <th>Kode</th>
              <th>Supervisor Aktif</th>
              <th>Jumlah Karyawan</th>
              <th>Rata-Rata Nilai</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            @foreach($departmentStats as $d)
              <tr>
                <td><a href="{{ route('departments.show', $d['id']) }}" class="font-bold" style="text-decoration: underline;">{{ $d['name'] }}</a></td>
                <td><span class="badge">{{ $d['code'] }}</span></td>
                <td>{{ $d['supervisor'] }}</td>
                <td>{{ $d['employee_count'] }} karyawan</td>
                <td><strong>{{ $d['avg_score'] }}</strong> / 100</td>
                <td><a href="{{ route('departments.show', $d['id']) }}" class="btn btn-outline btn-sm">Lihat Detail →</a></td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    @endif
  </div>
@endsection

@push('scripts')
@if($departmentStats->isNotEmpty())
<script>
  const deptStats = @json($departmentStats);
  const deptDetailBaseUrl = @json(url('/departments'));

  const avgCtx = document.getElementById('deptAvgChart');
  if (avgCtx) {
    new Chart(avgCtx, {
      type: 'bar',
      data: {
        labels: deptStats.map(d => d.name),
        datasets: [{
          label: 'Rata-Rata Nilai (0-100)',
          data: deptStats.map(d => d.avg_score),
          backgroundColor: '#4b342c',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        onClick: (_, elements) => {
          if (elements.length > 0) {
            const dept = deptStats[elements[0].index];
            window.location.href = `${deptDetailBaseUrl}/${dept.id}`;
          }
        },
        scales: {
          y: { beginAtZero: true, max: 100 }
        }
      }
    });
  }

  const trendCtx = document.getElementById('deptTrendChart');
  const chartLabels = @json($chartLabels);
  const chartDatasets = @json($chartDatasets);
  const palette = ['#4b342c', '#c78782', '#2e7d32', '#b45309', '#1d4ed8', '#7c3aed'];

  if (trendCtx && chartLabels.length > 0) {
    new Chart(trendCtx, {
      type: 'line',
      data: {
        labels: chartLabels,
        datasets: chartDatasets.map((ds, i) => ({
          label: ds.label,
          data: ds.data,
          borderColor: palette[i % palette.length],
          backgroundColor: palette[i % palette.length],
          tension: 0.25,
          spanGaps: true
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, max: 100 }
        }
      }
    });
  }
</script>
@endif
@endpush
