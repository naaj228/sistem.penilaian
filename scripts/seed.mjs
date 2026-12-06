import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile() {
  const candidates = ['.env.local', '.env'];
  for (const filename of candidates) {
    const filePath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const idx = line.indexOf('=');
        if (idx === -1) continue;
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (!(key in process.env)) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnvFile();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const KPI_INDICATORS = [
  {
    name: 'Produktivitas Kerja',
    description: 'Pencapaian target dan volume pekerjaan sesuai tanggung jawab jabatan.',
    weight: 30,
    sort_order: 1,
  },
  {
    name: 'Kualitas Pekerjaan',
    description: 'Ketelitian, kerapian, dan mutu hasil pekerjaan yang diserahkan.',
    weight: 25,
    sort_order: 2,
  },
  {
    name: 'Ketepatan Waktu',
    description: 'Penyelesaian tugas dan pelaporan sesuai tenggat waktu yang ditetapkan.',
    weight: 15,
    sort_order: 3,
  },
  {
    name: 'Kepatuhan terhadap SOP',
    description: 'Ketaatan terhadap prosedur operasional standar dan aturan perusahaan.',
    weight: 20,
    sort_order: 4,
  },
  {
    name: 'Kerja Sama Tim',
    description: 'Kolaborasi, komunikasi, dan kontribusi aktif dalam tim kerja.',
    weight: 10,
    sort_order: 5,
  },
];

async function seedKpiIndicators() {
  for (const item of KPI_INDICATORS) {
    const { error } = await supabase
      .from('kpi_indicators')
      .upsert(item, { onConflict: 'name' });
    if (error) {
      throw new Error(`Gagal seed KPI "${item.name}": ${error.message}`);
    }
  }
  console.log('✓ 5 indikator KPI berhasil di-seed (total bobot 100%).');
}

async function seedAdminUser() {
  const email = 'admin@megajaya.co.id';
  const password = 'password123';

  const { data: existingUsers, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (listErr) {
    throw new Error(`Gagal memeriksa daftar auth users: ${listErr.message}`);
  }

  let authUser = existingUsers.users.find((u) => u.email?.toLowerCase() === email);

  if (!authUser) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: 'Admin HRD Mega Jaya' },
    });
    if (error || !data.user) {
      throw new Error(`Gagal membuat user auth Admin HRD: ${error?.message}`);
    }
    authUser = data.user;
    console.log('✓ Akun Supabase Auth Admin HRD dibuat.');
  } else {
    console.log('• Akun Supabase Auth Admin HRD sudah ada.');
  }

  const { error: profileErr } = await supabase.from('profiles').upsert(
    {
      id: authUser.id,
      name: 'Admin HRD Mega Jaya',
      nik: 'MJ-ADM-001',
      email,
      must_change_password: false,
      role: 'admin_hrd',
      job_title: 'Administrator HRD',
      department_id: null,
      is_active: true,
    },
    { onConflict: 'id' }
  );

  if (profileErr) {
    throw new Error(`Gagal upsert profil Admin HRD: ${profileErr.message}`);
  }

  console.log('✓ Profil Admin HRD siap: admin@megajaya.co.id / password123');
}

async function main() {
  await seedKpiIndicators();
  await seedAdminUser();
  console.log('Selesai! Sistem siap digunakan.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
