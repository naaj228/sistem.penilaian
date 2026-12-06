<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>@yield('title', 'Masuk') — Mega Jaya SDM & Kinerja</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{{ asset('css/megajaya.css') }}">
</head>
<body>
  <div class="auth-grid">
    <section class="login-hero">
      <div>
        <p class="brand-title">MEGA JAYA</p>
        <p class="brand-subtitle">SISTEM INFORMASI SUMBER DAYA MANUSIA</p>
      </div>
      <div class="hero-content">
        <h1 class="hero-headline">
          Kinerja terukur.<br>
          Potensi bertumbuh.
        </h1>
        <p class="hero-desc">
          Satu ruang terpadu untuk penilaian yang objektif, transparan, dan selaras dengan tujuan bersama.
        </p>
      </div>
      <p class="brand-subtitle">PT MEGA JAYA &nbsp;/&nbsp; SDM & KINERJA</p>
    </section>

    <section class="login-form-wrapper">
      <div class="login-card-outer">
        <div class="login-card-inner">
          @yield('content')
        </div>
      </div>
    </section>
  </div>

  <script>
    document.querySelectorAll('.password-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const input = this.parentElement.querySelector('input');
        const eyeOpen = this.querySelector('.icon-eye-open');
        const eyeClosed = this.querySelector('.icon-eye-closed');
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        if (eyeOpen && eyeClosed) {
          eyeOpen.classList.toggle('hidden', isHidden);
          eyeClosed.classList.toggle('hidden', !isHidden);
        }
      });
    });
  </script>
</body>
</html>
