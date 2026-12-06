'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ROLE_LABELS } from '@/lib/constants';
import { logoutAction } from '@/app/actions/auth';
import type { AssessmentPeriod, Profile } from '@/lib/types';

interface AppShellProps {
  user: Profile;
  openPeriod: AssessmentPeriod | null;
  children: React.ReactNode;
}

export function AppShell({ user, openPeriod, children }: AppShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (prefixes: string[]) =>
    prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const isAdmin = user.role === 'admin_hrd';
  const isManager = user.role === 'manager_hrd';
  const isSupervisor = user.role === 'supervisor';
  const isEmployee = user.role === 'karyawan';

  return (
    <>
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div>
            <p className="brand-title" style={{ fontSize: '20px' }}>
              MEGA JAYA
            </p>
            <p className="brand-subtitle">SISTEM SDM &amp; KINERJA</p>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Tutup menu"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav">
          <Link
            href="/dashboard"
            prefetch={false}
            className={`nav-link ${isActive(['/dashboard']) ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Beranda
          </Link>

          {(isAdmin || isManager) && (
            <Link
              href="/employees"
              prefetch={false}
              className={`nav-link ${isActive(['/employees']) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              Data Karyawan
            </Link>
          )}

          {isAdmin && (
            <>
              <Link
                href="/departments"
                prefetch={false}
                className={`nav-link ${isActive(['/departments']) ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                Kelola Departemen
              </Link>
              <Link
                href="/periods"
                prefetch={false}
                className={`nav-link ${isActive(['/periods']) ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                Periode Penilaian
              </Link>
            </>
          )}

          <Link
            href="/kpi-indicators"
            prefetch={false}
            className={`nav-link ${isActive(['/kpi-indicators']) ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Indikator KPI
          </Link>

          {isSupervisor && (
            <Link
              href="/team-assessments"
              prefetch={false}
              className={`nav-link ${isActive(['/team-assessments']) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              Penilaian Tim
            </Link>
          )}

          {(isAdmin || isManager) && (
            <Link
              href="/recap"
              prefetch={false}
              className={`nav-link ${isActive(['/recap']) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              Rekap Penilaian
            </Link>
          )}

          {isEmployee && (
            <Link
              href="/my-results"
              prefetch={false}
              className={`nav-link ${
                isActive(['/my-results', '/assessments']) ? 'active' : ''
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              Hasil Penilaian Saya
            </Link>
          )}
        </nav>

        <div className="sidebar-period-card">
          <p style={{ fontSize: '10px', fontWeight: 700 }}>PERIODE AKTIF</p>
          {openPeriod ? (
            <>
              <p style={{ fontSize: '14px', fontWeight: 700, margin: '4px 0' }}>
                {openPeriod.name}
              </p>
              <p className="text-muted" style={{ fontSize: '11px' }}>
                Status: Terbuka
              </p>
            </>
          ) : (
            <p style={{ fontSize: '13px', fontWeight: 600, margin: '4px 0' }}>
              Tidak ada periode terbuka
            </p>
          )}
        </div>

        <form action={logoutAction} style={{ marginTop: '12px' }}>
          <button
            type="submit"
            className="nav-link"
            style={{ color: 'var(--danger)' }}
          >
            Keluar Akun ↗
          </button>
        </form>
      </aside>

      <div className="main-wrapper">
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="menu-toggle-btn"
              aria-label="Buka menu"
              onClick={() => setSidebarOpen(true)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <span className="brand-title" style={{ fontSize: '18px' }}>
              MEGA JAYA
            </span>
          </div>
          <div className="user-badge">
            <span className="badge">{ROLE_LABELS[user.role]}</span>
            <div className="user-badge-meta">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-muted">{user.job_title}</p>
            </div>
          </div>
        </header>

        <div className="mobile-nav-bar">
          <Link
            href="/dashboard"
            prefetch={false}
            className={`mobile-nav-btn ${isActive(['/dashboard']) ? 'active' : ''}`}
          >
            Beranda
          </Link>
          {(isAdmin || isManager) && (
            <Link
              href="/employees"
              prefetch={false}
              className={`mobile-nav-btn ${isActive(['/employees']) ? 'active' : ''}`}
            >
              Karyawan
            </Link>
          )}
          {isAdmin && (
            <>
              <Link
                href="/departments"
                prefetch={false}
                className={`mobile-nav-btn ${isActive(['/departments']) ? 'active' : ''}`}
              >
                Departemen
              </Link>
              <Link
                href="/periods"
                prefetch={false}
                className={`mobile-nav-btn ${isActive(['/periods']) ? 'active' : ''}`}
              >
                Periode
              </Link>
            </>
          )}
          <Link
            href="/kpi-indicators"
            prefetch={false}
            className={`mobile-nav-btn ${isActive(['/kpi-indicators']) ? 'active' : ''}`}
          >
            KPI
          </Link>
          {isSupervisor && (
            <Link
              href="/team-assessments"
              prefetch={false}
              className={`mobile-nav-btn ${isActive(['/team-assessments']) ? 'active' : ''}`}
            >
              Penilaian Tim
            </Link>
          )}
          {(isAdmin || isManager) && (
            <Link
              href="/recap"
              prefetch={false}
              className={`mobile-nav-btn ${isActive(['/recap']) ? 'active' : ''}`}
            >
              Rekap
            </Link>
          )}
          {isEmployee && (
            <Link
              href="/my-results"
              prefetch={false}
              className={`mobile-nav-btn ${
                isActive(['/my-results', '/assessments']) ? 'active' : ''
              }`}
            >
              Hasil Saya
            </Link>
          )}
        </div>

        <main className="page-container">{children}</main>
      </div>
    </>
  );
}
