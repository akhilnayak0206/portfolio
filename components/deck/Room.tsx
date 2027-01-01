import { type CSSProperties, type ReactNode, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import styles from '@/styles/pages/DeckPage.module.scss';
import rooms from '@/styles/pages/Rooms.module.scss';
import Analytics, { track } from '@/components/Analytics';
import Seo, { SITE_URL } from '@/components/Seo';
import useVisitPing from 'utils/useVisitPing';
import { links } from '../../defaultData.json';
import { deckFonts } from './fonts';
import Stripes from './Stripes';
import { TAPES, type TapeId } from './tapes';
import useTheme from './useTheme';

const MessageForm = dynamic(() => import('./MessageForm'), { ssr: false });

const PAGES = [
  { path: '/', name: 'Tape deck' },
  { path: '/projects', name: 'Projects' },
  { path: '/skills', name: 'Skills' },
  { path: '/contact-me', name: 'Contact' },
];

type Props = {
  tape: TapeId; // which tape's colours the page wears
  path: string;
  title: string;
  description?: string;
  noindex?: boolean;
  footer?: boolean;
  children: (record: () => void) => ReactNode;
};

// The frame around every page except the tape deck itself.
export default function Room({ tape: id, path, title, description, noindex, footer = true, children }: Props) {
  const [writing, setWriting] = useState(false);
  const { switchTheme, themeLabel } = useTheme();
  const tape = TAPES.find((t) => t.id === id);
  const page = PAGES.find((p) => p.path === path);
  useVisitPing();

  const record = () => {
    track('message_open');
    setWriting(true);
  };

  const breadcrumbs = page && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Akhil Nayak', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: page.name, item: `${SITE_URL}${path}` },
    ],
  };

  return (
    <div className={`${deckFonts} ${styles.page} ${rooms.room}`} data-swapped={false} style={{ '--day': tape.room, '--night': tape.night, '--ink': tape.ink, '--mark': tape.mark, '--mark-text': tape.markText } as CSSProperties}>
      <Analytics />
      <Seo title={title} description={description} path={path} noindex={noindex} jsonLd={breadcrumbs} />
      <div className={styles.flood} aria-hidden='true'><Stripes tape={tape} /></div>

      <header className={styles.top}>
        <strong><Link href='/'>Akhil Nayak</Link></strong>
        <nav aria-label='Pages' className={rooms.pages}>
          {PAGES.map((p) => <Link key={p.path} href={p.path} aria-current={p.path === path ? 'page' : undefined}>{p.name}</Link>)}
          <button onClick={switchTheme}>{themeLabel}</button>
        </nav>
      </header>

      <main className={rooms.main}>{children(record)}</main>

      {footer && (
        <footer className={rooms.footer}>
          <h2>Let&apos;s make something amazing together.</h2>
          <button className={styles.record} onClick={record}><i /> Record a message</button>
        </footer>
      )}

      {writing && <MessageForm email={links.email} tape={tape} onClose={() => setWriting(false)} />}
    </div>
  );
}
