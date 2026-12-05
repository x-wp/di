---
title: Napravite prvi dodatak
sidebar_label: Prvi koraci
slug: /
description: Instalirajte XWP-DI v1, prosledite servis obrađivaču i prikažite poruku iznad WordPress obrasca za prijavu.
---

Na primeru malog dodatka možete da pratite ceo tok izvršavanja. WordPress poziva filter `login_message`, obrađivač dobija postojeći HTML, a servis koji mu kontejner prosleđuje daje tekst poruke.

## Instalirajte paket {#install-the-package}

Potrebni su vam lokalna instalacija WordPressa, PHP 8.1–8.4 i Composer. U korenskom direktorijumu WordPressa napravite direktorijum za dodatak i instalirajte stabilnu verziju iz serije v1.

```sh
mkdir -p wp-content/plugins/fieldnotes
cd wp-content/plugins/fieldnotes
composer require "x-wp/di:^1.10"
```

## Dodajte kod dodatka {#add-the-plugin}

Napravite datoteku `fieldnotes.php` pored direktorijuma `vendor/` koji je napravio Composer. Sve tri klase su u istoj datoteci, pa možete da ih koristite bez dodatnih podešavanja za automatsko učitavanje.

```php title="fieldnotes.php"
<?php
/**
 * Plugin Name: Fieldnotes
 * Description: Prikazuje poruku dobrodošlice na WordPress obrascu za prijavu.
 */

namespace Fieldnotes;

use XWP\DI\Decorators\Filter;
use XWP\DI\Decorators\Handler;
use XWP\DI\Decorators\Module;

defined( 'ABSPATH' ) || exit;
require __DIR__ . '/vendor/autoload.php';

final class Login_Copy {
    public function welcome(): string {
        return 'Dobro došli u Fieldnotes.';
    }
}

#[Handler( tag: 'init', container: 'fieldnotes' )]
final class Login_Handler {
    public function __construct( private Login_Copy $copy ) {}

    #[Filter( tag: 'login_message' )]
    public function welcome( string $message ): string {
        return $message . '<p class="message">' . esc_html( $this->copy->welcome() ) . '</p>';
    }
}

#[Module(
    container: 'fieldnotes',
    hook: 'plugins_loaded',
    priority: 10,
    handlers: array( Login_Handler::class ),
)]
final class Root_Module {}

xwp_load_app( array(
    'id'      => 'fieldnotes',
    'module'  => Root_Module::class,
    'compile' => false,
) );
```

## Proverite rezultat {#see-the-result}

U meniju **Dodaci** uključite **Fieldnotes** i otvorite `/wp-login.php` u privatnom prozoru pregledača. Iznad obrasca za prijavu videćete poruku **Dobro došli u Fieldnotes.** Isti filter možete da proverite pomoću WP-CLI-ja iz korenskog direktorijuma WordPressa.

```sh
wp plugin activate fieldnotes
wp eval 'echo apply_filters( "login_message", "" );'
```

`xwp_load_app()` zakazuje izgradnju aplikacije na početku akcije `plugins_loaded`. Kada na red dođe prioritet 10, korenski modul registruje `Login_Handler`. Na akciji `init` kontejner pravi obrađivač, na osnovu tipa mu prosleđuje `Login_Copy` i registruje njegovu javnu metodu kao filter. Metoda dodaje novi pasus na kraj postojeće poruke i tako čuva tekst drugih dodataka.

Kako da povežete interfejs sa implementacijom ili dodate drugi modul opisuje vodič [Moduli i pokretanje](./modules.md). Ako želite da prosledite zavisnosti direktno povratnoj funkciji, pogledajte [Obrađivači i kuke](./hooks.md).
