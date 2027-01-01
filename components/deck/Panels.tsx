import Image from 'next/image';
import Link from 'next/link';
import styles from '@/styles/pages/DeckPage.module.scss';
import { CHANNELS, TAPES, type TapeId } from './tapes';

export type Award = { title: string; subtitle: string; source?: { name: string; url: string } };
export type YearGroup = { year: number; wins: Award[]; certificates: Award[] };
export type Project = {
  title: string;
  description: string;
  codeUrl: string | null;
  websiteUrl: string | null;
  image: string;
};
export type Links = { email: string; linkedIn: string; github: string; stackOverflow: string; twitter: string; instagram: string };

type Go = (id: TapeId) => void;

export function HelloPanel({ experience, projects, wins, go }: { experience: number; projects: number; wins: number; go: Go }) {
  return (
    <>
      <h2>Hi, I&apos;m Akhil Nayak.</h2>
      <p className={styles.lead}>
        I&apos;m an AI full-stack engineer in Mumbai. I build the whole thing: the React
        interface, the Node and Python services behind it, the MongoDB or SQL data
        underneath, and the AI features on top.
      </p>
      <dl className={styles.figures}>
        <div><dt>years on the job</dt><dd>{experience}+</dd></div>
        <div><dt>projects built</dt><dd>{projects}</dd></div>
        <div><dt>awards and promotions</dt><dd>{wins}</dd></div>
      </dl>
      <p>
        I started teaching myself to code in 2018 with freeCodeCamp and HackerRank, and
        I haven&apos;t stopped since.
      </p>
      <div className={styles.actions}>
        <button className={styles.button} onClick={() => go('career')}>Play my career</button>
        <button className={styles.textButton} onClick={() => go('hire')}>Skip to hiring me</button>
      </div>
      <ol className={styles.tracks} aria-label='What is on each tape'>
        {TAPES.slice(1).map((t) => (
          <li key={t.id}>
            <button onClick={() => go(t.id)}>
              <i style={{ background: t.room }} />
              <b>{t.title}</b>
              <span>{t.about}</span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}

export function CareerPanel({ experience, years }: { experience: number; years: YearGroup[] }) {
  return (
    <>
      <h2>The career tape so far</h2>
      <ol className={styles.timeline}>
        <li className={styles.live}>
          <b>Now</b>
          <div><h3>Still recording</h3><p>{experience}+ years of professional work, and counting.</p></div>
        </li>
        {years.map(({ year, wins, certificates }) => (
          <li key={year}>
            <b>{year}</b>
            <div>
              {wins.map((w) => (
                <div key={w.title} className={styles.win}>
                  <h3>{w.title}</h3>
                  <p>{w.subtitle}</p>
                </div>
              ))}
              {certificates.length > 0 && (
                <details>
                  <summary>
                    {certificates.length} {certificates.length === 1 ? 'certificate' : 'certificates'}
                    {certificates.some((c) => /paper/i.test(c.title)) && ', including a published paper'}
                  </summary>
                  {certificates.map((c) => (
                    <div key={c.title} className={styles.certificate}>
                      <h4>{c.title}</h4>
                      <p>
                        {c.subtitle}
                        {c.source && <a href={c.source.url} target='_blank' rel='noreferrer' aria-label={`${c.title} on ${c.source.name}`}>{c.source.name}</a>}
                      </p>
                    </div>
                  ))}
                </details>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function StackPanel({ mix, toggle, go }: { mix: boolean[]; toggle: (i: number) => void; go: Go }) {
  const on = mix.filter(Boolean).length;
  return (
    <>
      <h2>Full stack, full band</h2>
      <p className={styles.lead}>
        Each layer plays a part in this song. Switch one off and hear what a product sounds
        like without it.
      </p>
      <div className={styles.mixer}>
        {CHANNELS.map((c, i) => (
          <div key={c.name} className={styles.channel} data-on={mix[i]}>
            <button role='switch' aria-checked={mix[i]} aria-label={`${c.name}, plays the ${c.plays}`} onClick={() => toggle(i)}>
              <span className={styles.fader}><i style={{ background: c.color }} /></span>
            </button>
            <div>
              <h3>{c.name} <small>plays the {c.plays}</small></h3>
              <ul>{c.skills.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>
        ))}
      </div>
      <p aria-live='polite'>
        {on === 4 ? 'All four layers are on. That is the job I do.' : on === 0 ? 'Silence. This is why you hire the whole band.' : `${on} of 4 layers on. Something is missing.`}
      </p>
      <button className={styles.textButton} onClick={() => go('jam')}>Think you can play it yourself?</button>
      <p className={styles.more}><Link href='/skills'>Read about every tool I use</Link></p>
    </>
  );
}

export function ProjectsPanel({ projects }: { projects: Project[] }) {
  return (
    <>
      <h2>{projects.length} things I&apos;ve built</h2>
      <p className={styles.more}><Link href='/projects'>Browse all the project screenshots</Link></p>
      <ul className={styles.projects}>
        {projects.map((p) => (
          <li key={p.title}>
            <div className={styles.shot}>
              <Image src={p.image} alt={`${p.title} screenshot`} fill sizes='(max-width: 700px) 90vw, 280px' />
            </div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <div>
              {p.websiteUrl && <a href={p.websiteUrl} target='_blank' rel='noreferrer' aria-label={`${p.title} live site`}>Live site</a>}
              {p.codeUrl && <a href={p.codeUrl} target='_blank' rel='noreferrer' aria-label={`${p.title} code`}>Code</a>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function HirePanel({ links, complete, onRecord }: { links: Links; complete: boolean; onRecord: () => void }) {
  return (
    <>
      <h2>This tape is blank. It&apos;s yours.</h2>
      <p className={styles.lead}>
        {complete
          ? "You've played every tape on the shelf, so you know me fairly well by now. Tell me what you're building."
          : "Tell me about the role, the product or the problem, and I'll write back."}
      </p>
      <button className={styles.record} onClick={onRecord}>
        <i /> Record a message
      </button>
      <ul className={styles.contacts}>
        <li><a href={`mailto:${links.email}`}>Email<span>{links.email}</span></a></li>
        <li><a href={links.linkedIn} target='_blank' rel='noreferrer'>LinkedIn<span>akhil-nayak</span></a></li>
        <li><a href={links.github} target='_blank' rel='noreferrer'>GitHub<span>akhilnayak0206</span></a></li>
        <li><a href={links.stackOverflow} target='_blank' rel='noreferrer'>Stack Overflow<span>akhil-nayak</span></a></li>
      </ul>
    </>
  );
}
