@extends('layouts.app')
@section('title', 'Beranda Admin HRD')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">RINGKASAN ADMIN HRD</p>
      <h1 class="page-title">Selamat datang, {{ explode(' ', $user->name)[0] }}.</h1>
      <p class="page-subtitle">Pantau progres penilaian, kelola data induk, dan atur periode evaluasi.</p>
    </div>
    <a href="{{ route('periods.index') }}" class="btn btn-primary">Kelola Periode →</a>
  </div>

  <div class="banner">
    <div>
      @if($activePeriod)
        <strong>Terbuka · {{ $activePeriod->name }}</strong>
        <p class="text-xs" style="margin-top: 2px;">Supervisor dapat menginput dan mengoreksi penilaian selama periode terbuka.</p>
      @else
        <strong>Belum Ada Periode Terbuka</strong>
        <p class="text-xs" style="margin-top: 2px;">Buat dan buka periode penilaian di menu Periode Penilaian.</p>
      @endif
    </div>
    <a href="{{ route('employees.create') }}" class="btn btn-outline btn-sm">+ Tambah Karyawan</a>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <p class="text-xs text-muted">Total Karyawan Aktif</p>
      <p class="stat-value">{{ $totalEmployees }}</p>
      <p class="text-xs text-muted">{{ $totalDepartments }} departemen</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Sudah Dinilai</p>
      <p class="stat-value" style="color: var(--success);">{{ $completedCount }}</p>
      <p class="text-xs text-muted">Pada periode aktif</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Belum Dinilai</p>
      <p class="stat-value" style="color: var(--warning);">{{ $pendingCount }}</p>
      <p class="text-xs text-muted">Menunggu supervisor</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Rata-Rata Nilai</p>
      <p class="stat-value">{{ $avgScore }}</p>
      <p class="text-xs text-muted">Skala 0–100</p>
    </div>
  </div>

  <div class="grid-sidebar-right">
    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 16px;">Progres Penilaian per Departemen</h2>
      @forelse($departments as $dept)
        <div style="margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
            <a href="{{ route('departments.show', $dept) }}" class="font-semibold">{{ $dept->name }}</a>
            <span>{{ $dept->completed_count }} / {{ $dept->employee_count }} ({{ $dept->progress }}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: {{ $dept->progress }}%;"></div>
          </div>
        </div>
      @empty
        <p class="text-sm text-muted">Belum ada departemen terdaftar. Tambahkan di menu <a href="{{ route('departments.index') }}" style="text-decoration: underline;">Kelola Departemen</a>.</p>
      @endforelse
    </div>

    <div class="card-dark">
      <div>
        <p class="card-label">CAKUPAN PENILAIAN</p>
        @php $pct = $totalEmployees > 0 ? round(($completedCount / $totalEmployees) * 100) : 0; @endphp
        <p class="card-big-value">{{ $pct }}%</p>
        <p class="text-sm">{{ $completedCount }} dari {{ $totalEmployees }} karyawan selesai dinilai</p>
      </div>
      <a href="{{ route('assessments.recap') }}" class="btn" style="background: #fcfaf6; color: #4b342c; margin-top: 20px;">Lihat Rekap Penilaian →</a>
    </div>
  </div>

  <div class="card" style="margin-top: 20px;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h2 class="text-lg">Penilaian Terbaru</h2>
      <a href="{{ route('assessments.recap') }}" class="btn btn-outline btn-sm">Lihat Semua</a>
    </div>
    @if($recentAssessments->isEmpty())
      <div class="empty-state">
        <p class="font-semibold">Belum Ada Penilaian Tersimpan</p>
        <p class="text-xs text-muted" style="margin-top: 4px;">Penilaian akan muncul setelah Supervisor menyelesaikan evaluasi karyawan.</p>
      </div>
    @else
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Karyawan</th>
              <th>Departemen</th>
              <th>Periode</th>
              <th>Supervisor</th>
              <th>Nilai Akhir</th>
              <th>Kategori</th>
            </tr>
          </thead>
          <tbody>
            @foreach($recentAssessments as $a)
              <tr>
                <td><strong>{{ $a->employee->name }}</strong></td>
                <td>{{ $a->department->name }}</td>
                <td>{{ $a->period->name }}</td>
                <td>{{ $a->supervisor->name }}</td>
                <td><strong>{{ number_format($a->final_score, 1) }}</strong> / 100</td>
                <td><span class="badge">{{ $a->category }}</span></td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    @endif
  </div>
@endsection
