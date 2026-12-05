---
title: API referenca i rešavanje problema
sidebar_label: API referenca
description: Pronađite funkcije, dekoratore, pomoćne funkcije za WordPress definicije i podrazumevana podešavanja kontejnera u XWP-DI v1.10.0. Proverite redosled izvršavanja kuka i očistite keš kompajliranih definicija.
---

XWP-DI v1.10.0 podržava PHP od verzije 8.1 do 8.4 i PHP-DI `^7.1`. Composer učitava globalne funkcije `xwp_*` i tri pomoćne funkcije za definicije iz imenskog prostora biblioteke. [Composer konfiguracija za ovo izdanje](https://github.com/x-wp/di/blob/v1.10.0/composer.json)

## Funkcije za rad sa kontejnerom {#container-functions}

| Funkcija | Kada se koristi |
| --- | --- |
| `xwp_load_app( $app, $hook = 'plugins_loaded', $priority = PHP_INT_MIN )` | Zakazuje kreiranje kontejnera. Vraća logičku vrednost koju WordPress vrati pri registraciji akcije. |
| `xwp_create_app( $args )` | Odmah kreira `DI\Container`. Ako već postoji kontejner sa istim identifikatorom, vraća ga. |
| `xwp_has( $container_id )` | Proverava da li je kontejner već kreiran u tekućem zahtevu. |
| `xwp_app( $container_id )` | Vraća postojeći `DI\Container`. Metodom `get()` možete da preuzmete pojedinačnu stavku, a metodom `has()` da proverite da li postoji. |
| `xwp_extend_app( $container, $module, $position = 'after', $target = null )` | Registruje klasu modula ili niz klasa za uvoz pri obradi modula koji dozvoljava proširenja. Povratni tip je `void`. |
| `xwp_decompile_app( $container_id, $immediately = false )` | Zakazuje brisanje direktorijuma sa kompajliranim datotekama na kraju zahteva ili ga briše odmah. Vraća logičku vrednost. |

Prve dve funkcije primaju niz sa podešavanjima iz sledeće tabele. Redosled uvoza i primer sa dva dodatka opisani su u vodiču [Moduli i pokretanje](./modules.md). [Potpisi funkcija](https://github.com/x-wp/di/blob/v1.10.0/src/Functions/xwp-di-container-fns.php)

## Podešavanja kontejnera {#container-settings}

| Ključ | Podrazumevana vrednost | Značenje |
| --- | --- | --- |
| `id` | Obavezno | Jedinstveni tekstualni identifikator koji koriste `xwp_app()`, dekoratori modula i obrađivača, kao i proširenja. |
| `module` | Obavezno | Klasa korenskog modula sa atributom `#[Module]` koju Composer može automatski da učita. |
| `attributes` | `true` | Omogućava biblioteci PHP-DI da ubrizgava zavisnosti na osnovu atributa, uključujući `#[DI\Attribute\Inject]`. |
| `autowiring` | `true` | Omogućava automatsko povezivanje zavisnosti na osnovu deklarisanih tipova. Dok su atributi uključeni, PHP-DI i dalje koristi atribute za automatsko povezivanje. Ako želite da koristite samo eksplicitne definicije, postavite obe opcije na `false`. |
| `compile` | `true` kada je `wp_get_environment_type() === 'production'` | Omogućava biblioteci PHP-DI da generiše klasu kontejnera i sačuva je na disku. |
| `compile_class` | `'CompiledContainer' . strtoupper( $id )` | Naziv generisane PHP klase. Ako identifikator sadrži znak interpunkcije, recimo crticu, zadajte jedinstven i ispravan naziv klase. |
| `compile_dir` | `WP_CONTENT_DIR . '/cache/xwp-di/' . $id` | Direktorijum za datoteke koje PHP-DI generiše za ovaj kontejner. Za svaki kontejner odredite poseban direktorijum. |
| `proxies` | `false` | Upisuje posredničke klase za odloženo učitavanje u `compile_dir` na verzijama PHP-a za koje PHP-DI generiše te klase. |

XWP-DI pomoću refleksije prepoznaje sopstvene WordPress dekoratore nezavisno od podešavanja `attributes` u PHP-DI biblioteci. Aktivna podešavanja možete da pročitate pozivom `$container->get( 'xwp.app.config' )`. Da biste oznaku u nazivu kuke zamenili vrednošću stavke iz kontejnera, pozovite `$container->make( 'xwp.app.tag', array( 'tag' => '{prefix}_ready' ) )`. U ovom primeru `prefix` je naziv definisane stavke. [Podrazumevana podešavanja](https://github.com/x-wp/di/blob/v1.10.0/src/App_Factory.php) · [Klasa za izgradnju kontejnera](https://github.com/x-wp/di/blob/v1.10.0/src/App_Builder.php) · [Izgradnja kontejnera u PHP-DI 7.1.1](https://github.com/PHP-DI/PHP-DI/blob/7.1.1/src/ContainerBuilder.php)

## Pomoćne funkcije za WordPress definicije {#wordpress-definition-helpers}

Uvezite funkcije iz imenskog prostora `XWP\DI`. Njihove rezultate vratite kao stavke niza iz metode modula `public static function configure(): array`.

```php
use function XWP\DI\filtered;
use function XWP\DI\option;
use function XWP\DI\transient;

// U metodi configure().
return array(
    'catalog.page_size' => option( 'bookshop_page_size', 12 ),
    'catalog.featured'  => transient( 'bookshop_featured_ids', array() ),
    'catalog.heading'   => filtered( 'bookshop_heading', 'New books', 'catalog' ),
);
```

| Definicija | Kako se dobija vrednost |
| --- | --- |
| `option( $option_name, $default_value = false )` | Čita opciju pozivom `get_option()`. Podrazumevanu vrednost zadajte kao drugi argument ili pozivom `->default( $value )`. |
| `transient( $transient_name, $default_value = false )` | Čita privremenu vrednost pozivom `get_transient()`. Vraća podrazumevanu vrednost svaki put kada WordPress vrati `false`, čak i kada je sačuvana logička vrednost `false`. Podržava `->default( $value )`. |
| `filtered( $hook, $value = null, ...$args )` | Poziva `apply_filters( $hook, $value, ...$args )` kada kontejner razrešava stavku. Definiciju možete da podesite metodama `->hook( $hook )`, `->value( $value )`, `->args( $args )` ili `->arg( $arg, $index = null )`. |

Za nazive opcija, privremenih vrednosti i filtera navedite tačne nazive bez zamenskih oznaka. Ako koristite XWP-DI v1.10.0 sa verzijom PHP-DI 7.1.1 iz datoteke `composer.lock`, izraz `{prefix}` u nazivu može da izazove `TypeError` kada kontejner pozove ugnježdenu fabričku funkciju. Ako naziv opcije zavisi od druge vrednosti, definišite PHP-DI fabričku funkciju i u njoj pozovite `get_option()`. PHP-DI čuva razrešenu vrednost za naredne pozive metode `get()`. Ako treba ponovo da primenite filter u istom zahtevu, pozovite `$container->make( 'catalog.heading' )`. [Pomoćne funkcije](https://github.com/x-wp/di/blob/v1.10.0/src/Functions/xwp-di-definition-fns.php) · [Implementacija pomoćnih funkcija](https://github.com/x-wp/di/tree/v1.10.0/src/Definition/Helper) · [Razrešavanje vrednosti u PHP-DI biblioteci](https://github.com/PHP-DI/PHP-DI/blob/7.1.1/src/Container.php)

## Dekoratori {#decorators}

Uvezite atribute iz imenskog prostora `XWP\DI\Decorators`. U tabeli su navedeni nazivi iz verzije v1.10.0.

| Dekorator | Gde se primenjuje i čemu služi |
| --- | --- |
| `Module` | Na klasu. Obavezni argumenti su `container`, `hook` i `priority`. Možete da zadate i `imports`, `handlers` i `extendable`. |
| `Handler` | Na klasu. Određuje akciju pri kojoj se registruju metode (`tag`), kontejner, prioritet, kontekst, uslov i način inicijalizacije. |
| `Action`, `Filter` | Na metodu. Naziv kuke navedite kao `tag`. Dostupne opcije su `priority`, `context`, `conditional`, `modifiers`, `invoke`, `args` i `params`. |
| `Dynamic_Action`, `Dynamic_Filter` | Na metodu. Zadajte obrazac naziva kuke u `tag` i vrednosti za zamenu u `vars` da biste registrovali po jednu povratnu funkciju za svaki dobijeni naziv. |
| `Infuse` | Na metodu. Prosleđuje stavke iz kontejnera metodama životnog ciklusa `can_initialize()` i `on_initialize()`. |
| `Ajax_Handler`, `Ajax_Action` | Na klasu i metodu. Na klasi zadajte kontejner. Na metodi zadajte `action` i `prefix`, a po potrebi i pravila pristupa, proveru nonce vrednosti i promenljive iz zahteva. |
| `REST_Handler`, `REST_Route` | Na klasu i metodu. Na klasi zadajte `namespace`, `basename` i `container`. Za rutu navedite `route` i `methods`, a za proveru dozvola možete da zadate i `guard`. |
| `CLI_Handler`, `CLI_Command` | Na klasu i metodu. Na klasi zadajte imenski prostor WP-CLI komande, a na metodi naziv potkomande. |

Potpise povratnih funkcija, zastavice koje upravljaju izvršavanjem i primere za različite vrste zahteva naći ćete u vodičima [Obrađivači i WordPress kuke](./hooks.md) i [WordPress integracije](./integrations.md). [Izvorni kod dekoratora za ovo izdanje](https://github.com/x-wp/di/tree/v1.10.0/src/Decorators)

## Funkcije za rad sa modulima i obrađivačima {#module-and-handler-functions}

| Funkcija | Rezultat |
| --- | --- |
| `xwp_get_module( $classname )` | Vraća registrovani dekorator `Module` za zadatu klasu modula ili `null` ako ga nema. |
| `xwp_register_module( $classname )` | Registruje klasu modula sa dekoratorom i vraća njen dekorator `Module`. Pri izgradnji kontejnera XWP-DI ovo radi za korenski modul i za module koje uvozi. |
| `xwp_register_hook_handler( $classname )` | Registruje klasu sa dekoratorom prema zadatom načinu inicijalizacije. Vraća dekorator obrađivača (`Can_Handle`). |
| `xwp_load_hook_handler( $instance, $container = null )` | Registruje metode postojeće instance na odgovarajuće kuke i vraća dekorator obrađivača. Prosledite identifikator kontejnera ako ga klasa ne navodi. |
| `xwp_hook_invoker()` | Vraća zajedničku instancu klase `Invoker`. Registraciju klase možete da proverite metodama `get_handler( $classname )` i `get_hooks( $classname )`. |

Klasa `Invoker` vodi zajedničku evidenciju za sve kontejnere i prepoznaje obrađivače po nazivu klase. Kada koristite više kontejnera u istom zahtevu, svakom zasebnom obrađivaču dodelite sopstvenu klasu. [Funkcije za rad sa obrađivačima](https://github.com/x-wp/di/blob/v1.10.0/src/Functions/xwp-di-helper-fns.php) · [Klasa Invoker](https://github.com/x-wp/di/blob/v1.10.0/src/Invoker.php)

## Kompajliranje i čišćenje keša {#compilation-and-cache-invalidation}

Ako u produkciji izmenjena definicija i dalje daje staru vrednost, proverite `compile` i `compile_dir` u stavci `xwp.app.config`. PHP-DI koristi generisanu PHP datoteku dok je ne uklonite. Kada objavite izmenjene definicije, ispraznite direktorijum namenjen tom kontejneru. To važi i za proširenja koja menjaju kompajliranu stavku. Pri sledećem zahtevu PHP-DI ponovo gradi kontejner. [Objavljivanje u produkciji sa PHP-DI bibliotekom](https://php-di.org/doc/performances.html#deployment-in-production)

Pomoćnu funkciju pozovite jednom, u okviru nadogradnje ili održavanja, nakon što je kontejner kreiran.

```php
if ( xwp_has( 'bookshop' ) ) {
    xwp_decompile_app( 'bookshop' );
}
```

Ako pozovete funkciju sa podrazumevanim argumentima i dobijete `true`, brisanje je zakazano za akciju `shutdown`. Prosledite `immediately: true` da biste odmah dobili rezultat brisanja. Funkcija rekurzivno briše **ceo direktorijum naveden u podešavanjima**. Izvorne datoteke i keš drugih aplikacija čuvajte izvan tog direktorijuma. Funkcija vraća `false` ako je kompajliranje isključeno ili direktorijum ne postoji. Tekući zahtev i dalje koristi postojeći kontejner. [Izvorni kod za brisanje kompajliranih datoteka](https://github.com/x-wp/di/blob/v1.10.0/src/App_Factory.php)

## Povratna funkcija se ne izvršava {#a-callback-never-runs}

1. Proverite `xwp_has( $id )` nakon akcije na kojoj ste zakazali kreiranje kontejnera. Ako dobijete `false`, proverite da li je vaš početni kod učitao Composer i pozvao `xwp_load_app()` pre te akcije.
2. Proverite redosled izvršavanja. Prvo na red dolazi `hook` modula, zatim `tag` obrađivača i na kraju `tag` povratne funkcije. Ako dva koraka koriste istu akciju, registraciji dodelite manji broj prioriteta kako bi se izvršila ranije. Poziv `did_action( 'init' )` vraća broj izvršavanja te akcije u tekućem zahtevu. [Broj izvršavanja WordPress akcije](https://developer.wordpress.org/reference/functions/did_action/)
3. U zahtevu u kome se javlja problem proverite `XWP_Context::show()`. Uporedite rezultat sa kontekstima obrađivača i metode. Na primer, AJAX zahtev u administraciji odgovara kontekstu `CTX_AJAX`. Proverite i metodu obrađivača `can_initialize()` i uslov zadat opcijom `conditional`. [Prepoznavanje konteksta](https://github.com/x-wp/di/blob/v1.10.0/src/Core/Context.php)
4. Posle registracije proverite `xwp_hook_invoker()->get_hooks( My_Handler::class )`. Ako metoda nedostaje, proverite da li modul navodi klasu obrađivača i da li je povratna funkcija javna metoda instance sa odgovarajućim dekoratorom. Ako je metoda registrovana, proverite konačni naziv kuke, prioritet i argumente koje WordPress prosleđuje. [Pronalaženje metoda](https://github.com/x-wp/di/blob/v1.10.0/src/Utils/Reflection.php)
