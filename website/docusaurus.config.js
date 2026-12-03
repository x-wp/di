const { themes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'XWP-DI',
  tagline: 'Dependency injection for WordPress',
  favicon: 'favicon.ico',
  url: 'https://dependency-injection.wp.rs',
  baseUrl: '/',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  presets: [
    ['classic', {
      docs: { routeBasePath: 'v1', sidebarPath: require.resolve('./sidebars.js') },
      blog: false,
      theme: { customCss: require.resolve('./src/css/custom.css') },
      sitemap: { ignorePatterns: ['/404.html'] },
    }],
  ],
  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: 'XWP-DI',
      items: [
        { type: 'docSidebar', sidebarId: 'v1', label: 'Guides', position: 'left' },
        { to: '/v1/reference/', label: 'API reference', position: 'left' },
        { href: 'https://github.com/x-wp/di', label: 'GitHub', position: 'right' },
      ],
    },
    prism: { theme: themes.github, darkTheme: themes.vsDark, additionalLanguages: ['php', 'bash'] },
  },
};
