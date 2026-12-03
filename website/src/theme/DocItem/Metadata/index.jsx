import React from 'react';
import Head from '@docusaurus/Head';
import DocItemMetadata from '@theme-original/DocItem/Metadata';

export default function Metadata(props) {
  return (
    <>
      <DocItemMetadata {...props} />
      <Head><meta property="og:type" content="article" /></Head>
    </>
  );
}
