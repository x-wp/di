import React from 'react';
import SiteMetadata from '@theme-original/SiteMetadata';
import { PageMetadata } from '@docusaurus/theme-common';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

export default function LocalizedSiteMetadata() {
  const { i18n: { currentLocale } } = useDocusaurusContext();
  const image = currentLocale === 'sr' ? 'img/social-card-sr.png' : 'img/social-card.png';
  const alt = translate({
    id: 'share.imageAlt',
    message: 'XWP-DI stable v1 documentation for WordPress, with the blue xWP icon.',
  });
  return (
    <>
      <SiteMetadata />
      <PageMetadata image={image}>
        <meta property="og:image:alt" content={alt} />
        <meta name="twitter:image:alt" content={alt} />
      </PageMetadata>
    </>
  );
}
