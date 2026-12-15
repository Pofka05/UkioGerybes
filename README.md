# Ūkio Gėrybės

Ūkininkų produkcijos platforma: ūkininkai skelbia savo produktus, pirkėjai juos naršo ir palieka atsiliepimus, o administratorius tvirtina turinį ir valdo naudotojus.

Projektas sukurtas modulio „Saityno taikomųjų programų projektavimas“ laboratoriniams darbams (IFK-4, Povilas Dainauskas).

- **Veikianti sistema:** https://ukiogerybes.azurewebsites.net
- **API bazinis adresas:** `https://ukiogerybes.azurewebsites.net/api/v1`
- **API specifikacija (OpenAPI 3.0):** [`docs/openapi.yaml`](docs/openapi.yaml)

## Turinys

1. [Sistemos paskirtis](#sistemos-paskirtis)
2. [Funkciniai reikalavimai](#funkciniai-reikalavimai)
3. [Technologijos ir architektūra](#technologijos-ir-architektūra)
4. [Duomenų modelis](#duomenų-modelis)
5. [Autentifikacija ir rolės](#autentifikacija-ir-rolės)
6. [API metodai](#api-metodai)
7. [Paleidimas lokaliai](#paleidimas-lokaliai)
8. [Demonstraciniai naudotojai](#demonstraciniai-naudotojai)
9. [Diegimas į Azure](#diegimas-į-azure)
10. [Saugyklos struktūra ir šakos](#saugyklos-struktūra-ir-šakos)

## Sistemos paskirtis

Sistema leidžia smulkiems ūkininkams pristatyti savo produkciją (pieno produktus, daržoves, vaisius, medų ir kt.) vienoje vietoje, o pirkėjams patogiai rasti produktus pagal kategoriją, kainą ar rajoną ir pasidalinti nuomone apie juos.

Duomenys sudaro hierarchiją **Kategorija → Produktas → Atsiliepimas**.

## Funkciniai reikalavimai

**Svečias (neprisijungęs naudotojas)**
- Peržiūrėti kategorijas, patvirtintus produktus ir patvirtintus atsiliepimus.
- Filtruoti produktus pagal kategoriją, didžiausią kainą ir ūkininko rajoną.
- Užsiregistruoti kaip pirkėjas arba ūkininkas, prisijungti.

**Pirkėjas (`buyer`)**
- Rašyti, redaguoti ir šalinti savo atsiliepimus apie produktus.
- Peržiūrėti ir redaguoti savo profilį, matyti savo atsiliepimus.

**Ūkininkas (`farmer`)**
- Viskas, ką gali pirkėjas.
- Kurti, redaguoti ir šalinti savo produktus (su nuotrauka). Nauji produktai laukia administratoriaus patvirtinimo.
- Matyti savo valdymo skydelį (produktai, atsiliepimai, statistika).

**Administratorius (`admin`)**
- Kurti, redaguoti ir šalinti kategorijas.
- Tvirtinti arba atmesti produktus ir atsiliepimus.
- Valdyti bet kurį produktą ar atsiliepimą.
- Peržiūrėti naudotojus, juos blokuoti, atblokuoti ir šalinti.

## Technologijos ir architektūra

| Dalis | Technologija |
|---|---|
| Serverio dalis (REST API) | PHP 8.3+, Laravel 13 |
| Autentifikacija | JWT (`firebase/php-jwt`, HS256), access + refresh žetonai |
| Kliento dalis | React 19 (SPA), Vite 8, Tailwind CSS 4 |
| Duomenų bazė | SQLite lokaliai, MySQL Azure aplinkoje |
| Diegimas | Azure App Service (Linux, nginx + PHP-FPM), GitHub Actions |

Kliento dalis (`resources/js/app.jsx`) yra vieno puslapio React programa, kuri su serveriu bendrauja tik per REST API (`/api/v1`). Serveris grąžina JSON, klaidos pateikiamos su tinkamais HTTP būsenos kodais (400, 401, 403, 404, 422 ir kt.).

## Duomenų modelis

| Esybė | Pagrindiniai laukai |
|---|---|
| `User` | vardas, el. paštas, slaptažodis, rolė (`buyer`, `farmer`, `admin`), telefonas, adresas, rajonas, `is_blocked` |
| `Category` | pavadinimas, aprašymas |
| `Product` | pavadinimas, aprašymas, kaina, matavimo vienetas, nuotrauka, kategorija, ūkininkas, `is_approved` |
| `Review` | įvertinimas (1–5), komentaras, produktas, autorius, `is_approved` |

Ryšiai: kategorija turi daug produktų, produktas turi daug atsiliepimų, ūkininkas turi daug produktų, naudotojas turi daug atsiliepimų.

## Autentifikacija ir rolės

- Prisijungus (`POST /auth/login`) arba užsiregistravus grąžinama žetonų pora.
- **Access žetonas** galioja 15 min., **refresh žetonas** galioja 30 d.
- Apsaugoti metodai reikalauja antraštės `Authorization: Bearer <access_token>`.
- `POST /auth/refresh` išduoda naują žetonų porą, o senas refresh žetonas tampa negaliojantis.
- `POST /auth/logout` įtraukia žetoną į juodąjį sąrašą (`jwt_token_blacklist`).
- Rolių tikrinimą atlieka `RoleMiddleware`, užblokuoti naudotojai prisijungti negali.
- Rekomenduojama visoms užklausoms siųsti `Accept: application/json`.

## API metodai

Visi adresai prasideda `/api/v1`. Išsamus aprašas su užklausų ir atsakymų pavyzdžiais pateiktas [`docs/openapi.yaml`](docs/openapi.yaml).

**Autentifikacija**

| Metodas | Adresas | Prieiga |
|---|---|---|
| POST | `/auth/register` | visi |
| POST | `/auth/login` | visi |
| POST | `/auth/refresh` | visi (su refresh žetonu) |
| POST | `/auth/logout` | prisijungę |

**Kategorijos**

| Metodas | Adresas | Prieiga |
|---|---|---|
| GET | `/categories` | visi |
| GET | `/categories/{id}` | visi |
| GET | `/categories/{id}/catalog` | visi |
| POST | `/categories` | admin |
| PUT | `/categories/{id}` | admin |
| DELETE | `/categories/{id}` | admin |

**Produktai**

| Metodas | Adresas | Prieiga |
|---|---|---|
| GET | `/products?category_id=&max_price=&district=&per_page=` | visi |
| GET | `/products/{id}` | visi |
| POST | `/products` | farmer, admin |
| PUT | `/products/{id}` | savininkas arba admin |
| DELETE | `/products/{id}` | savininkas arba admin |
| PATCH | `/products/{id}/approval` | admin |
| GET | `/admin/products/pending` | admin |
| GET | `/farmers/{farmerId}/dashboard` | pats ūkininkas arba admin |

**Atsiliepimai**

| Metodas | Adresas | Prieiga |
|---|---|---|
| GET | `/reviews` | visi |
| GET | `/reviews/{id}` | visi |
| GET | `/products/{productId}/reviews` | visi |
| GET | `/categories/{categoryId}/products/{productId}/reviews` | visi (hierarchinis) |
| POST | `/products/{productId}/reviews` | prisijungę |
| PUT | `/reviews/{id}` | autorius arba admin |
| DELETE | `/reviews/{id}` | autorius arba admin |
| PATCH | `/reviews/{id}/approval` | admin |
| GET | `/admin/reviews/pending` | admin |

**Naudotojai**

| Metodas | Adresas | Prieiga |
|---|---|---|
| GET | `/users/me` | prisijungę |
| PUT | `/users/me` | prisijungę |
| GET | `/users/me/reviews` | prisijungę |
| GET | `/users` | admin |
| PATCH | `/users/{id}/blocked` | admin |
| DELETE | `/users/{id}` | admin |

## Paleidimas lokaliai

Reikia: PHP 8.3+, Composer, Node.js 22+ ir npm.

```bash
git clone https://github.com/Pofka05/UkioGerybes.git
cd UkioGerybes

composer install
cp .env.example .env
php artisan key:generate

# SQLite duomenų bazė (numatytoji)
touch database/database.sqlite
php artisan migrate --seed
php artisan storage:link

npm install
npm run build

php artisan serve
```

Programa bus pasiekiama adresu http://localhost:8000, API adresu http://localhost:8000/api/v1.

Kuriant patogiau vienu metu paleisti `php artisan serve` ir `npm run dev` (Vite su karštu perkrovimu).

Testai paleidžiami komanda `php artisan test`.

## Demonstraciniai naudotojai

`php artisan migrate --seed` sukuria 6 kategorijas, 20 produktų su nuotraukomis, atsiliepimus ir šiuos naudotojus. Visų slaptažodis: `password`.

| Rolė | El. paštas |
|---|---|
| admin | `admin@ukis.lt` |
| farmer | `jonas@ukis.lt`, `rasa@bitynas.lt`, `tomas@sodas.lt`, `ona@darzai.lt` |
| buyer | `petras@gmail.com`, `laura@gmail.com`, `mantas@gmail.com`, `egle@gmail.com` |
| buyer (užblokuotas) | `darius@gmail.com` |

## Diegimas į Azure

Sistema įdiegta Azure App Service (Linux, PHP) su Azure Database for MySQL.

- Kiekvienas `push` į `main` šaką paleidžia GitHub Actions darbo eigą [`.github/workflows/azure-deploy.yml`](.github/workflows/azure-deploy.yml): įdiegiamos Composer priklausomybės, sukompiliuojama React kliento dalis ir archyvas įkeliamas į App Service.
- Diegimui reikalinga GitHub paslaptis `AZURE_WEBAPP_PUBLISH_PROFILE`.
- Startuojant konteineriui vykdomas [`azure/startup.sh`](azure/startup.sh): nustatomas nginx (`azure/nginx-default`, šaknis `public/`), įkeltos nuotraukos laikomos nuolatinėje `/home/data` vietoje, paleidžiamos migracijos ir sukuriamos konfigūracijos talpyklos.
- Aplinkos kintamieji (`APP_KEY`, `APP_ENV=production`, `DB_*` ir kt.) nustatomi App Service konfigūracijoje, o ne `.env` faile.

## Saugyklos struktūra ir šakos

```
app/Http/Controllers/Api/   REST API valdikliai
app/Http/Middleware/        JWT, rolių ir įvesties tikrinimas
app/Models/                 Eloquent modeliai
app/Services/               JWT žetonų servisas
database/migrations/        DB schemos migracijos
database/seeders/           Demonstraciniai duomenys ir nuotraukos
resources/js/app.jsx        React kliento dalis
routes/api.php              API maršrutai
docs/openapi.yaml           OpenAPI specifikacija
azure/                      Azure nginx ir paleidimo skriptas
.github/workflows/          Automatinis diegimas
```

| Šaka | Turinys |
|---|---|
| `Pirmas-Laboratorinis` | 1 laboratorinis darbas: REST API (CRUD, hierarchija) |
| `Antras-Laboratorinis-darbas` | 2 laboratorinis darbas: autentifikacija ir autorizacija (JWT, rolės) |
| `Trečias-Laboratorinis-darbas` | 3 laboratorinis darbas: kliento dalis ir diegimas |
| `main` | Galutinė versija, automatiškai diegiama į Azure |
