@extends('layouts.app')
@section('title', 'Periode Penilaian')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">KONFIGURASI PENILAIAN</p>
      <h1 class="page-title">Manajemen Periode Penilaian</h1>
      <p class="page-subtitle">Buat periode bulanan, buka periode untuk penilaian Supervisor, tutup periode setelah seluruh karyawan selesai dinilai, atau buka kembali jika diperlukan koreksi.</p>
    </div>
  </div>

  <div class="grid-sidebar-right">
    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 16px;">Daftar Periode Bulanan</h2>
      @if($periods->isEmpty())
        <div class="empty-state">
          <p class="font-semibold">Belum Ada Periode Penilaian</p>
          <p class="text-xs text-muted" style="margin-top: 4px;">Buat periode penilaian baru melalui formulir di samping.</p>
        </div>
      @else
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Periode</th>
                <th>Status</th>
                <th>Progres Penilaian</th>
                <th>Dibuka / Ditutup</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              @foreach($periods as $period)
                <tr>
                  <td><strong>{{ $period->name }}</strong></td>
                  <td>
                    @if($period->status === 'open')
                      <span class="badge badge-success">Terbuka</span>
                    @elseif($period->status === 'closed')
                      <span class="badge">Ditutup</span>
                    @else
                      <span class="badge badge-warning">Draft</span>
                    @endif
                  </td>
                  <td>{{ $period->completed_count }} / {{ $period->total_employees }} karyawan</td>
                  <td class="text-xs text-muted">
                    @if($period->opened_at) Dibuka: {{ $period->opened_at->format('d M Y') }}<br>@endif
                    @if($period->closed_at) Ditutup: {{ $period->closed_at->format('d M Y') }} @endif
                  </td>
                  <td>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                      @if($period->status === 'draft')
                        <form action="{{ route('periods.open', $period) }}" method="POST">
                          @csrf
                          <button type="submit" class="btn btn-primary btn-sm">Buka Periode →</button>
                        </form>
                      @elseif($period->status === 'open')
                        <form action="{{ route('periods.close', $period) }}" method="POST" onsubmit="return confirm('Tutup periode {{ $period->name }}? Pastikan seluruh karyawan sudah dinilai.')">
                          @csrf
                          <button type="submit" class="btn btn-outline btn-sm">Tutup Periode</button>
                        </form>
                      @elseif($period->status === 'closed')
                        <form action="{{ route('periods.open', $period) }}" method="POST" onsubmit="return confirm('Buka kembali periode {{ $period->name }} untuk koreksi Supervisor?')">
                          @csrf
                          <button type="submit" class="btn btn-outline btn-sm">Buka Kembali</button>
                        </form>
                      @endif
                    </div>
                  </td>
                </tr>
              @endforeach
            </tbody>
          </table>
        </div>
      @endif
    </div>

    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 14px;">+ Buat Periode Baru</h2>
      @php
        $months = [
          1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
          5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
          9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
        ];
      @endphp
      <form action="{{ route('periods.store') }}" method="POST">
        @csrf
        <div class="form-group">
          <label class="form-label" for="month">Bulan</label>
          <select id="month" name="month" class="form-control" required>
            @foreach($months as $num => $label)
              <option value="{{ $num }}" {{ (int) old('month', date('n')) === $num ? 'selected' : '' }}>{{ $label }}</option>
            @endforeach
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="year">Tahun</label>
          <input type="number" id="year" name="year" class="form-control" value="{{ old('year', date('Y')) }}" min="2024" max="2050" required>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Buat Periode (Draft)</button>
      </form>
    </div>
  </div>
@endsection
