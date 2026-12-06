<?php

namespace Database\Seeders;

use App\Models\KpiIndicator;
use Illuminate\Database\Seeder;

class KpiIndicatorSeeder extends Seeder
{
    public function run(): void
    {
        $indicators = [
            [
                'name' => 'Produktivitas Kerja',
                'description' => 'Pencapaian target dan volume pekerjaan sesuai tanggung jawab jabatan.',
                'weight' => 30,
                'sort_order' => 1,
            ],
            [
                'name' => 'Kualitas Pekerjaan',
                'description' => 'Ketelitian, kerapian, dan mutu hasil pekerjaan yang diserahkan.',
                'weight' => 25,
                'sort_order' => 2,
            ],
            [
                'name' => 'Ketepatan Waktu',
                'description' => 'Penyelesaian tugas dan pelaporan sesuai tenggat waktu yang ditetapkan.',
                'weight' => 15,
                'sort_order' => 3,
            ],
            [
                'name' => 'Kepatuhan terhadap SOP',
                'description' => 'Ketaatan terhadap prosedur operasional standar dan aturan perusahaan.',
                'weight' => 20,
                'sort_order' => 4,
            ],
            [
                'name' => 'Kerja Sama Tim',
                'description' => 'Kolaborasi, komunikasi, dan kontribusi aktif dalam tim kerja.',
                'weight' => 10,
                'sort_order' => 5,
            ],
        ];

        foreach ($indicators as $item) {
            KpiIndicator::updateOrCreate(
                ['name' => $item['name']],
                $item
            );
        }
    }
}
