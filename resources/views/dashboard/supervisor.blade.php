@extends('layouts.app')
@section('title', 'Beranda Supervisor')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">PENILAIAN TIM · {{ $department?->name ?? 'BELUM ADA DEPARTEMEN' }}</p>
      <h1 class="page-title">Selamat datang, {{ explode(' ', $user->name)[0] }}.</h1>
      <p class="page-subtitle">Pantau status penilaian dan selesaikan evaluasi kinerja tim departemen Anda.</p>
    </div>
    <a href="{{ route('assessments.team') }}" class="btn btn-primary">Penilaian Tim →</a>
  </div>

  @if(! $department)
    <div class="alert alert-warning">
      Anda belum ditetapkan sebagai Supervisor aktif pada departemen mana pun. Hubungi Admin HRD.
    </div>
  @elseif(! $activePeriod)
    <div class="alert alert-warning">
      Saat ini belum ada periode penilaian yang berstatus <strong>Terbuka</strong>.
    </div>
  @else
    <div class="banner">
      <div>
        <strong>Periode Terbuka · {{ $activePeriod->name }}</strong>
        <p class="text-xs" style="margin-top: 2px;">Anda dapat menilai dan mengoreksi nilai tim selama periode terbuka.</p>
      </div>
      <a href="{{ route('assessments.team') }}" class="btn btn-outline btn-sm">Lihat Daftar Tim</a>
    </div>
  @endif

  <div class="stats-grid">
    <div class="stat-card">
      <p class="text-xs text-muted">Anggota Tim</p>
      <p class="stat-value">{{ $teamMembers->count() }}</p>
      <p class="text-xs text-muted">{{ $department?->name ?? '—' }}</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Sudah Dinilai</p>
      <p class="stat-value" style="color: var(--success);">{{ $completedIds->count() }}</p>
      <p class="text-xs text-muted">Pada periode aktif</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Belum Dinilai (Pengingat)</p>
      <p class="stat-value" style="color: var(--warning);">{{ $pendingMembers->count() }}</p>
      <p class="text-xs text-muted">Perlu segera dilengkapi</p>
    </div>
    <div class="stat-card">
      <p class="text-xs text-muted">Rata-Rata Tim</p>
      <p class="stat-value">{{ $avgScore }}</p>
      <p class="text-xs text-muted">Skala 0–100</p>
    </div>
  </div>

  <div class="grid-sidebar-right">
    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 14px;">Pengingat: Belum Dinilai</h2>
      @if(! $activePeriod)
        <p class="text-sm text-muted">Tidak ada periode penilaian yang terbuka saat ini.</p>
      @elseif($pendingMembers->isEmpty())
        <div class="empty-state">
          <p class="font-semibold">Semua Anggota Tim Sudah Dinilai</p>
          <p class="text-xs text-muted" style="margin-top: 4px;">Anda tetap dapat melakukan koreksi nilai di menu Penilaian Tim selama periode masih terbuka.</p>
        </div>
      @else
        @foreach($pendingMembers as $member)
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border-subtle);">
            <div>
              <p class="font-semibold">{{ $member->name }}</p>
              <p class="text-xs text-muted">{{ $member->nik }} · {{ $member->job_title }}</p>
            </div>
            <a href="{{ route('assessments.edit', [$activePeriod, $member]) }}" class="btn btn-outline btn-sm">Nilai →</a>
          </div>
        @endforeach
      @endif
    </div>

    <div class="card-dark">
      <div>
        <p class="card-label">PEDOMAN PENILAIAN</p>
        <p class="card-big-value" style="font-size: 36px;">5 Indikator</p>
        <p class="text-sm">Berikan skor 1–5 per indikator; nilai akhir skala 0–100 dihitung otomatis.</p>
      </div>
      <a href="{{ route('kpi.index') }}" class="btn" style="background: #fcfaf6; color: #4b342c; margin-top: 20px;">Lihat Bobot & Pedoman →</a>
    </div>
  </div>
@endsection
