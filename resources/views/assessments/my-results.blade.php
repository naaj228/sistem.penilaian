@extends('layouts.app')
@section('title', 'Hasil Penilaian Saya')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">KINERJA SAYA</p>
      <h1 class="page-title">Hasil & Riwayat Penilaian</h1>
      <p class="page-subtitle">Daftar nilai akhir (skala 0–100) serta rincian indikator KPI pada periode yang telah ditutup.</p>
    </div>
  </div>

  @if($assessments->isEmpty())
    <div class="empty-state">
      <p class="font-semibold">Belum Ada Hasil Penilaian yang Diterbitkan</p>
      <p class="text-xs text-muted" style="margin-top: 4px;">Hasil penilaian akan muncul setelah Supervisor menilai dan Admin HRD menutup periode penilaian.</p>
    </div>
  @else
    <div class="grid-sidebar-right" style="margin-bottom: 20px;">
      <div class="card">
        <h2 class="text-lg">Grafik Perkembangan Nilai (0–100)</h2>
        <div style="height: 240px; margin-top: 14px;">
          <canvas id="myHistoryChart"></canvas>
        </div>
      </div>

      <div class="card-dark">
        <div>
          <p class="card-label">PENILAIAN TERAKHIR</p>
          <p class="card-big-value">{{ number_format($latest->final_score, 1) }}</p>
          <p class="text-sm">{{ $latest->period->name }} · {{ $latest->category }}</p>
          <p class="text-xs" style="color: var(--text-accent); margin-top: 6px;">Supervisor: {{ $latest->supervisor->name }}</p>
        </div>
        <a href="{{ route('assessments.detail', $latest) }}" class="btn" style="background: #fcfaf6; color: #4b342c; margin-top: 20px;">Lihat Rincian Indikator →</a>
      </div>
    </div>

    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 16px;">Riwayat Penilaian Periode Sebelumnya</h2>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Periode</th>
              <th>Departemen</th>
              <th>Supervisor Penilai</th>
              <th>Nilai Akhir (0–100)</th>
              <th>Kategori</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            @foreach($assessments as $a)
              <tr>
                <td><strong>{{ $a->period->name }}</strong></td>
                <td>{{ $a->department->name }}</td>
                <td>{{ $a->supervisor->name }}</td>
                <td><strong>{{ number_format($a->final_score, 1) }}</strong> / 100</td>
                <td><span class="badge">{{ $a->category }}</span></td>
                <td><a href="{{ route('assessments.detail', $a) }}" class="btn btn-outline btn-sm">Lihat Rincian →</a></td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    </div>
  @endif
@endsection

@push('scripts')
@if($assessments->isNotEmpty())
<script>
  const ctx = document.getElementById('myHistoryChart');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: @json($chartLabels),
      datasets: [{
        label: 'Nilai Akhir (0-100)',
        data: @json($chartValues),
        borderColor: '#4b342c',
        backgroundColor: '#dcb9a1',
        tension: 0.25
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, max: 100 } }
    }
  });
</script>
@endif
@endpush
