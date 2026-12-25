FROM php:8.2-apache

RUN a2enmod rewrite headers

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

RUN printf '<Directory /var/www/html/public>\n    Options -Indexes\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/littlenote.conf \
    && a2enconf littlenote

WORKDIR /var/www/html

COPY .htaccess router.php /var/www/html/
COPY src/ /var/www/html/src/
COPY public/ /var/www/html/public/
COPY bin/ /var/www/html/bin/

RUN chmod -R a+rX /var/www/html/.htaccess /var/www/html/router.php /var/www/html/src /var/www/html/public /var/www/html/bin \
    && mkdir -p /var/www/html/private \
    && chown -R www-data:www-data /var/www/html/private \
    && chmod 700 /var/www/html/private

EXPOSE 80

CMD ["sh", "-c", "mkdir -p /var/www/html/private && chown -R www-data:www-data /var/www/html/private && chmod 700 /var/www/html/private && exec apache2-foreground"]
