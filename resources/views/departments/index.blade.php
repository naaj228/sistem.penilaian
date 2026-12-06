@extends('layouts.app')
@section('title', 'Kelola Departemen')

@section('content')
  <div class="page-head">
    <div>
      <p class="page-eyebrow">DATA INDUK / DEPARTEMEN</p>
      <h1 class="page-title">Kelola Departemen</h1>
      <p class="page-subtitle">Tambahkan departemen dan tetapkan tepat satu Supervisor aktif untuk setiap departemen.</p>
    </div>
  </div>

  <div class="grid-sidebar-right">
    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 16px;">Daftar Departemen</h2>
      @if($departments->isEmpty())
        <div class="empty-state">
          <p class="font-semibold">Belum Ada Departemen</p>
          <p class="text-xs text-muted" style="margin-top: 4px;">Gunakan formulir di samping untuk menambahkan departemen baru dan menetapkan Supervisor aktif.</p>
        </div>
      @else
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Departemen</th>
                <th>Kode</th>
                <th>Karyawan</th>
                <th>Supervisor Aktif</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              @foreach($departments as $dept)
                <tr>
                  <td><a href="{{ route('departments.show', $dept) }}" class="font-bold" style="text-decoration: underline;">{{ $dept->name }}</a></td>
                  <td><span class="badge">{{ $dept->code }}</span></td>
                  <td>{{ $dept->employees_count }}</td>
                  <td>
                    <form action="{{ route('departments.update', $dept) }}" method="POST" style="display: flex; gap: 6px; align-items: center;">
                      @csrf
                      @method('PUT')
                      <input type="hidden" name="name" value="{{ $dept->name }}">
                      <input type="hidden" name="code" value="{{ $dept->code }}">
                      <select name="supervisor_id" class="form-control" style="height: 34px; font-size: 12px; min-width: 170px;" required>
                        <option value="">-- Pilih Supervisor --</option>
                        @foreach($supervisors as $sup)
                          <option value="{{ $sup->id }}" {{ $dept->supervisor_id === $sup->id ? 'selected' : '' }}>{{ $sup->name }}</option>
                        @endforeach
                      </select>
                      <button type="submit" class="btn btn-outline btn-sm">Simpan</button>
                    </form>
                  </td>
                  <td><a href="{{ route('departments.show', $dept) }}" class="btn btn-outline btn-sm">Detail →</a></td>
                </tr>
              @endforeach
            </tbody>
          </table>
        </div>
      @endif
    </div>

    <div class="card">
      <h2 class="text-lg" style="margin-bottom: 14px;">+ Tambah Departemen</h2>
      @if($supervisors->isEmpty())
        <div class="alert alert-warning" style="margin-bottom: 0;">
          Belum ada akun dengan role <strong>Supervisor</strong>. Buat akun Supervisor terlebih dahulu di menu <a href="{{ route('employees.create') }}" style="text-decoration: underline;">Tambah Karyawan</a>.
        </div>
      @else
        <form action="{{ route('departments.store') }}" method="POST">
          @csrf
          <div class="form-group">
            <label class="form-label" for="name">Nama Departemen</label>
            <input type="text" id="name" name="name" class="form-control" value="{{ old('name') }}" required placeholder="Contoh: Operasional">
          </div>
          <div class="form-group">
            <label class="form-label" for="code">Kode Departemen</label>
            <input type="text" id="code" name="code" class="form-control" value="{{ old('code') }}" required placeholder="Contoh: OPR">
          </div>
          <div class="form-group">
            <label class="form-label" for="supervisor_id">Supervisor Aktif</label>
            <select id="supervisor_id" name="supervisor_id" class="form-control" required>
              <option value="">-- Pilih Supervisor --</option>
              @foreach($supervisors as $sup)
                <option value="{{ $sup->id }}" {{ (string) old('supervisor_id') === (string) $sup->id ? 'selected' : '' }}>
                  {{ $sup->name }} ({{ $sup->nik }})
                </option>
              @endforeach
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Simpan Departemen</button>
        </form>
      @endif
    </div>
  </div>
@endsection
