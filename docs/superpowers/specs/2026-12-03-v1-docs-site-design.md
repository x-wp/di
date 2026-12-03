# XWP-DI v1 documentation site

## Readers and first visit

WordPress plugin and theme developers should be able to install XWP-DI, register a callback with a dependency, and see it run in WordPress. Returning users should be able to find a particular decorator or helper directly from Google. The site documents the tagged `x-wp/di` release `v1.10.0`. Each example must match that release's source and Composer constraints.

## Publication approaches

The repo already has GitHub Pages enabled. The proposed public address is `https://dependency-injection.wp.rs/`, suggested by the maintainer. The longer name makes the subject clear to readers who first encounter the project through a link. The old Docusaurus draft proposed `di.wp.rs`, a shorter name primarily useful to readers who know the acronym. The default Pages address, `x-wp.github.io/di/`, would avoid custom DNS but would make the project's public links depend on the host and its repository path.

Build a Docusaurus site in `website/` on a docs branch based on the v1 release. The older `feat/docs` branch contains heading-only guides and starter assets. Use the tagged source, Composer manifest and plugin examples as the editorial starting point. Keep the Node build and site sources out of Composer distribution archives.

## Reader experience

The root page identifies XWP-DI as a WordPress dependency injection library, names the documented release, shows a small PHP example, and links to the quickstart and reference. Guides live under stable `/v1/` URLs so links to v1 stay useful when v2 ships. Use Docusaurus navigation, a persistent docs sidebar on desktop, mobile navigation, and PHP syntax highlighting. Page headings should match the names developers encounter in code.

| Section | What the reader can do |
| --- | --- |
| Install and build a plugin | Install the v1 package, load Composer, declare a module and handler, inject a service, activate the plugin, and verify a visible change. Supply every required file or command. |
| Modules and startup | Choose between scheduled and immediate creation, understand the returned PHP-DI container, configure services, import modules, and extend a container from a second plugin. |
| Handlers and hooks | Register actions and filters, inject dependencies alongside hook arguments, use dynamic hook tags, and choose execution contexts and initialization strategies. |
| WordPress integrations | Follow focused examples for AJAX actions, REST routes and WP-CLI commands. Link back to the handler/decorator contract used by each example. |
| Reference and troubleshooting | Look up v1 public helpers, decorators, container settings, and the v1.10 definition helpers. Diagnose a callback registered too late or in a different context, and understand compilation and cache invalidation. |

## Hosting and discovery

Build pull requests with a locked dependency install and the production Docusaurus build. Deploy the reviewed site through the Pages workflow after integration into `master`. Use root-relative hosting configuration for the custom domain. Point the library README and Composer's documentation link at the public site as part of rollout.

Configure the custom hostname in the repository's Pages settings, then add a DNS-only CNAME for `dependency-injection.wp.rs` pointing to `x-wp.github.io`. Enable HTTPS once the certificate is ready. Check that the default Pages origin redirects to the intended host. GitHub documents the order for configuring a subdomain in its [custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-a-subdomain).

Render article titles, descriptions, content and canonical URLs in static HTML. Publish a sitemap containing the canonical HTTPS URLs and advertise it from the root robots.txt. After publication, submit the sitemap using an authorized Google Search Console property covering the hostname. Record Google's submission result. Indexing happens on Google's schedule. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#addsitemap)

## Acceptance

The quickstart works in WordPress against v1.10.0. The production build passes with valid internal links and anchors. Check the home page, quickstart and reference at desktop and mobile widths. On the public hostname, verify HTTPS, representative deep links, a real 404 for an unknown URL, canonical tags, robots.txt and sitemap.xml. Verify the sitemap submission in Search Console or identify the exact property access still needed.

The proposed directory layout, versioned routes, chapter grouping and use of GitHub Actions are implementation choices. DNS write access and Search Console ownership still need to be established for launch.
