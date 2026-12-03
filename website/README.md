# XWP-DI documentation

The site documents x-wp/di v1.10.0. Run the following commands from `website/` with Node.js 22 or newer.

```sh
npm ci
npm start
```

Run `npm run build` to check internal links and anchors and generate static HTML in `build/`. Run `npm run serve` to preview that output.

## Documentation versions

The published v1 guides at `/v1/` come from `versioned_docs/version-1.10.0/` and `versioned_sidebars/version-1.10.0-sidebars.json`. Correct published guides in that snapshot and check its examples against the [tagged PHP source](https://github.com/x-wp/di/tree/v1.10.0/src).

Write upcoming guides in `docs/` and arrange them in `sidebars.js`. During `npm start`, use the navbar version selector to switch between the release and **Next** at `/next/`. Production publishes the snapshots listed in `versions.json`.

To cut a release, run `npm run docs:version -- X.Y.Z` from this directory using the release number without a leading `v`. Commit the updated manifest, versioned docs, and versioned sidebar together. The command prepends the new version to `versions.json`. Keep that list in descending release-number order when adding a backport. The first entry is the default release. For each major, the first listed snapshot serves at its short URL (for example, `/v1/`). Older snapshots of that major have full version URLs such as `/v1.10.0/`.

Changes to the site build on pull requests targeting `master`. Merging those changes into `master` deploys the production build to GitHub Pages. The site is configured for `https://dependency-injection.wp.rs/`, with articles under `/v1/`.

For the first launch, set the custom domain in Pages and point its DNS CNAME to `x-wp.github.io`. Once HTTPS serves the site, update the package documentation links and submit `https://dependency-injection.wp.rs/sitemap.xml` in the verified Search Console property.

## Google Analytics

Set the GitHub Actions **repository variable** `GA4_MEASUREMENT_ID` to the public measurement ID of the GA4 web stream for `dependency-injection.wp.rs`. Run the Documentation workflow on `master` after changing the variable. The tag is included at build time. Pull request builds and local builds with the variable unset omit it.

The Google tag records the first page load. Docusaurus sends a page view on subsequent client-side navigations. In the stream's **Enhanced measurement → Page views → Advanced settings**, turn off **Page changes based on browser history events** to avoid double-counting navigation. After deployment, open a guide and follow a sidebar link to check both views in GA4 Realtime. [Google's guide to page views](https://developers.google.com/analytics/devguides/collection/ga4/views)
