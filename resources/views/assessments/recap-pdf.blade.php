<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Laporan Penilaian Kinerja - PT Mega Jaya</title>
  <style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #333; }
    h1 { font-size: 16px; margin-bottom: 2px; color: #4b342c; }
    .meta { font-size: 10px; color: #666; margin-bottom: 14px; }
    .summary { margin-bottom: 14px; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #ccc; padding: 7px 8px; text-align: left; }
    th { background-color: #4b342c; color: #fff; font-weight: bold; }
    tr:nth-child(even) { background-color: #faf7f0; }
  </style>
</head>
<body>
  <h1>PT MEGA JAYA — LAPORAN PENILAIAN KINERJA KARYAWAN</h1>
  <div class="meta">
    Periode: <strong>{{ $selectedPeriod?->name ?? 'Semua Periode' }}</strong> |
    Departemen: <strong>{{ $selectedDepartment?->name ?? 'Semua Departemen' }}</strong> |
    Dicetak: {{ now()->format('d/m/Y H:i') }}
  </div>

  <div class="summary">
    Total Karyawan: <strong>{{ $rows->count() }}</strong> |
    Selesai Dinilai: <strong>{{ $completedCount }}</strong> |
    Belum Dinilai: <strong>{{ $pendingCount }}</strong> |
    Rata-Rata Nilai: <strong>{{ $avgScore }}</strong>
  </div>

  <table>
    <thead>
      <tr>
        <th>No</th>
        <th>NIK</th>
        <th>Nama Karyawan</th>
        <th>Departemen</th>
        <th>Periode</th>
        <th>Supervisor Penilai</th>
        <th>Status</th>
        <th>Nilai Akhir (0–100)</th>
        <th>Kategori</th>
      </tr>
    </thead>
    <tbody>
      @foreach($rows as $i => $r)
        <tr>
          <td>{{ $i + 1 }}</td>
          <td>{{ $r->employee->nik }}</td>
          <td>{{ $r->employee->name }}</td>
          <td>{{ $r->department?->name ?? '—' }}</td>
          <td>{{ $r->period?->name ?? '—' }}</td>
          <td>{{ $r->supervisor?->name ?? '—' }}</td>
          <td>{{ $r->status === 'completed' ? 'Sudah Dinilai' : 'Belum Dinilai' }}</td>
          <td>{{ $r->final_score !== null ? number_format($r->final_score, 1) : '—' }}</td>
          <td>{{ $r->category ?? '—' }}</td>
        </tr>
      @endforeach
    </tbody>
  </table>
</body>
</html>
