@extends('layouts.app')
@section('title', 'Beranda Karyawan')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">KINERJA SAYA</p>
      <h1 class="page-title">Selamat datang, {{ explode(' ', $user->name)[0] }}.</h1>
      <p class="page-subtitle">Ringkasan hasil penilaian dan perkembangan kinerja Anda.</p>
    </div>
    <a href="{{ route('assessments.my-results') }}" class="btn btn-primary">Lihat Riwayat Lengkap →</a>
  </div>

  @if($activePeriod)
    <div class="banner">
      <div>
        <strong>{{ $activePeriod->name }} · Sedang Berlangsung</strong>
        <p class="text-xs" style="margin-top: 2px;">Hasil penilaian periode ini akan tersedia setelah periode ditutup oleh Admin HRD.</p>
      </div>
    </div>
  @endif

  <div class="grid-sidebar-right">
    <div class="card">
      <h2 class="text-lg">Grafik Perkembangan Nilai (0–100)</h2>
      <p class="text-xs text-muted" style="margin-bottom: 16px;">Berdasarkan periode penilaian yang telah ditutup.</p>
      @if($history->isEmpty())
        <div class="empty-state">
          <p class="font-semibold">Belum Ada Riwayat Penilaian</p>
          <p class="text-xs text-muted" style="margin-top: 4px;">Nilai akan tampil di sini setelah periode penilaian Anda selesai dan ditutup.</p>
        </div>
      @else
        <div style="height: 250px;">
          <canvas id="employeeChart"></canvas>
        </div>
      @endif
    </div>

    <div class="card-dark">
      <div>
        <p class="card-label">HASIL TERAKHIR / DITUTUP</p>
        @if($latestAssessment)
          <p class="card-big-value">{{ number_format($latestAssessment->final_score, 1) }}</p>
          <p class="text-sm">{{ $latestAssessment->period->name }} · {{ $latestAssessment->category }}</p>
          <p class="text-xs" style="color: var(--text-accent); margin-top: 6px;">Penilai: {{ $latestAssessment->supervisor->name }}</p>
        @else
          <p class="card-big-value">—</p>
          <p class="text-sm">Belum ada hasil tersedia</p>
        @endif
      </div>
      @if($latestAssessment)
        <a href="{{ route('assessments.detail', $latestAssessment) }}" class="btn" style="background: #fcfaf6; color: #4b342c; margin-top: 20px;">Lihat Rincian →</a>
      @endif
    </div>
  </div>
@endsection

@push('scripts')
@if($history->isNotEmpty())
<script>
  const ctx = document.getElementById('employeeChart');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: @json($history->map(fn($a) => $a->period->name)->values()),
      datasets: [{
        label: 'Nilai Akhir',
        data: @json($history->map(fn($a) => $a->final_score)->values()),
        borderColor: '#4b342c',
        backgroundColor: '#dcb9a1',
        tension: 0.25,
        fill: false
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
