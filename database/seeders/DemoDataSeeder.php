<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Demonstraciniai duomenys: 3 rolės, 4 ūkininkai, 5 pirkėjai, 6 kategorijos, 20 produktų su nuotraukomis ir atsiliepimai.
 * Visų demo naudotojų slaptažodis: password
 *
 * Seeder'į galima leisti kelis kartus: įrašai atnaujinami, o ne dubliuojami.
 * Nuotraukos kopijuojamos iš database/seeders/images į storage/app/public/products/demo
 * (reikia `php artisan storage:link`). Iliustracijos sukurtos naudojant Twemoji grafiką (CC-BY 4.0).
 */
class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        // Pirmi trys naudotojai sukuriami ta pačia tvarka kaip ankstesniuose laboratoriniuose (ID 1, 2, 3)
        $users = [
            'jonas' => $this->user('jonas@ukis.lt', 'Jonas Kazlauskas', 'farmer', '+370 600 12345', 'Žaliųjų g. 5, Kėdainiai', 'Kėdainių raj.'),
            'petras' => $this->user('petras@gmail.com', 'Petras Petraitis', 'buyer'),
            'admin' => $this->user('admin@ukis.lt', 'Sistemos administratorius', 'admin'),
            'rasa' => $this->user('rasa@bitynas.lt', 'Rasa Bitinienė', 'farmer', '+370 611 22334', 'Liepų g. 12, Anykščiai', 'Anykščių raj.'),
            'tomas' => $this->user('tomas@sodas.lt', 'Tomas Sodininkas', 'farmer', '+370 622 33445', 'Sodų g. 3, Garliava', 'Kauno raj.'),
            'ona' => $this->user('ona@darzai.lt', 'Ona Daržininkė', 'farmer', '+370 633 44556', 'Pievų g. 8, Nemenčinė', 'Vilniaus raj.'),
            'laura' => $this->user('laura@gmail.com', 'Laura Jonaitė', 'buyer'),
            'mantas' => $this->user('mantas@gmail.com', 'Mantas Butkus', 'buyer'),
            'egle' => $this->user('egle@gmail.com', 'Eglė Paulauskienė', 'buyer'),
            'darius' => $this->user('darius@gmail.com', 'Darius Užblokuotas', 'buyer', blocked: true),
        ];

        $categories = [];
        foreach ([
            'pienas' => ['Pieno produktai', 'Švieži kaimiški pieno gaminiai iš ūkyje laikomų karvių.'],
            'darzoves' => ['Daržovės', 'Sezoninės daržovės, užaugintos Lietuvos ūkiuose be cheminių trąšų.'],
            'vaisiai' => ['Vaisiai ir uogos', 'Natūraliai sunokę vaisiai ir uogos iš vietinių sodų.'],
            'medus' => ['Medus ir bičių produktai', 'Natūralus medus ir bičių produktai iš Lietuvos bitynų.'],
            'kiausiniai' => ['Kiaušiniai', 'Švieži laisvai laikomų paukščių kiaušiniai.'],
            'grudai' => ['Grūdai ir miltai', 'Ekologiški grūdai, miltai, kruopos ir naminė duona.'],
        ] as $key => [$title, $description]) {
            $categories[$key] = Category::updateOrCreate(['title' => $title], ['description' => $description]);
        }

        // [kategorija, ūkininkas, pavadinimas, kaina, vienetas, aprašymas, nuotrauka, patvirtintas]
        $products = [
            ['pienas', 'jonas', 'Naminis sūris', 9.50, 'kg', 'Natūralus karvės pieno sūris, brandintas ūkyje 4 savaites.', 'suris', true],
            ['pienas', 'jonas', 'Kaimiškas pienas', 1.20, 'l', 'Nenugriebtas, pasterizuotas karvės pienas, išpilstytas tą pačią dieną.', 'pienas', true],
            ['pienas', 'jonas', 'Naminis sviestas', 3.20, 'pak.', 'Iš grietinėlės sumuštas sviestas, 200 g pakuotė.', 'sviestas', true],
            ['pienas', 'jonas', 'Kaimiška grietinė', 2.40, 'pak.', '30 % riebumo grietinė, 400 g indelis.', 'grietine', true],
            ['darzoves', 'ona', 'Šviežios bulvės', 0.90, 'kg', 'Veislė „Vineta“, tinka virti, kepti ir cepelinams.', 'bulves', true],
            ['darzoves', 'ona', 'Morkos', 1.10, 'kg', 'Saldžios, traškios morkos, nuplautos ir paruoštos naudoti.', 'morkos', true],
            ['darzoves', 'ona', 'Šiltnamio agurkai', 2.80, 'kg', 'Traškūs agurkai salotoms ir marinavimui.', 'agurkai', true],
            ['darzoves', 'ona', 'Vyšniniai pomidorai', 4.50, 'kg', 'Saldūs vyšniniai pomidorai iš šildomo šiltnamio.', 'pomidorai', false],
            ['vaisiai', 'tomas', 'Sodo obuoliai „Auksis“', 1.50, 'kg', 'Traškūs ir saldžiarūgščiai lietuviški obuoliai.', 'obuoliai', true],
            ['vaisiai', 'tomas', 'Kriaušės', 2.30, 'kg', 'Sultingos rudeninės kriaušės iš ekologiško sodo.', 'kriauses', true],
            ['vaisiai', 'tomas', 'Braškės', 6.00, 'kg', 'Šviežiai skintos braškės, skinamos kiekvieną rytą.', 'braskes', true],
            ['vaisiai', 'tomas', 'Vyšnios', 5.20, 'kg', 'Rūgštokos vyšnios uogienei ir pyragams.', 'vysnios', true],
            ['medus', 'rasa', 'Liepų žiedų medus', 9.00, 'kg', 'Kvapnus, šviesus liepų žiedų medus iš Anykščių šilelio.', 'liepu_medus', true],
            ['medus', 'rasa', 'Grikių medus', 10.50, 'kg', 'Tamsus, sodraus skonio grikių medus.', 'grikiu_medus', true],
            ['medus', 'rasa', 'Bičių duonelė', 7.00, 'pak.', 'Fermentuotos žiedadulkės, 100 g stiklainėlis.', 'ziedadulkes', true],
            ['kiausiniai', 'jonas', 'Laisvai laikomų vištų kiaušiniai', 3.60, 'pak.', '10 vnt. pakuotė, L dydžio kiaušiniai.', 'kiausiniai', true],
            ['kiausiniai', 'jonas', 'Putpelių kiaušiniai', 2.90, 'pak.', '20 vnt. pakuotė, švieži putpelių kiaušiniai.', 'putpeliu_kiausiniai', true],
            ['grudai', 'ona', 'Speltų miltai', 3.20, 'kg', 'Rupaus malimo pilno grūdo speltų miltai.', 'speltu_miltai', true],
            ['grudai', 'ona', 'Avižiniai dribsniai', 2.10, 'kg', 'Stambūs avižiniai dribsniai košei ir kepiniams.', 'avizos', true],
            ['grudai', 'ona', 'Naminė ruginė duona', 3.50, 'vnt.', 'Raugo ruginė duona su kmynais, 800 g kepalas.', 'duona', true],
        ];

        $productModels = [];
        foreach ($products as [$category, $farmer, $title, $price, $unit, $description, $image, $approved]) {
            $productModels[$title] = Product::updateOrCreate(
                ['title' => $title, 'user_id' => $users[$farmer]->id],
                [
                    'category_id' => $categories[$category]->id,
                    'price' => $price,
                    'stock_unit' => $unit,
                    'description' => $description,
                    'is_approved' => $approved,
                    'image_path' => $this->image($image),
                ]
            );
        }

        // [produktas, autorius, įvertinimas, komentaras, patvirtintas]
        // Taisyklės: autorius nevertina savo produkto, vienas autorius vertina produktą tik kartą,
        // nepatvirtintas produktas neturi atsiliepimų.
        $reviews = [
            ['Naminis sūris', 'petras', 5, 'Labai skanus, tikras kaimiškas sūris. Pirksiu dar.', true],
            ['Naminis sūris', 'laura', 4, 'Skanus, tik norėtųsi kiek mažiau sūrumo.', true],
            ['Naminis sūris', 'rasa', 5, 'Puikiai tinka su mūsų liepų medumi!', true],
            ['Kaimiškas pienas', 'mantas', 5, 'Pienas tikrai šviežias, kaip vaikystėje pas močiutę.', true],
            ['Naminis sviestas', 'egle', 5, 'Sviestas kvapnus, puikiai tinka kepiniams.', true],
            ['Kaimiška grietinė', 'petras', 4, 'Tiršta ir skani grietinė, tik pakuotė galėtų būti didesnė.', true],
            ['Šviežios bulvės', 'petras', 4, 'Bulvės geros, tinka cepelinams.', true],
            ['Šviežios bulvės', 'egle', 5, 'Puikiai išverda, nesuskilinėja.', true],
            ['Morkos', 'laura', 5, 'Labai saldžios morkos, vaikai graužia kaip saldainius.', true],
            ['Šiltnamio agurkai', 'mantas', 3, 'Skanūs, bet keli buvo minkštoki.', true],
            ['Sodo obuoliai „Auksis“', 'petras', 5, 'Traškūs ir sultingi obuoliai.', true],
            ['Sodo obuoliai „Auksis“', 'ona', 4, 'Geri obuoliai, kepiau pyragą – pavyko puikiai.', true],
            ['Kriaušės', 'laura', 4, 'Sultingos kriaušės, tik kelios dar nesunokusios.', true],
            ['Braškės', 'egle', 5, 'Saldžios ir kvapnios, visai ne kaip parduotuvėje.', true],
            ['Braškės', 'mantas', 5, 'Nuostabios braškės, greitas pristatymas.', false],
            ['Vyšnios', 'darius', 2, 'Per rūgščios mano skoniui.', true],
            ['Liepų žiedų medus', 'petras', 5, 'Puikus skonis ir malonus aromatas.', true],
            ['Liepų žiedų medus', 'jonas', 5, 'Geriausias medus apylinkėse.', true],
            ['Grikių medus', 'laura', 4, 'Sodraus skonio, tinka arbatai.', true],
            ['Bičių duonelė', 'egle', 4, 'Neįprastas, bet malonus skonis.', false],
            ['Laisvai laikomų vištų kiaušiniai', 'mantas', 5, 'Ryškūs tryniai, švieži kiaušiniai.', true],
            ['Laisvai laikomų vištų kiaušiniai', 'tomas', 4, 'Geri kiaušiniai, visi sveiki.', true],
            ['Putpelių kiaušiniai', 'laura', 5, 'Vaikams labai patiko.', true],
            ['Speltų miltai', 'egle', 5, 'Iškepiau duoną – puiki tekstūra.', true],
            ['Avižiniai dribsniai', 'petras', 4, 'Gera košė pusryčiams.', true],
            ['Naminė ruginė duona', 'mantas', 5, 'Tikra raugo duona, ilgai išlieka šviežia.', true],
        ];

        foreach ($reviews as [$productTitle, $author, $rating, $comment, $approved]) {
            Review::updateOrCreate(
                ['product_id' => $productModels[$productTitle]->id, 'user_id' => $users[$author]->id],
                ['rating' => $rating, 'comment' => $comment, 'is_approved' => $approved]
            );
        }
    }

    private function user(string $email, string $name, string $role, ?string $phone = null, ?string $address = null, ?string $district = null, bool $blocked = false): User
    {
        return User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => 'password',
                'role' => $role,
                'phone' => $phone,
                'address' => $address,
                'district' => $district,
                'is_blocked' => $blocked,
            ]
        );
    }

    private function image(string $name): string
    {
        $path = "products/demo/{$name}.jpg";
        $source = database_path("seeders/images/{$name}.jpg");

        if (! Storage::disk('public')->exists($path) && is_file($source)) {
            Storage::disk('public')->put($path, file_get_contents($source));
        }

        return $path;
    }
}
