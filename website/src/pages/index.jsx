import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Translate, { translate } from '@docusaurus/Translate';
import { useLatestVersion } from '@docusaurus/plugin-content-docs/client';
import CodeBlock from '@theme/CodeBlock';
import styles from './index.module.css';

const example = `#[Filter( tag: 'login_message' )]
public function welcome(
    string $message
): string {
    $text = $this->copy->welcome();

    return $message . '<p>' .
        esc_html( $text ) . '</p>';
}`;

const chapters = [
  {
    path: 'modules',
    title: translate({ id: 'home.modules.title', message: 'Modules and startup' }),
    detail: translate({ id: 'home.modules.detail', message: 'Bind services, import modules, and choose when your plugin starts.' }),
  },
  {
    path: 'hooks',
    title: translate({ id: 'home.hooks.title', message: 'Handlers and hooks' }),
    detail: translate({ id: 'home.hooks.detail', message: 'Connect PHP methods to actions and filters, and pass them dependencies.' }),
  },
  {
    path: 'integrations',
    title: translate({ id: 'home.integrations.title', message: 'WordPress integrations' }),
    detail: translate({ id: 'home.integrations.detail', message: 'Register AJAX callbacks, REST routes, and WP-CLI commands.' }),
  },
];

export default function Home() {
  const stable = useLatestVersion();
  const icon = useBaseUrl('/img/xwp-icon.svg');
  const title = translate({ id: 'home.title', message: 'Dependency injection for WordPress' });
  const description = translate({
    id: 'home.description',
    message: 'Build WordPress plugins with XWP-DI v{version}. Learn how to inject services, register hooks with PHP attributes, and configure modules.',
  }, { version: stable.name });

  return (
    <Layout title={title} description={description}>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="intro">
          <div>
            <div className={styles.identity}>
              <img className={styles.icon} src={icon} width="88" height="88" alt="xWP" />
              <a className={styles.release} href={`https://github.com/x-wp/di/releases/tag/v${stable.name}`}>
                <Translate id="home.release" values={{ version: stable.name }}>{'Stable release · v{version}'}</Translate>
              </a>
            </div>
            <h1 id="intro">
              <Translate id="home.heading" values={{ platform: <span><Translate id="home.platform">for WordPress.</Translate></span> }}>
                {'Dependency injection {platform}'}
              </Translate>
            </h1>
            <p className={styles.lede}>
              <Translate id="home.intro">Connect WordPress actions and filters to PHP classes. Declare hooks with attributes and let the container supply the services each handler needs.</Translate>
            </p>
            <div className={styles.actions}>
              <Link className="button button--primary" to={`${stable.path}/`}><Translate id="home.quickstart">Build your first plugin</Translate></Link>
              <Link className={styles.secondary} to={`${stable.path}/reference/`}><Translate id="home.reference">API reference</Translate></Link>
            </div>
          </div>
          <div className={styles.sample}>
            <div className={styles.filename}>Login_Handler.php</div>
            <CodeBlock language="php">{example}</CodeBlock>
          </div>
        </section>
        <section className={styles.guides} aria-labelledby="guides-heading">
          <h2 id="guides-heading"><Translate id="home.guides">Developer guides</Translate></h2>
          <div className={styles.chapters}>
            {chapters.map(({ path, title, detail }) => (
              <Link key={path} className={styles.chapter} to={`${stable.path}/${path}/`}>
                <h3>{title}</h3><p>{detail}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
