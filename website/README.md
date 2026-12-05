# XWP-DI documentation

The site documents x-wp/di v1.10.0. Run the following commands from `website/` with Node.js 22 or newer.

```sh
npm ci
npm start
```

Run `npm run build` to check internal links and anchors and generate static HTML in `build/`. Run `npm run serve` to preview that output.

## Languages

English keeps the root URL. The Serbian homepage is at `/sr/` and the Serbian v1 guides are at `/sr/v1/`. The language selector keeps the current page, version, and section. Write Serbian in Latin script, using Ekavian and formal *vi*, following Oblak's house style.

Edit Serbian Markdown in `i18n/sr/docusaurus-plugin-content-docs/`. Its `current/` directory follows `docs/` and each `version-X.Y.Z/` directory follows the matching English snapshot. Keep filenames and heading IDs aligned so readers can switch languages from a bookmarked section. The build checks every English guide for a corresponding Serbian file.

The Serbian homepage and theme strings are in `i18n/sr/code.json`. Navbar and sidebar translations sit in the corresponding theme and docs plugin directories. Use `npm start -- --locale sr` to work in Serbian. Use `npm run build && npm run serve` to try the language selector across both languages.

## Documentation versions

The published v1 guides at `/v1/` come from `versioned_docs/version-1.10.0/` and `versioned_sidebars/version-1.10.0-sidebars.json`. Correct published guides in that snapshot and check its examples against the [tagged PHP source](https://github.com/x-wp/di/tree/v1.10.0/src).

Write upcoming guides in `docs/` and arrange them in `sidebars.js`. During `npm start`, use the navbar version selector to switch between the release and **Next** at `/next/`. Production publishes the snapshots listed in `versions.json`.

To cut a release, run `npm run docs:version -- X.Y.Z` from this directory using the release number without a leading `v`. Commit the updated manifest, versioned docs, and versioned sidebar together. The command prepends the new version to `versions.json`. Keep that list in descending release-number order when adding a backport. The first entry is the default release. For each major, the first listed snapshot serves at its short URL (for example, `/v1/`). Older snapshots of that major have full version URLs such as `/v1.10.0/`.

The version command also copies Serbian drafts and their sidebar translations into the new snapshot. Remove the draft `version.label` from its new `version-X.Y.Z.json` so the release selector shows the release number. Commit both languages together.

Changes to the site build on pull requests targeting `master`. Merging those changes into `master` deploys the production build to GitHub Pages. The site is configured for `https://dependency-injection.wp.rs/`.

For the first launch, set the custom domain in Pages and point its DNS CNAME to `x-wp.github.io`. Once HTTPS serves the site, update the package documentation links and submit both `/sitemap.xml` and `/sr/sitemap.xml` in the verified Search Console property.

## Analytics

Production builds include Oblak's Umami tracker for both languages. It records visits on `dependency-injection.wp.rs` and tracks client-side guide navigation automatically. Localhost and preview domains are excluded from the dashboard. After deployment, open a guide and follow a sidebar link to check both page paths in Umami.

### Optional Google Analytics

Set the GitHub Actions **repository variable** `GA4_MEASUREMENT_ID` to the public measurement ID of the GA4 web stream for `dependency-injection.wp.rs`. Run the Documentation workflow on `master` after changing the variable. The tag is included at build time. Pull request builds and local builds with the variable unset omit it.

The Google tag records the first page load. Docusaurus sends a page view on subsequent client-side navigations. In the stream's **Enhanced measurement → Page views → Advanced settings**, turn off **Page changes based on browser history events** to avoid double-counting navigation. After deployment, open a guide and follow a sidebar link to check both views in GA4 Realtime. [Google's guide to page views](https://developers.google.com/analytics/devguides/collection/ga4/views)
