FROM php:8.3-fpm-alpine

RUN apk add --no-cache \
        libzip-dev icu-dev libpng-dev libjpeg-turbo-dev freetype-dev \
        oniguruma-dev git nginx \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo_mysql mbstring xml intl gd zip opcache \
    && curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

WORKDIR /var/www/html
COPY backend/ ./

RUN composer install --no-dev --no-interaction --optimize-autoloader \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 9000
CMD ["php-fpm"]
