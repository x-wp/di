---
title: Moduli i pokretanje
description: Napravite WordPress DI kontejner odmah ili zakažite njegovo kreiranje, organizujte PHP-DI definicije u module i proširite kontejner iz drugog dodatka uz XWP-DI v1.10.0.
---

Modul ima dve uloge. Dok XWP-DI gradi kontejner, statička metoda `configure()` daje mu definicije servisa. Atribut `#[Module]` određuje na kojoj WordPress akciji XWP-DI kreira instancu modula i registruje njegove obrađivače. Zato servis možete preuzeti iz kontejnera i pre nego što se pokrene akcija samog modula.

## Zakazivanje kreiranja kontejnera {#schedule-container-creation}

U glavnoj datoteci dodatka učitajte Composerov autoloader. Kontejneru dodelite jedinstveni identifikator i navedite klasu korenskog modula koju Composer može automatski da učita.

```php
require __DIR__ . '/vendor/autoload.php';

xwp_load_app(
    array(
        'id'     => 'bookshop',
        'module' => \Bookshop\Shop_Module::class,
    ),
);
```

Podrazumevano, `xwp_load_app()` zakazuje kreiranje kontejnera na akciji `plugins_loaded` uz prioritet `PHP_INT_MIN`. Funkcija vraća logičku vrednost koju vrati `add_action()`. Povratne funkcije koje se izvršavaju kasnije mogu da preuzmu izgrađeni `DI\Container` pozivom `xwp_app( 'bookshop' )`. Ako kontejner pokrećete iz datoteke `functions.php` u temi, prosledite `hook: 'after_setup_theme'` jer je WordPress već izvršio akciju `plugins_loaded`.

Ako vam je kontejner potreban odmah, pozovite `xwp_create_app()`. Pre poziva proverite da li su drugi dodaci već registrovali module kojima proširuju kontejner i da li akcija za inicijalizaciju modula tek treba da se pokrene.

```php
$container = xwp_create_app(
    array(
        'id'     => 'bookshop',
        'module' => \Bookshop\Shop_Module::class,
    ),
);
$currency = $container->get( 'bookshop.currency' );
```

Izaberite jedan način pokretanja. Ako ponovo pozovete `xwp_create_app()` sa postojećim identifikatorom, dobićete kontejner koji je već napravljen pod tim identifikatorom. [Funkcije za rad sa kontejnerom](https://github.com/x-wp/di/blob/v1.10.0/src/Functions/xwp-di-container-fns.php) · [Izvorni kod klase App_Factory](https://github.com/x-wp/di/blob/v1.10.0/src/App_Factory.php)

## Definisanje servisa i uvoz modula {#define-services-and-import-modules}

U ovom primeru korenski modul određuje valutu knjižare i uvozi modul kataloga. Oba modula koriste isti identifikator kontejnera. Ako ste u Composeru povezali imenski prostor `Bookshop\` sa direktorijumom `src/`, sačuvajte svaku klasu u zasebnoj datoteci.

```php title="src/Shop_Module.php"
<?php
namespace Bookshop;

use XWP\DI\Decorators\Module;

#[Module(
    container: 'bookshop',
    hook: 'init',
    priority: 5,
    imports: array( Catalog_Module::class ),
    extendable: true,
)]
final class Shop_Module {
    public static function configure(): array {
        return array( 'bookshop.currency' => 'USD' );
    }
}
```

```php title="src/Catalog_Module.php"
<?php
namespace Bookshop;

use XWP\DI\Decorators\Module;
use function XWP\DI\option;

#[Module( container: 'bookshop', hook: 'init', priority: 10 )]
final class Catalog_Module {
    public static function configure(): array {
        return array( 'bookshop.page_size' => option( 'bookshop_page_size', 12 ) );
    }
}
```

XWP-DI prvo prikuplja definicije korenskog modula. Zatim redom obilazi uvezene module i njihove uvoze, onako kako su navedeni. Ako isti običan unos definišete dvaput, važi kasnija definicija. Modul može da vrati skalarne vrednosti, nizove ili PHP-DI definicije. Na primer, pod imenom interfejsa možete navesti `\DI\autowire( Implementation::class )`. Ako modul sadrži samo kuke, možete izostaviti `configure()`. [Izvorni kod klase Module](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Module.php) · [Izgradnja kontejnera](https://github.com/x-wp/di/blob/v1.10.0/src/App_Builder.php)

Na akciji `init`, pri prioritetu 5, XWP-DI preuzima instancu korenskog modula iz kontejnera. Pri prioritetu 10 preuzima instancu modula kataloga. Da biste dodali obrađivače, u argumentu `handlers:` navedite imena klasa označenih odgovarajućim atributima. Za `container:` kod svakog obrađivača koristite isti identifikator. Modul registruje obrađivače pri inicijalizaciji. Vodite računa o tome kada zakazujete kuke na kojima se oni registruju i kada se pozivaju njihove povratne funkcije. I sam modul može da deklariše metode za akcije i filtere. [Obrađivači i kuke](./hooks.md)

### Izvršavanje koda pri inicijalizaciji {#run-code-at-initialization}

Za kod koji treba da se izvrši na WordPress akciji modula koristite javnu metodu instance `on_initialize(): void`. Javnom statičkom metodom `can_initialize(): bool` odredite uslov za inicijalizaciju, na primer da li je aktivan drugi dodatak od kog modul zavisi. XWP-DI prikuplja definicije iz `configure()` pre nego što proveri taj uslov. Zato pozive funkcija opcionog dodatka ostavite izvan metode `configure()`. Za vrednosti dostupne tek pri inicijalizaciji definišite javnu statičku metodu `configure_async(): array`. XWP-DI prosleđuje njene unose metodi `set()` postojećeg kontejnera posle kreiranja instance modula, a pre poziva `on_initialize()`. [Životni ciklus obrađivača](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Handler.php)

## Proširivanje kontejnera iz drugog dodatka {#extend-a-container-from-another-plugin}

Recimo da drugi dodatak omogućava knjižari da prodaje knjige u evrima. Taj dodatak može da doda svoj modul u postojeći kontejner `bookshop`. Definišite modul u zasebnoj klasi koju Composer automatski učitava.

```php title="src/Euro_Module.php"
<?php
namespace BookshopEU;

use XWP\DI\Decorators\Module;

#[Module( container: 'bookshop', hook: 'init', priority: 15 )]
final class Euro_Module {
    public static function configure(): array {
        return array( 'bookshop.currency' => 'EUR' );
    }
}
```

U glavnoj datoteci drugog dodatka registrujte uvoz pre nego što osnovni dodatak izgradi svoj kontejner.

```php
require __DIR__ . '/vendor/autoload.php';

xwp_extend_app(
    container: 'bookshop',
    module: \BookshopEU\Euro_Module::class,
    position: 'after',
    target: \Bookshop\Shop_Module::class,
);
```

Korenski modul dozvoljava proširenja pomoću `extendable: true`. Podrazumevana pozicija `'after'` smešta novi modul iza ostalih uvoza korenskog modula, pa `$container->get( 'bookshop.currency' )` sada vraća `'EUR'`. Da biste ga postavili na prvo mesto među tim uvozima, navedite `'before'`. U oba slučaja XWP-DI prvo prikuplja definicije samog korenskog modula. WordPress prioritet modula (`priority`) određuje vreme inicijalizacije, nezavisno od redosleda definicija.

Ako izostavite `target`, proširenje se primenjuje na **svaki modul tog kontejnera koji dozvoljava proširenja**. Kada proširujete samo jedan modul, izričito navedite `target`. Vodite računa da uvozi modula ne obrazuju ciklus. Ako menjate definicije kompajliranog kontejnera, potrebno je i da poništite njegov keš. [Izvorni kod proširenja](https://github.com/x-wp/di/blob/v1.10.0/src/App_Factory.php) · [Kompajliranje i rešavanje problema](./reference.md#compilation-and-cache-invalidation)
