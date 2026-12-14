#!/bin/bash
# Paleidžiama kiekvieną kartą startuojant App Service konteineriui.
APP=/home/site/wwwroot
DATA=/home/data/ukio-storage   # nuolatinė vieta, kurios NEištrina naujas diegimas

# 1. Nginx root -> public/ (perkraunama iškart, kad starto metu nebūtų matomas projekto katalogas)
cp $APP/azure/nginx-default /etc/nginx/sites-available/default
service nginx reload

# 2. Įkeltos nuotraukos laikomos /home/data, kad neišnyktų po kito diegimo
mkdir -p $DATA
cp -rn $APP/storage/app/public/. $DATA/ 2>/dev/null
rm -rf $APP/storage/app/public
ln -s $DATA $APP/storage/app/public

cd $APP
php artisan storage:link --force
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
