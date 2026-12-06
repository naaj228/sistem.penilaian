<html>
<head>
  <meta charset="UTF-8">
</head>
<body>
  <table border="1">
    <thead>
      <tr>
        <th colspan="8" style="font-weight:bold; font-size:14px;">PT MEGA JAYA — REKAP PENILAIAN KINERJA KARYAWAN</th>
      </tr>
      <tr>
        <th colspan="8">Periode: {{ $selectedPeriod?->name ?? 'Semua' }} | Departemen: {{ $selectedDepartment?->name ?? 'Semua' }} | Rata-rata: {{ $avgScore }}</th>
      </tr>
      <tr style="background-color:#e8e1d1; font-weight:bold;">
        <th>No</th>
        <th>NIK</th>
        <th>Nama Karyawan</th>
        <th>Departemen</th>
        <th>Periode</th>
        <th>Supervisor Penilai</th>
        <th>Status</th>
        <th>Nilai Akhir (0-100)</th>
      </tr>
    </thead>
    <tbody>
      @foreach($rows as $i => $r)
        <tr>
          <td>{{ $i + 1 }}</td>
          <td>{{ $r->employee->nik }}</td>
          <td>{{ $r->employee->name }}</td>
          <td>{{ $r->department?->name ?? '-' }}</td>
          <td>{{ $r->period?->name ?? '-' }}</td>
          <td>{{ $r->supervisor?->name ?? '-' }}</td>
          <td>{{ $r->status === 'completed' ? 'Sudah Dinilai' : 'Belum Dinilai' }}</td>
          <td>{{ $r->final_score !== null ? number_format($r->final_score, 1) : '-' }}</td>
        </tr>
      @endforeach
    </tbody>
  </table>
</body>
</html>
