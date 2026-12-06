import type { Metadata } from 'next';
import './globals.css';

export const preferredRegion = 'sin1';

export const metadata: Metadata = {
  title: 'Mega Jaya — Sistem Informasi SDM & Kinerja Karyawan',
  description:
    'Sistem Penilaian Kinerja Karyawan berbasis KPI untuk PT Mega Jaya menggunakan Next.js dan Supabase.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
