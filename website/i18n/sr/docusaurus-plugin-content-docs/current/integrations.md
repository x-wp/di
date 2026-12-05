---
title: Integracije sa WordPressom
description: Registrujte AJAX akciju, REST API rutu i WP-CLI komandu pomoću XWP-DI v1.10.0 i isprobajte ih iz pregledača ili komandne linije.
---

Za svaku integraciju koristite par atributa. Jedan dodajete klasi, a drugi njenoj metodi. Da biste neki od primera isprobali u [dodatku iz uvodnog vodiča](./quickstart.md), sačuvajte klasu u datoteci naznačenoj iznad primera. U `fieldnotes.php` učitajte tu datoteku posle Composerovog autoloadera, na primer pozivom `require_once __DIR__ . '/src/Greeting_Ajax.php';`. Dodajte klasu u niz `handlers` modula `Root_Module`, uz `Login_Handler::class`. Sva tri primera koriste identifikator kontejnera `fieldnotes` i akciju modula `plugins_loaded` iz uvodnog vodiča. Pogledajte i [pokretanje modula](./modules.md) i [registraciju i pozivanje obrađivača](./hooks.md).

## Ajax_Handler i Ajax_Action {#ajax_handler-and-ajax_action}

Za zahteve upućene datoteci `admin-ajax.php` WordPress bira akciju na osnovu polja `action` iz zahteva. XWP-DI spaja prefiks i ime akcije donjom crtom. Akcija iz ovog primera samo čita ime i vraća pozdrav. Mogu da je pozovu i prijavljeni i neprijavljeni posetioci.

```php title="src/Greeting_Ajax.php"
<?php
namespace Fieldnotes;

use XWP\DI\Decorators\Ajax_Action;
use XWP\DI\Decorators\Ajax_Handler;

#[Ajax_Handler( container: 'fieldnotes' )]
final class Greeting_Ajax {
    #[Ajax_Action(
        action: 'greet',
        prefix: 'fieldnotes',
        public: true,
        method: Ajax_Action::AJAX_GET,
        vars: array( 'name' => 'čitaoče' ),
    )]
    public function greet( string $name ): void {
        wp_send_json_success( array( 'greeting' => 'Zdravo, ' . $name . '!' ) );
    }
}
```

Dodajte `Greeting_Ajax::class` u modul. U pregledaču otvorite `/wp-admin/admin-ajax.php?action=fieldnotes_greet&name=Ada` u okviru svoje instalacije WordPressa. Dobićete odgovor `{"success":true,"data":{"greeting":"Zdravo, Ada!"}}`. Ako izostavite `name`, pozdrav glasi `Zdravo, čitaoče!`.

Vrednosti `AJAX_GET`, `AJAX_POST` i `AJAX_REQ` određuju odakle XWP-DI čita navedene promenljive. Ako akcija treba da prihvati samo određeni HTTP metod, proverite ga u samoj akciji. Za obična polja povratna funkcija najpre dobija vrednosti iz `vars` redom kojim su navedene, a zatim i vrednosti ubrizgane preko `params`. Ako akciju želite da ograničite na prijavljene korisnike, postavite `public: false`. Potrebno WordPress ovlašćenje navedite u `cap`. Pomoću `nonce: 'security'` zadajte polje `security` kao izvor nonce vrednosti. Za prefiks i akciju iz primera tu vrednost generišite pozivom `wp_create_nonce( 'fieldnotes_greet' )`. [Izvorni kod klase Ajax_Handler](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Ajax_Handler.php) · [Izvorni kod klase Ajax_Action](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/Ajax_Action.php)

## REST_Handler i REST_Route {#rest_handler-and-rest_route}

Nasledite globalnu klasu `XWP_REST_Controller`. Ona povezuje inicijalizaciju kontrolera sa registracijom ruta. Obrađivač određuje imenski prostor i osnovnu putanju. Ako za rutu zadate `''`, zahtev se obrađuje na samoj osnovnoj putanji. WordPress prosleđuje objekat `WP_REST_Request` za tekući zahtev povratnoj funkciji.

```php title="src/Site_Controller.php"
<?php
namespace Fieldnotes;

use XWP\DI\Decorators\REST_Handler;
use XWP\DI\Decorators\REST_Route;

#[REST_Handler( namespace: 'fieldnotes/v1', basename: 'site', container: 'fieldnotes' )]
final class Site_Controller extends \XWP_REST_Controller {
    #[REST_Route( route: '', methods: 'GET', guard: '__return_true' )]
    public function show( \WP_REST_Request $request ): \WP_REST_Response {
        return new \WP_REST_Response( array( 'name' => get_bloginfo( 'name' ) ) );
    }
}
```

Dodajte `Site_Controller::class` u modul. Ako sajt koristi čitljive stalne veze i podrazumevani REST prefiks, otvorite `/wp-json/fieldnotes/v1/site`. Polje `name` u JSON odgovoru sadrži naslov sajta. U verziji v1.10.0 XWP-DI prepoznaje REST kontekst tako što u URI-ju zahteva traži REST prefiks iza kog sledi kosa crta. Zato pri pristupu preko URL-a `?rest_route=/fieldnotes/v1/site` ovaj obrađivač može biti preskočen. [Prepoznavanje konteksta](https://github.com/x-wp/di/blob/v1.10.0/src/Core/Context.php)

XWP-DI prosleđuje `guard` iz definicije rute WordPressu kao `permission_callback`. U ovom primeru `__return_true` čini naslov sajta javno dostupnim. Da biste ograničili pristup ruti, navedite ime javne metode kontrolera koja proverava ovlašćenja korisnika. Kroz `vars` prosledite WordPress definicije argumenata rute ili navedite ime metode kontrolera koja vraća te definicije. [Izvorni kod klase REST_Handler](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/REST_Handler.php) · [Izvorni kod klase REST_Route](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/REST_Route.php) · [Osnovna klasa kontrolera](https://github.com/x-wp/di/blob/v1.10.0/src/Core/REST_Controller.php)

## CLI_Handler i CLI_Command {#cli_handler-and-cli_command}

Na akciji `cli_init` atribut `CLI_Handler` registruje WP-CLI komandu najvišeg nivoa. Svaki `CLI_Command` dodaje po jednu potkomandu. Niz `args` opisuje sintaksu WP-CLI komande. XWP-DI povezuje pozicione argumente sa istoimenim PHP parametrima, a deklarisane opcije i prekidače grupiše u parametar `$flags`.

```php title="src/Greeting_CLI.php"
<?php
namespace Fieldnotes;

use XWP\DI\Decorators\CLI_Command;
use XWP\DI\Decorators\CLI_Handler;

#[CLI_Handler( namespace: 'fieldnotes', container: 'fieldnotes' )]
final class Greeting_CLI {
    #[CLI_Command(
        command: 'greet',
        summary: 'Ispisuje pozdrav.',
        args: array(
            array( 'type' => 'positional', 'name' => 'name' ),
            array( 'type' => 'flag', 'name' => 'upper', 'optional' => true ),
        ),
    )]
    public function greet( string $name, array $flags ): void {
        $message = 'Zdravo, ' . $name . '!';
        \WP_CLI::line( $flags['upper'] ? strtoupper( $message ) : $message );
    }
}
```

Dodajte `Greeting_CLI::class` u modul. Kada je dodatak aktivan, iz direktorijuma instalacije WordPressa pokrenite sledeće komande.

```shell
wp fieldnotes greet Ada
# Zdravo, Ada!

wp fieldnotes greet Ada --upper
# ZDRAVO, ADA!
```

WP-CLI na osnovu deklarisane sintakse generiše uputstvo za upotrebu. Pokrenite `wp help fieldnotes greet` da biste videli pozicioni argument i opcioni prekidač. [Izvorni kod klase CLI_Handler](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/CLI_Handler.php) · [Izvorni kod klase CLI_Command](https://github.com/x-wp/di/blob/v1.10.0/src/Decorators/CLI_Command.php)
