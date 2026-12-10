#!/bin/sh
set -e

cd /var/www/html

# Siapkan .env dari contoh bila clone bersih belum punya.
if [ ! -f .env ]; then
    cp .env.example .env
fi

# APP_KEY wajib ada sebelum aplikasi bisa menyentuh enkripsi/sesi.
if ! grep -q '^APP_KEY=base64:' .env; then
    php artisan key:generate --force
fi

mkdir -p storage/app/privat storage/app/public \
    storage/framework/sessions storage/framework/views storage/framework/cache/data \
    storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache || true

php artisan config:clear || true
php artisan migrate --force

# Seed hanya saat database masih kosong (pertama kali setup).
JUMLAH=$(php artisan tinker --execute='echo \App\Models\User::count();' 2>/dev/null | grep -E '^[0-9]+$' | tail -n 1)
if [ -z "$JUMLAH" ] || [ "$JUMLAH" = "0" ]; then
    php artisan db:seed --force
fi

php artisan storage:link || true

exec "$@"
