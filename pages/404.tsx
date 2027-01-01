import Link from 'next/link';
import styles from '@/styles/pages/DeckPage.module.scss';
import rooms from '@/styles/pages/Rooms.module.scss';
import Cassette from '@/components/deck/Cassette';
import Room from '@/components/deck/Room';
import { TAPES } from '@/components/deck/tapes';

const LOST = { ...TAPES[0], title: '404' };

export default function NotFoundPage() {
  return (
    <Room tape='jam' path='/404' title='Page not found | Akhil Nayak' noindex footer={false}>
      {() => (
        <div className={rooms.lost}>
          <div className={rooms.tangle}>
            <Cassette tape={LOST} />
            <svg viewBox='0 0 320 130' aria-hidden='true'>
              <path d='M104 0C96 46 30 30 44 74s96 26 84-12-76 4-36 42 120 18 112-26-64-22-40 14 92 30 104-4-34-44-52-88' />
            </svg>
          </div>
          <div className={rooms.paper}>
            <h1>If someone asks where this page is, it has left the country.</h1>
            <Link href='/' className={`${styles.button} ${rooms.home}`}>Back to the tape deck</Link>
          </div>
        </div>
      )}
    </Room>
  );
}
