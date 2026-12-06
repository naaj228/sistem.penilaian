@extends('layouts.guest')
@section('title', 'Ganti Password Sementara')

@section('content')
  <p class="text-xs font-semibold" style="letter-spacing: 1px;">KEAMANAN AKUN</p>
  <h2 class="text-3xl font-semibold" style="margin-top: 14px;">Ganti Password Sementara</h2>
  <p class="text-sm text-muted" style="margin-top: 6px;">Demi keamanan, Anda wajib mengganti password sementara sebelum mengakses sistem.</p>

  @if(session('warning'))
    <div class="alert alert-warning" style="margin-top: 16px; margin-bottom: 0;">{{ session('warning') }}</div>
  @endif
  @if($errors->any())
    <div class="alert alert-danger" style="margin-top: 16px; margin-bottom: 0;">{{ $errors->first() }}</div>
  @endif

  <form action="{{ route('password.change.update') }}" method="POST" style="margin-top: 24px;">
    @csrf
    <div class="form-group">
      <label class="form-label" for="current_password">Password Sementara Saat Ini</label>
      <div class="password-wrapper">
        <input type="password" id="current_password" name="current_password" class="form-control" required>
        @include('auth._eye-toggle')
      </div>
    </div>

    <div class="form-group">
      <label class="form-label" for="password">Password Baru (min. 8 karakter)</label>
      <div class="password-wrapper">
        <input type="password" id="password" name="password" class="form-control" required minlength="8">
        @include('auth._eye-toggle')
      </div>
    </div>

    <div class="form-group">
      <label class="form-label" for="password_confirmation">Konfirmasi Password Baru</label>
      <div class="password-wrapper">
        <input type="password" id="password_confirmation" name="password_confirmation" class="form-control" required minlength="8">
        @include('auth._eye-toggle')
      </div>
    </div>

    <button type="submit" class="btn btn-primary btn-block" style="padding: 14px;">
      Perbarui Password & Masuk →
    </button>
  </form>

  <form action="{{ route('logout') }}" method="POST" style="margin-top: 12px;">
    @csrf
    <button type="submit" class="btn btn-outline btn-block">Keluar</button>
  </form>
@endsection
