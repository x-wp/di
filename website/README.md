# XWP-DI documentation

The site documents x-wp/di v1.10.0. Run the following commands from `website/` with Node.js 22 or newer.

```sh
npm ci
npm start
```

Run `npm run build` to check internal links and anchors and generate static HTML in `build/`. Run `npm run serve` to preview that output. Edit the guide pages in `docs/` and their order in `sidebars.js`. Check examples against the [tagged PHP source](https://github.com/x-wp/di/tree/v1.10.0/src).

Changes to the site build on pull requests targeting `master`. Merging those changes into `master` deploys the production build to GitHub Pages. The site is configured for `https://dependency-injection.wp.rs/`, with articles under `/v1/`.

For the first launch, set the custom domain in Pages and point its DNS CNAME to `x-wp.github.io`. Once HTTPS serves the site, update the package documentation links and submit `https://dependency-injection.wp.rs/sitemap.xml` in the verified Search Console property.
