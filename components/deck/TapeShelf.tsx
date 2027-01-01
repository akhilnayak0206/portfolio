import { type CSSProperties, useState } from 'react';
import Image from 'next/image';
import rooms from '@/styles/pages/Rooms.module.scss';

export type Skill = { name: string; shelf: string; about: string; url: string; logo: string; darkLogo?: boolean };

const SHELLS = ['#ffd14a', '#ee5430', '#2b65dc', '#ff8fb0', '#14a899', '#f2ede6', '#8b4fb0'];

// A row of cassette spines. Pull one out to read its notes.
export default function TapeShelf({ name, skills, offset }: { name: string; skills: Skill[]; offset: number }) {
  const [pulled, setPulled] = useState(0);
  return (
    <section className={rooms.shelf} aria-label={name}>
      <div className={rooms.rack}>
        <h2>{name}</h2>
        <div>
          {skills.map((s, i) => (
            <button key={s.name} aria-pressed={i === pulled} onClick={() => setPulled(i)} style={{ '--shell': SHELLS[(i + offset) % SHELLS.length] } as CSSProperties}>
              <span>{s.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={rooms.notes} aria-live='polite'>
        {skills.map((s, i) => (
          <article key={s.name} hidden={i !== pulled}>
            <div className={rooms.logo} data-dark={Boolean(s.darkLogo)}>
              <Image src={s.logo} alt='' width={120} height={72} />
            </div>
            <div>
              <h3>{s.name}</h3>
              <p>{s.about}</p>
              <a href={s.url} target='_blank' rel='noreferrer' aria-label={`More about ${s.name}`}>Learn more</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
