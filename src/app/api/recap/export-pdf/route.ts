import { NextResponse, type NextRequest } from 'next/server';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getCurrentUserProfile } from '@/lib/auth';
import { formatDateId, formatScore } from '@/lib/constants';
import { buildRecapData } from '@/lib/recap';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const profile = await getCurrentUserProfile();
  if (
    !profile ||
    !profile.is_active ||
    !['admin_hrd', 'manager_hrd'].includes(profile.role)
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const periodId = searchParams.get('period_id');
  const departmentId = searchParams.get('department_id');

  const data = await buildRecapData(periodId ?? undefined, departmentId ?? undefined);

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  doc.setFontSize(14);
  doc.setTextColor(75, 52, 44);
  doc.text('PT MEGA JAYA — LAPORAN PENILAIAN KINERJA KARYAWAN', 14, 16);

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(
    `Periode: ${data.selectedPeriod?.name ?? 'Semua Periode'} | Departemen: ${
      data.selectedDepartment?.name ?? 'Semua Departemen'
    } | Dicetak: ${formatDateId(new Date().toISOString(), true)}`,
    14,
    22
  );

  doc.setFontSize(9);
  doc.setTextColor(50, 50, 50);
  doc.text(
    `Total Karyawan: ${data.rows.length} | Selesai Dinilai: ${data.completedCount} | Belum Dinilai: ${data.pendingCount} | Rata-Rata Nilai: ${data.avgScore}`,
    14,
    28
  );

  const tableRows = data.rows.map((r, index) => [
    String(index + 1),
    r.employee.nik,
    r.employee.name,
    r.department?.name ?? '—',
    r.period?.name ?? '—',
    r.supervisorName ?? '—',
    r.status === 'completed' ? 'Sudah Dinilai' : 'Belum Dinilai',
    r.final_score !== null ? formatScore(r.final_score) : '—',
    r.category ?? '—',
  ]);

  autoTable(doc, {
    startY: 33,
    head: [
      [
        'No',
        'NIK',
        'Nama Karyawan',
        'Departemen',
        'Periode',
        'Supervisor Penilai',
        'Status',
        'Nilai Akhir (0–100)',
        'Kategori',
      ],
    ],
    body: tableRows,
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [75, 52, 44], textColor: 255 },
    alternateRowStyles: { fillColor: [250, 247, 240] },
  });

  const arrayBuffer = doc.output('arraybuffer');
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, '')
    .slice(0, 14);
  const filename = `Laporan_Penilaian_Kinerja_Mega_Jaya_${timestamp}.pdf`;

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
