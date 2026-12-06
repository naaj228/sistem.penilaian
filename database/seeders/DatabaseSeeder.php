<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(KpiIndicatorSeeder::class);

        // Akun Admin HRD awal agar sistem dapat langsung diakses setelah migrasi
        User::firstOrCreate(
            ['email' => 'admin@megajaya.co.id'],
            [
                'name' => 'Admin HRD Mega Jaya',
                'nik' => 'MJ-ADM-001',
                'password' => Hash::make('password123'),
                'must_change_password' => false,
                'role' => User::ROLE_ADMIN_HRD,
                'job_title' => 'Administrator HRD',
                'department_id' => null,
                'is_active' => true,
            ]
        );
    }
}
