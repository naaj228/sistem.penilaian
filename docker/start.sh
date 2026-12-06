#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"

# Sesuaikan port Apache dengan environment variable PORT dari Render/Koyeb
sed -i "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -i "s/:80/:${PORT}/g" /etc/apache2/sites-available/000-default.conf

# Cache konfigurasi & rute untuk performa optimal
php artisan config:clear
php artisan route:cache
php artisan view:cache

# Jalankan migrasi & seeder (aman dijalankan berulang karena memakai firstOrCreate/updateOrCreate)
php artisan migrate --force
php artisan db:seed --force

exec apache2-foreground
