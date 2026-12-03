import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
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
  { path: 'modules', title: 'Modules and startup', detail: 'Bind services, import modules, and choose when your plugin starts.' },
  { path: 'hooks', title: 'Handlers and hooks', detail: 'Connect PHP methods to actions and filters, and pass them dependencies.' },
  { path: 'integrations', title: 'WordPress integrations', detail: 'Register AJAX callbacks, REST routes, and WP-CLI commands.' },
];

export default function Home() {
  const stable = useLatestVersion();
  const icon = useBaseUrl('/img/xwp-icon.svg');

  return (
    <Layout title="Dependency injection for WordPress" description={`Build WordPress plugins with XWP-DI v${stable.name}. Learn how to inject services, register hooks with PHP attributes, and configure modules.`}>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="intro">
          <div>
            <div className={styles.identity}>
              <img className={styles.icon} src={icon} width="88" height="88" alt="xWP" />
              <a className={styles.release} href={`https://github.com/x-wp/di/releases/tag/v${stable.name}`}>Stable release · v{stable.name}</a>
            </div>
            <h1 id="intro">Dependency injection <span>for WordPress.</span></h1>
            <p className={styles.lede}>Connect WordPress actions and filters to PHP classes. Declare hooks with attributes and let the container supply the services each handler needs.</p>
            <div className={styles.actions}>
              <Link className="button button--primary" to={`${stable.path}/`}>Build your first plugin</Link>
              <Link className={styles.secondary} to={`${stable.path}/reference/`}>API reference</Link>
            </div>
          </div>
          <div className={styles.sample}>
            <div className={styles.filename}>Login_Handler.php</div>
            <CodeBlock language="php">{example}</CodeBlock>
          </div>
        </section>
        <section className={styles.guides} aria-labelledby="guides-heading">
          <h2 id="guides-heading">Developer guides</h2>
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
