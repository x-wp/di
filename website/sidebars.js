/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
module.exports = {
  guides: [
    'quickstart',
    { type: 'category', label: 'Guides', collapsed: false, items: ['modules', 'hooks', 'integrations'] },
    'reference',
  ],
};
