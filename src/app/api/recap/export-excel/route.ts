import { NextResponse, type NextRequest } from 'next/server';
import ExcelJS from 'exceljs';
import { getCurrentUserProfile } from '@/lib/auth';
import { formatScore } from '@/lib/constants';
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

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Rekap Penilaian KPI');

  sheet.mergeCells('A1:I1');
  sheet.getCell('A1').value =
    'PT MEGA JAYA — REKAP PENILAIAN KINERJA KARYAWAN';
  sheet.getCell('A1').font = { bold: true, size: 13 };

  sheet.mergeCells('A2:I2');
  sheet.getCell('A2').value = `Periode: ${
    data.selectedPeriod?.name ?? 'Semua'
  } | Departemen: ${
    data.selectedDepartment?.name ?? 'Semua'
  } | Rata-rata: ${data.avgScore}`;

  const headerRow = sheet.addRow([
    'No',
    'NIK',
    'Nama Karyawan',
    'Departemen',
    'Periode',
    'Supervisor Penilai',
    'Status',
    'Nilai Akhir (0-100)',
    'Kategori',
  ]);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4B342C' },
    };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  });

  data.rows.forEach((r, index) => {
    const row = sheet.addRow([
      index + 1,
      r.employee.nik,
      r.employee.name,
      r.department?.name ?? '-',
      r.period?.name ?? '-',
      r.supervisorName ?? '-',
      r.status === 'completed' ? 'Sudah Dinilai' : 'Belum Dinilai',
      r.final_score !== null ? Number(formatScore(r.final_score)) : '-',
      r.category ?? '-',
    ]);
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  });

  sheet.columns = [
    { width: 6 },
    { width: 14 },
    { width: 26 },
    { width: 20 },
    { width: 18 },
    { width: 24 },
    { width: 16 },
    { width: 18 },
    { width: 16 },
  ];

  const buffer = await workbook.xlsx.writeBuffer();
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, '')
    .slice(0, 14);
  const filename = `Laporan_Penilaian_Kinerja_Mega_Jaya_${timestamp}.xlsx`;

  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
