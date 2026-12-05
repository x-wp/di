import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const releases = JSON.parse(readFileSync('versions.json', 'utf8'));
const translationRoot = 'i18n/sr/docusaurus-plugin-content-docs';
const versions = [
  ['docs', 'current'],
  ...releases.map(version => [`versioned_docs/version-${version}`, `version-${version}`]),
];

for (const [source, version] of versions) {
  for (const file of readdirSync(source, { recursive: true })) {
    if (!/\.mdx?$/.test(file)) continue;
    const translation = join(translationRoot, version, file);
    if (!existsSync(translation)) {
      throw new Error(`Missing Serbian translation for ${join(source, file)}: ${translation}`);
    }
  }
}
