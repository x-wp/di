---
title: Obrađivači i kuke
description: Registrujte WordPress akcije i filtere pomoću biblioteke XWP-DI v1.10.0. Prosledite servise uz argumente kuke, odaberite kada se obrađivač učitava i koristite dinamičke nazive kuka.
---

Obrađivač okuplja povratne funkcije za jedan deo dodatka. U niz `handlers` u modulu dodajte klasu obrađivača, a u njenom atributu `#[Handler]` navedite identifikator kontejnera tog modula. Parametar `tag` obrađivača određuje pri kojoj WordPress akciji XWP-DI priprema obrađivač za rad. Na svakoj metodi `tag` određuje akciju ili filter koji će je kasnije pozvati. [Moduli i pokretanje](./modules.md)

## Registrujte akciju i filter {#register-an-action-and-a-filter}

Pretpostavimo da modul `catalog` registruje `Catalog_Theme::class` i da njegova metoda `configure()` vraća `array( 'catalog.body_class' => 'catalog' )`. Kada zahtev stigne na javni deo sajta, obrađivač se učitava pri akciji `init`. On zatim uključuje WordPress stilove za ikonice Dashicons i dodaje klasu `catalog` u spisak koji vraća `get_body_class()`.

```php
use XWP\DI\Decorators\Action;
use XWP\DI\Decorators\Filter;
use XWP\DI\Decorators\Handler;

#[Handler( tag: 'init', container: 'catalog', context: Handler::CTX_FRONTEND )]
final class Catalog_Theme {
    #[Action( tag: 'wp_enqueue_scripts' )]
    public function enqueue_icons(): void {
        wp_enqueue_style( 'dashicons' );
    }

    #[Filter(
        tag: 'body_class',
        invoke: Filter::INV_PROXIED,
        args: 1,
        params: array( 'catalog.body_class' ),
    )]
    public function add_body_class( array $classes, string $class ): array {
        $classes[] = $class;
        return $classes;
    }
}
```

Za svaku povratnu funkciju koristite javnu metodu instance. Akcija obavlja zadatak, a filter vraća vrednost koju treba da primi sledeći filter. Oba dekoratora možete da primenite više puta na istu metodu ako joj sve kuke prosleđuju odgovarajuće argumente. Podrazumevani prioritet metode je `10`. [Dekorator Action](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Action.php) · [Dekorator Filter](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Filter.php)

## Prosledite WordPress argumente i ubrizgajte zavisnosti {#pass-wordpress-arguments-and-inject-dependencies}

U podrazumevanom režimu `INV_STANDARD`, WordPress direktno poziva metodu obrađivača. Pošto kontejner kreira obrađivač, zavisnosti i u ovom režimu možete da ubrizgate kroz konstruktor. Izaberite `INV_PROXIED` kada su metodi uz argumente koje prosleđuje WordPress potrebni i podaci ili servisi iz kontejnera.

U primeru sa filterom `body_class`, WordPress može da prosledi i spisak klasa i dodatne klase koje je naveo pozivalac. Kada postavite `args: 1`, WordPress metodi prosleđuje samo spisak klasa. XWP-DI zatim kao drugi argument dodaje vrednost `catalog.body_class`. Kad god koristite `params`, izričito navedite i `args`. U suprotnom, standardni dekoratori akcija i filtera koriste ukupan broj parametara metode. Ako metoda ne treba da primi nijedan argument od kuke, postavite `args: 0`.

| Stavka u `params` | Vrednost koju metoda prima |
| --- | --- |
| Naziv klase servisa ili identifikator stavke u kontejneru | Vrednost koju vraća kontejner obrađivača |
| `'!value:catalog'` | Doslovan tekst `catalog` |
| `'!global:post'` | Trenutna vrednost `$GLOBALS['post']`, odnosno `null` ako nije postavljena |
| `'!const:WP_DEBUG'` | Vrednost konstante koju vraća biblioteka Jetpack Constants |
| `'!self.hook'` / `'!self.handler'` | Dekorator te kuke, odnosno dekorator njenog obrađivača |

Opcije za poziv preko posrednika možete da kombinujete bitskim operatorom ILI, na primer `Filter::INV_PROXIED | Filter::INV_LOOPED`. Opcija `INV_LOOPED` preskače rekurzivan poziv dok je ista povratna funkcija već u toku. Opcija `INV_ONCE` dozvoljava jedan pokušaj poziva. Ako pri pozivu funkcije ili određivanju njenih argumenata dođe do greške ili izuzetka, `INV_SAFELY` beleži poruku u dnevnik i vraća vrednost koju je filter primio. [Opcije poziva](https://github.com/x-wp/di/blob/v1.10.0/src/Interfaces/Can_Invoke.php) · [Određivanje argumenata povratne funkcije](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Filter.php)

## Odaberite kada se obrađivač učitava {#choose-when-the-handler-loads}

Pri inicijalizaciji XWP-DI kreira instancu obrađivača i poziva njegovu metodu `on_initialize()` ako je definisana. Pri registraciji povratnih funkcija povezuje dekorisane metode sa WordPress kukama. Izaberite strategiju prema tome kada treba da se obavi svaki od ova dva koraka.

| Strategija (`Handler::`) | Kada se obrađivač inicijalizuje | Kada se povezuju povratne funkcije |
| --- | --- | --- |
| `INIT_DEFFERED` (podrazumevana) | Pri akciji navedenoj u obrađivaču, sa zadatim prioritetom | Odmah nakon inicijalizacije, tokom iste akcije |
| `INIT_EARLY` | Kad modul registruje obrađivač | Pri akciji navedenoj u obrađivaču |
| `INIT_IMMEDIATELY` | Kad modul registruje obrađivač | Tokom istog poziva za registraciju |
| `INIT_ON_DEMAND` | Kad XWP-DI pokuša da poveže prvu povratnu funkciju tog obrađivača | Pri akciji navedenoj u obrađivaču |
| `INIT_JUST_IN_TIME` | Pri prvom pozivu registrovane funkcije za koji su ispunjeni uslovi obrađivača | Pri akciji navedenoj u obrađivaču, preko posrednika |

Kada za obrađivač sa odloženom inicijalizacijom ne navedete `tag`, verzija v1 zakazuje inicijalizaciju tokom tekuće akcije, sa prioritetom za jedan većim od trenutnog. Ako u obrađivaču navedete i akciju i prioritet, redosled je vidljiv iz koda. Na primer, ako funkcija treba da se izvrši na akciji `init` sa prioritetom 10, podesite modul tako da registruje obrađivač pre akcije `init`, a u obrađivaču za `tag` navedite `init` i postavite prioritet 5. Strategije `INIT_ON_DEMAND` i `INIT_JUST_IN_TIME` automatski koriste posrednike. Ako ste objekat već kreirali, poziv `xwp_load_hook_handler( $object, 'catalog' )` odmah povezuje njegove metode sa kukama. Fabrika obrađivača koristi `INIT_DYNAMICALY` za postojeći objekat bez dekoratora obrađivača. Nazivi konstanti napisani su kao u verziji v1.10.0. [Strategije obrađivača](https://github.com/x-wp/di/blob/v1.10.0/src/Interfaces/Can_Handle.php) · [Fabrika obrađivača](https://github.com/x-wp/di/blob/v1.10.0/src/Handler_Factory.php) · [Redosled registracije](https://github.com/x-wp/di/blob/v1.10.0/src/Invoker.php)

## Ograničite obrađivač na određene zahteve {#limit-a-handler-to-matching-requests}

Za parametar `context` obrađivača možete da koristite bilo koju kombinaciju konstanti `CTX_FRONTEND`, `CTX_ADMIN`, `CTX_AJAX`, `CTX_CRON`, `CTX_REST` i `CTX_CLI`. Podrazumevana vrednost `CTX_GLOBAL` obuhvata svih šest konteksta. Na primer, uz `Handler::CTX_ADMIN | Handler::CTX_AJAX` obrađivač radi i na administratorskim ekranima i pri AJAX zahtevima. XWP-DI razlikuje ova dva konteksta. Pomoću `XWP_Context::show()` možete da vidite koji je kontekst prepoznao. [Prepoznavanje konteksta](https://github.com/x-wp/di/blob/v1.10.0/src/Core/Context.php)

Ako su vam za inicijalizaciju potrebni dodatni uslovi, u klasi obrađivača definišite metodu `public static function can_initialize(): bool`. Odaberite akciju tokom koje su potrebni podaci već dostupni. Na primer, obrađivač koji koristi `get_current_screen()` na administratorskoj strani možete da inicijalizujete pri akciji `current_screen`. Ako se uslov odnosi samo na jednu povratnu funkciju, za tu metodu koristite poziv preko posrednika, na primer `#[Filter( tag: 'the_title', conditional: 'is_singular', invoke: Filter::INV_PROXIED )]`. Posrednik pri aktiviranju kuke proverava uslov i kontekst metode. Kada WordPress direktno poziva registrovanu metodu već učitanog obrađivača, ta provera se preskače. [Inicijalizacija obrađivača](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Handler.php) · [Primer za administratorski ekran](https://github.com/x-wp/di/blob/v1.10.0/examples/simple-plugin/src/Admin/Handlers/Post_List_Page_Handler.php)

## Registrujte više kuka sa dinamičkim nazivima {#register-a-family-of-dynamic-tags}

Pretpostavimo da dodatak registruje tipove sadržaja `book` i `film`. Da biste na ekranima sa spiskovima knjiga i filmova preimenovali kolonu „Naslov“, dodajte sledeću metodu u obrađivač za administraciju. Uz ostale dekoratore uvezite i `XWP\DI\Decorators\Dynamic_Filter`.

```php
#[Dynamic_Filter(
    tag: 'manage_%s_posts_columns',
    vars: array( 'book' => 'Naslov knjige', 'film' => 'Naslov filma' ),
    args: 1,
)]
public function rename_title_column( array $columns, string $label ): array {
    $columns['title'] = $label;
    return $columns;
}
```

XWP-DI registruje filtere `manage_book_posts_columns` i `manage_film_posts_columns`. Svaki ključ zamenjuje oznaku `%s` u nazivu filtera, a pridružena vrednost stiže u metodu kao poslednji argument. Ako prosledite spisak kao što je `array( 'book', 'film' )`, svaka vrednost služi i kao deo naziva i kao poslednji argument. Za `vars` možete da navedete i funkciju koja se poziva bez argumenata ili identifikator stavke kontejnera čija je vrednost niz. Isto pravilo važi za dinamičke akcije. Oba dekoratora prvo prosleđuju argumente koje je dao WordPress, zatim vrednosti iz `params`, pa vrednost pridruženu ključu. [Dinamički filter](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Dynamic_Filter.php) · [Dinamička akcija](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Dynamic_Action.php)

Za jednu običnu akciju ili filter, `modifiers: 'book'` zamenjuje jednu oznaku `%s` u nazivu kuke bez dodavanja argumenta metodi. U izrazu poput `'save_post_{catalog.post_type}'`, XWP-DI zamenjuje deo u vitičastim zagradama vrednošću navedene stavke iz kontejnera kada pročita naziv kuke. [Određivanje naziva kuke](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Hook.php)

## Proverite zašto se povratna funkcija ne poziva {#trace-a-missing-callback}

1. Nakon akcije koja pokreće modul, pozovite `xwp_hook_invoker()->has_handler( Catalog_Theme::class )`. Ako dobijete `false`, proverite spisak `handlers` u modulu i akciju na kojoj se modul inicijalizuje.
2. Nakon akcije koja priprema obrađivač za rad, pregledajte rezultat poziva `xwp_hook_invoker()->get_hooks( Catalog_Theme::class )`. Stavke su grupisane po nazivu metode. Ako metode nema, proverite njenu vidljivost, kontekst obrađivača i prioritet njegove inicijalizacije.
3. Ako je metoda na spisku, uporedite konačan naziv njene kuke i prioritet sa pozivom koji WordPress zaista izvršava. Proverite `can_initialize()` i uslove koje proverava posrednik pri pozivu metode. Funkcija povezana nakon što se događaj već odigrao mora da sačeka da se on ponovi.
4. Ako funkcija primi neočekivan argument, proverite `args`, redosled stavki u `params` i način pozivanja. Filter ujedno mora da vrati celu vrednost koju očekuje sledeća povratna funkcija. [Metode za proveru registrovanih kuka](https://github.com/x-wp/di/blob/v1.10.0/src/Invoker.php) · [API referenca i rešavanje problema](./reference.md)
