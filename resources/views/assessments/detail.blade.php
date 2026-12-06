@extends('layouts.app')
@section('title', 'Rincian Hasil Penilaian')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">RINCIAN HASIL PENILAIAN · {{ $assessment->period->name }}</p>
      <h1 class="page-title">{{ $assessment->employee->name }}</h1>
      <p class="page-subtitle">
        {{ $assessment->employee->nik }} · {{ $assessment->department->name }} · Supervisor Penilai: <strong>{{ $assessment->supervisor->name }}</strong>
      </p>
    </div>
    <a href="{{ url()->previous() }}" class="btn btn-outline">← Kembali</a>
  </div>

  <div class="grid-sidebar-right">
    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 16px;">Rincian Nilai per Indikator KPI</h2>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Indikator KPI</th>
              <th>Bobot</th>
              <th>Skor (1–5)</th>
              <th>Nilai Konversi</th>
              <th>Nilai Tertimbang</th>
            </tr>
          </thead>
          <tbody>
            @foreach($assessment->details as $d)
              <tr>
                <td>
                  <strong>{{ $d->indicator->name }}</strong>
                  <div class="text-xs text-muted">{{ $guidelines[$d->score]['category'] ?? '' }}</div>
                </td>
                <td>{{ $d->indicator->weight }}%</td>
                <td><strong>{{ $d->score }}</strong> / 5</td>
                <td>{{ $d->converted_score }}</td>
                <td><strong>{{ number_format($d->weighted_score, 2) }}</strong></td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>

      @if($assessment->notes)
        <div style="margin-top: 20px; padding: 14px; background: var(--bg-light); border-radius: 10px;">
          <p class="text-xs font-bold">CATATAN SUPERVISOR:</p>
          <p class="text-sm" style="margin-top: 4px;">{{ $assessment->notes }}</p>
        </div>
      @endif
    </div>

    <div class="card-dark">
      <div>
        <p class="card-label">NILAI AKHIR (SKALA 0–100)</p>
        <p class="card-big-value">{{ number_format($assessment->final_score, 1) }}</p>
        <p class="text-sm">Kategori: <strong>{{ $assessment->category }}</strong></p>
        <p class="text-xs" style="color: var(--text-accent); margin-top: 10px;">
          Dinilai pada: {{ $assessment->assessed_at?->format('d M Y, H:i') ?? '—' }}
        </p>
      </div>
    </div>
  </div>
@endsection
