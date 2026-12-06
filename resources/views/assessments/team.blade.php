@extends('layouts.app')
@section('title', 'Penilaian Tim')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">PENILAIAN TIM · {{ $department?->name ?? 'DEPARTEMEN' }}</p>
      <h1 class="page-title">Penilaian Kinerja Tim</h1>
      <p class="page-subtitle">Berikan atau koreksi penilaian karyawan pada departemen Anda selama periode berstatus Terbuka.</p>
    </div>
  </div>

  @if(! $department)
    <div class="alert alert-warning">
      Anda belum ditetapkan sebagai Supervisor aktif pada departemen mana pun.
    </div>
  @elseif($openPeriods->isEmpty())
    <div class="empty-state">
      <p class="font-semibold">Tidak Ada Periode Penilaian yang Terbuka</p>
      <p class="text-xs text-muted" style="margin-top: 4px;">Penilaian hanya dapat dilakukan ketika Admin HRD telah membuka periode penilaian.</p>
    </div>
  @else
    <div class="banner">
      <div>
        <strong>Periode Aktif: {{ $selectedPeriod->name }}</strong>
        <p class="text-xs" style="margin-top: 2px;">
          Selesai: <strong>{{ $completedCount }}</strong> · Belum dinilai (Pengingat): <strong>{{ $pendingCount }}</strong>
        </p>
      </div>
      @if($openPeriods->count() > 1)
        <form method="GET" action="{{ route('assessments.team') }}">
          <select name="period_id" class="form-control" style="height: 36px; font-size: 12px;" onchange="this.form.submit()">
            @foreach($openPeriods as $p)
              <option value="{{ $p->id }}" {{ $p->id === $selectedPeriod->id ? 'selected' : '' }}>{{ $p->name }}</option>
            @endforeach
          </select>
        </form>
      @endif
    </div>

    <div class="card">
      @if($employees->isEmpty())
        <div class="empty-state">
          <p class="text-sm text-muted">Belum ada karyawan pada departemen {{ $department->name }}.</p>
        </div>
      @else
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Karyawan</th>
                <th>NIK</th>
                <th>Jabatan</th>
                <th>Status Penilaian</th>
                <th>Nilai Akhir (0–100)</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              @foreach($employees as $emp)
                @php $a = $assessmentsByEmployee->get($emp->id); @endphp
                <tr>
                  <td><strong>{{ $emp->name }}</strong></td>
                  <td>{{ $emp->nik }}</td>
                  <td>{{ $emp->job_title }}</td>
                  <td>
                    @if($a && $a->status === 'completed')
                      <span class="badge badge-success">Sudah Dinilai</span>
                    @else
                      <span class="badge badge-warning">Belum Dinilai</span>
                    @endif
                  </td>
                  <td>
                    @if($a && $a->status === 'completed')
                      <strong>{{ number_format($a->final_score, 1) }}</strong> / 100
                      <span class="text-xs text-muted">({{ $a->category }})</span>
                    @else
                      —
                    @endif
                  </td>
                  <td>
                    <a href="{{ route('assessments.edit', [$selectedPeriod, $emp]) }}" class="btn {{ $a && $a->status === 'completed' ? 'btn-outline' : 'btn-primary' }} btn-sm">
                      {{ $a && $a->status === 'completed' ? 'Koreksi Nilai →' : 'Mulai Penilaian →' }}
                    </a>
                  </td>
                </tr>
              @endforeach
            </tbody>
          </table>
        </div>
      @endif
    </div>
  @endif
@endsection
