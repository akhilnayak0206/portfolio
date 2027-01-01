import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import rooms from '@/styles/pages/Rooms.module.scss';
import styles from '@/styles/pages/DeckPage.module.scss';
import { track } from '@/components/Analytics';
import { DeckAudio } from './audio';

export type Show = {
  title: string;
  description: string;
  codeUrl: string | null;
  websiteUrl: string | null;
  shots: { src: string; full: string }[];
};

// A television that plays the screenshots of whichever project is picked from the list.
export default function Television({ shows }: { shows: Show[] }) {
  const [audio] = useState(() => new DeckAudio());
  const [channel, setChannel] = useState(0);
  const [shot, setShot] = useState(0);
  const [tuned, setTuned] = useState(''); // the picture that has finished loading
  const set = useRef<HTMLDivElement>(null);

  const show = shows[channel];
  const picture = show.shots[shot];
  const total = show.shots.length;

  useEffect(() => () => audio.close(), [audio]);

  const flip = (by: number) => {
    audio.clunk();
    setShot((shot + by + total) % total);
  };

  const pick = (i: number) => {
    audio.clunk(true);
    track('project_view', { project: shows[i].title });
    setChannel(i);
    setShot(0);
    if (window.matchMedia('(max-width: 1099px)').matches)
      set.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={rooms.cinema}>
      <section
        ref={set}
        className={rooms.tv}
        aria-label='Screenshots'
        onKeyDown={(e) => {
          if (total > 1 && e.key === 'ArrowLeft') flip(-1);
          if (total > 1 && e.key === 'ArrowRight') flip(1);
        }}
      >
        <svg viewBox='0 0 200 70' className={rooms.antenna} aria-hidden='true'><path d='M100 70 40 6M100 70 168 2' /><circle cx='40' cy='6' r='5' /><circle cx='168' cy='5' r='5' /></svg>
        <div className={rooms.screen} data-tuning={tuned !== picture.src}>
          <Image
            key={picture.src}
            src={picture.src}
            alt={`${show.title}, screenshot ${shot + 1} of ${total}`}
            fill
            priority={channel === 0 && shot === 0}
            sizes='(max-width: 1099px) 92vw, 54vw'
            onLoad={() => setTuned(picture.src)}
            onError={() => setTuned(picture.src)}
          />
        </div>
        <div className={rooms.tvPanel}>
          <p aria-live='polite'><b>{show.title}</b><span>Screenshot {shot + 1} of {total}</span></p>
          <div className={styles.keys}>
            <button onClick={() => flip(-1)} disabled={total < 2} aria-label='Back to previous screenshot'>
              <svg viewBox='0 0 24 24'><path d='M12 5v14L3 12zM21 5v14l-9-7z' /></svg>Back
            </button>
            <button onClick={() => flip(1)} disabled={total < 2} aria-label='Next screenshot'>
              <svg viewBox='0 0 24 24'><path d='M3 5v14l9-7zM12 5v14l9-7z' /></svg>Next
            </button>
          </div>
          <a href={picture.full} target='_blank' rel='noreferrer'>Full size</a>
        </div>
      </section>

      <ol className={rooms.guide}>
        {shows.map((s, i) => (
          <li key={s.title} data-on={i === channel}>
            <h2>
              <button onClick={() => pick(i)} aria-pressed={i === channel}>
                {s.title}
                <small>{s.shots.length} {s.shots.length === 1 ? 'screenshot' : 'screenshots'}</small>
              </button>
            </h2>
            <p>{s.description}</p>
            {s.websiteUrl && <a href={s.websiteUrl} target='_blank' rel='noreferrer' aria-label={`${s.title} live site`}>Live site</a>}
            {s.codeUrl && <a href={s.codeUrl} target='_blank' rel='noreferrer' aria-label={`${s.title} code`}>Code</a>}
          </li>
        ))}
      </ol>
    </div>
  );
}
