import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
});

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
    <html lang="id" className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
