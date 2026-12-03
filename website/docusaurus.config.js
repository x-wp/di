const { themes } = require('prism-react-renderer');
const releases = require('./versions.json');

// The first snapshot in each major owns its short URL, such as /v1/.
const docsVersions = {};
const publishedMajors = new Set();
for (const release of releases) {
  const major = release.split('.')[0];
  docsVersions[release] = { path: `v${publishedMajors.has(major) ? release : major}` };
  publishedMajors.add(major);
}

const measurementID = process.env.GA4_MEASUREMENT_ID?.trim();
const socialImageAlt = 'XWP-DI stable v1 documentation for WordPress, with the blue xWP icon.';

if (measurementID && !/^G-[A-Z0-9]+$/.test(measurementID)) {
  throw new Error('GA4_MEASUREMENT_ID must be a Google Analytics web stream ID beginning with G-.');
}

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'XWP-DI',
  tagline: 'Dependency injection for WordPress',
  favicon: 'img/xwp-icon.svg',
  url: 'https://dependency-injection.wp.rs',
  baseUrl: '/',
  trailingSlash: true,
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    localeConfigs: { en: { htmlLang: 'en-US' } },
  },
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  headTags: [
    { tagName: 'link', attributes: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' } },
  ],
  presets: [
    ['classic', {
      docs: {
        routeBasePath: '/',
        sidebarPath: require.resolve('./sidebars.js'),
        includeCurrentVersion: process.env.NODE_ENV === 'development',
        versions: docsVersions,
      },
      blog: false,
      gtag: measurementID ? { trackingID: measurementID } : false,
      theme: { customCss: require.resolve('./src/css/custom.css') },
      sitemap: { ignorePatterns: ['/404.html'] },
    }],
  ],
  themeConfig: {
    image: 'img/social-card.png',
    metadata: [
      { property: 'og:site_name', content: 'XWP-DI' },
      { property: 'og:type', content: 'website' },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: socialImageAlt },
      { name: 'twitter:image:alt', content: socialImageAlt },
    ],
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: 'XWP-DI',
      logo: { src: 'img/xwp-icon.svg', width: 32, height: 32 },
      items: [
        { type: 'docSidebar', sidebarId: 'guides', label: 'Guides', position: 'left' },
        { type: 'doc', docId: 'reference', label: 'API reference', position: 'left' },
        { type: 'docsVersionDropdown', position: 'right' },
        { href: 'https://github.com/x-wp/di', label: 'GitHub', position: 'right' },
      ],
    },
    prism: { theme: themes.github, darkTheme: themes.vsDark, additionalLanguages: ['php', 'bash'] },
  },
};
