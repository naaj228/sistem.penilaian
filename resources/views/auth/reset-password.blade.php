@extends('layouts.guest')
@section('title', 'Atur Ulang Password')

@section('content')
  <p class="text-xs font-semibold" style="letter-spacing: 1px;">PEMULIHAN AKUN</p>
  <h2 class="text-3xl font-semibold" style="margin-top: 14px;">Atur Ulang Password</h2>
  <p class="text-sm text-muted" style="margin-top: 6px;">Masukkan password baru Anda di bawah ini.</p>

  @if($errors->any())
    <div class="alert alert-danger" style="margin-top: 16px; margin-bottom: 0;">{{ $errors->first() }}</div>
  @endif

  <form action="{{ route('password.update') }}" method="POST" style="margin-top: 24px;">
    @csrf
    <input type="hidden" name="token" value="{{ $token }}">

    <div class="form-group">
      <label class="form-label" for="email">Surel Perusahaan</label>
      <input type="email" id="email" name="email" class="form-control" value="{{ old('email', $email) }}" required>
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
      Simpan Password Baru
    </button>
  </form>
@endsection
