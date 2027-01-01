import { type CSSProperties, useCallback, useContext, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import styles from '@/styles/pages/DeckPage.module.scss';
import { ChatMeContext, LoaderContext } from '@/components/Context';
import { track } from '@/components/Analytics';
import Loader from '@/components/Loader';
import { DeckAudio } from './audio';
import Cassette from './Cassette';
import Counter from './Counter';
import JamGame from './JamGame';
import { CareerPanel, HelloPanel, HirePanel, ProjectsPanel, StackPanel, type Links, type Project, type YearGroup } from './Panels';
import { TAPES, type Tape, type TapeId } from './tapes';

const room = (t: Tape) => ({ '--day': t.room, '--night': t.night }) as CSSProperties;

type Props = { experience: number; years: YearGroup[]; projects: Project[]; links: Links };

// Only fetched when someone opens the message form.
const ChatMePopup = dynamic(() => import('@/components/ChatMePopup'), { ssr: false });

const Speaker = ({ children }: { children?: React.ReactNode }) => (
  <div className={styles.speaker}>
    <div className={styles.cone}><i /></div>
    {children}
  </div>
);

const Meter = () => (
  <svg viewBox='0 0 100 58' className={styles.meter} aria-hidden='true'>
    <rect width='100' height='58' rx='5' fill='#fff3cf' />
    <path d='M14 32a50 50 0 0 1 50-14' fill='none' stroke='#1f0b12' strokeWidth='2.5' />
    <path d='M66 18.500a50 50 0 0 1 20 13.500' fill='none' stroke='#e0331c' strokeWidth='5' />
    <line data-needle='' x1='50' y1='60' x2='50' y2='12' stroke='#e0331c' strokeWidth='2.5' />
    <path d='M30 58a20 14 0 0 1 40 0z' fill='#1f0b12' />
  </svg>
);

export default function TapeDeck({ experience, years, projects, links }: Props) {
  const [audio] = useState(() => new DeckAudio());
  const [current, setCurrent] = useState<TapeId>('hello');
  const [previous, setPrevious] = useState(TAPES[0]);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [swapped, setSwapped] = useState(false); // no entrance animations until a tape is changed
  const [playing, setPlaying] = useState(false);
  const [jamming, setJamming] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [mix, setMix] = useState([true, true, true, true]);
  const [played, setPlayed] = useState<TapeId[]>([]);
  const [dropping, setDropping] = useState(false);
  const [openPopup, setOpenPopup] = useContext(ChatMeContext);
  const [loader] = useContext(LoaderContext);
  const machine = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);

  const tape = TAPES.find((t) => t.id === current);
  const index = TAPES.indexOf(tape);
  const rolling = playing || jamming;
  const complete = played.length === TAPES.length;

  const markPlayed = useCallback((id: TapeId) => {
    setPlayed((list) => {
      if (list.includes(id)) return list;
      const next = [...list, id];
      localStorage.setItem('deck-played', JSON.stringify(next));
      return next;
    });
  }, []);

  const load = useCallback(
    (id: TapeId) => {
      const next = TAPES.find((t) => t.id === id);
      audio.clunk(true);
      track('tape_play', { tape: id });
      if (id === current) {
        if (!jamming && id !== 'jam') {
          audio.play(next.bpm, next.transpose, 0.4);
          setPlaying(true);
          markPlayed(id);
        }
      } else {
        setPrevious(TAPES.find((t) => t.id === current));
        setCurrent(id);
        setSwapped(true);
        setJamming(false);
        markPlayed(id);
        if (id === 'jam') {
          audio.stop();
          setPlaying(false);
        } else {
          audio.play(next.bpm, next.transpose, 0.7);
          setPlaying(true);
        }
      }
      if (card.current) {
        card.current.scrollTop = 0;
        if (window.matchMedia('(max-width: 1099px)').matches)
          card.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [audio, current, jamming, markPlayed]
  );

  const togglePlay = useCallback(() => {
    if (jamming) return;
    audio.clunk();
    if (playing) audio.stop();
    else {
      audio.play(tape.bpm, tape.transpose);
      markPlayed(tape.id);
    }
    setPlaying(!playing);
  }, [audio, jamming, playing, tape, markPlayed]);

  const skip = (by: number) => load(TAPES[(index + by + TAPES.length) % TAPES.length].id);

  const record = () => {
    audio.clunk();
    track('message_open');
    setOpenPopup(true);
  };

  const toggleChannel = (i: number) => {
    const next = mix.map((on, n) => (n === i ? !on : on));
    audio.clunk();
    audio.setMix(next);
    setMix(next);
    if (!playing) {
      audio.play(tape.bpm, tape.transpose);
      setPlaying(true);
    }
  };

  const onRunning = useCallback((running: boolean) => {
    setJamming(running);
    if (running) setPlaying(false);
  }, []);

  const switchTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    audio.clunk();
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    setTheme(next);
  };

  useEffect(() => {
    if (document.documentElement.dataset.theme === 'light') setTheme('light');
    try {
      const saved = JSON.parse(localStorage.getItem('deck-played') || '[]');
      setPlayed(TAPES.map((t) => t.id).filter((id) => saved.includes(id)));
    } catch {
      // Unreadable saved progress just means starting again.
    }
  }, []);

  useEffect(() => () => audio.close(), [audio]);

  // Number keys load tapes, M mutes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (openPopup || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(TEXTAREA|SELECT)$/.test(el.tagName)) return;
      const picked = TAPES[Number(e.key) - 1];
      if (picked) load(picked.id);
      if (e.key.toLowerCase() === 'm') setVolume((v) => (v ? 0 : 0.6));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [load, openPopup]);

  useEffect(() => audio.setVolume(volume), [audio, volume]);

  // Needles and speaker cones follow the actual sound.
  useEffect(() => {
    const el = machine.current;
    if (!el || !rolling) return;
    let frame = 0;
    let level = 0;
    const draw = () => {
      const target = audio.level();
      level += (target - level) * (target > level ? 0.5 : 0.12);
      el.style.setProperty('--level', level.toFixed(3));
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      el.style.setProperty('--level', '0');
    };
  }, [audio, rolling]);

  // Reading the card winds the tape from the left reel to the right one.
  const onRead = () => {
    const { scrollTop, scrollHeight, clientHeight } = card.current;
    const pos = scrollTop / Math.max(1, scrollHeight - clientHeight);
    const door = machine.current;
    door.querySelector('[data-door] [data-pack=left]')?.setAttribute('r', String(33 - 14 * pos));
    door.querySelector('[data-door] [data-pack=right]')?.setAttribute('r', String(19 + 14 * pos));
  };

  const panels: [TapeId, React.ReactNode][] = [
    ['hello', <HelloPanel key='p' experience={experience} projects={projects.length} wins={years.reduce((n, y) => n + y.wins.filter((w) => !/^Joined /.test(w.title)).length, 0)} go={load} />],
    ['career', <CareerPanel key='p' experience={experience} years={years} />],
    ['stack', <StackPanel key='p' mix={mix} toggle={toggleChannel} go={load} />],
    ['projects', <ProjectsPanel key='p' projects={projects} />],
    ['jam', (
      <div key='p'>
        <h2>Jam with the full stack</h2>
        <JamGame audio={audio} active={current === 'jam'} onRunning={onRunning} onHire={() => load('hire')} />
      </div>
    )],
    ['hire', <HirePanel key='p' links={links} complete={complete} onRecord={record} />],
  ];

  return (
    <div className={styles.page} data-rolling={rolling} data-swapped={swapped} style={{ ...room(previous), '--ink': tape.ink } as CSSProperties}>
      <div key={current} className={styles.flood} style={room(tape)} aria-hidden='true'>
        <svg viewBox='0 0 1440 900' preserveAspectRatio='xMidYMid slice'>
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M-40 ${640 + i * 46}H${560 + i * 30}C${900 + i * 20} ${640 + i * 46} ${820 + i * 46} ${120 + i * 46} ${1120 + i * 20} ${120 + i * 46}H1480`}
              style={{ stroke: [tape.shell, '#fff', tape.stripe, 'var(--edge)'][i], '--o': [0.5, 0.28, 0.42, 0.16][i] } as CSSProperties}
            />
          ))}
        </svg>
      </div>

      <header className={styles.top}>
        <strong>Akhil Nayak</strong>
        <nav aria-label='Links'>
          <a href={links.linkedIn} target='_blank' rel='noreferrer'>LinkedIn</a>
          <a href={links.github} target='_blank' rel='noreferrer'>GitHub</a>
          <a href={`mailto:${links.email}`}>Email</a>
          <Link href='/classic'>Classic site</Link>
          <button onClick={switchTheme}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
        </nav>
      </header>

      <main className={styles.stage}>
        <div className={styles.left}>
          <h1><span className={styles.srOnly}>Akhil Nayak: </span>AI full-stack engineer, coding since 2018</h1>

          <div
            ref={machine}
            className={styles.machine}
            data-dropping={dropping}
            onDragOver={(e) => { e.preventDefault(); setDropping(true); }}
            onDragLeave={() => setDropping(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDropping(false);
              const id = e.dataTransfer.getData('text/plain') as TapeId;
              if (TAPES.some((t) => t.id === id)) load(id);
            }}
          >
            <div className={styles.handle} />
            <div className={styles.faceplate}>
              <span className={styles.lamp}><i />Experience</span>
              <Counter experience={experience} />
            </div>

            <div className={styles.body}>
              <Speaker>
                {TAPES.slice(0, 3).map((t, i) => played.includes(t.id) && (
                  <span key={t.id} className={styles.sticker} data-spot={i} style={{ background: t.room, color: t.ink }}>{t.sticker}</span>
                ))}
              </Speaker>
              <div className={styles.door} data-door=''>
                <div key={current} className={styles.loaded}><Cassette tape={tape} /></div>
                <div className={styles.glass} />
              </div>
              <Speaker>
                {TAPES.slice(3).map((t, i) => played.includes(t.id) && (
                  <span key={t.id} className={styles.sticker} data-spot={i + 3} style={{ background: t.room, color: t.ink }}>{t.sticker}</span>
                ))}
              </Speaker>
            </div>

            <div className={styles.controls}>
              <div className={styles.meters}><Meter /><Meter /></div>
              <div className={styles.keys}>
                <button className={styles.recKey} onClick={record} aria-label='Message Akhil'>
                  <svg viewBox='0 0 24 24'><circle cx='12' cy='12' r='7' /></svg>Message
                </button>
                <button onClick={() => skip(-1)} aria-label='Back to previous tape'>
                  <svg viewBox='0 0 24 24'><path d='M12 5v14L3 12zM21 5v14l-9-7z' /></svg>Back
                </button>
                <button onClick={togglePlay} disabled={jamming} data-down={rolling} className={styles.playKey} aria-label={playing ? 'Pause' : 'Play'}>
                  <svg viewBox='0 0 24 24'>{playing ? <path d='M6 5h4v14H6zM14 5h4v14h-4z' /> : <path d='M6 4l14 8-14 8z' />}</svg>{playing ? 'Pause' : 'Play'}
                </button>
                <button onClick={() => skip(1)} aria-label='Next tape'>
                  <svg viewBox='0 0 24 24'><path d='M3 5v14l9-7zM12 5v14l9-7z' /></svg>Next
                </button>
              </div>
              <label className={styles.volume}>
                <input type='range' min='0' max='1' step='0.05' value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
                Volume
              </label>
            </div>
          </div>

          <div className={styles.shelf}>
            <p>
              {complete ? (
                'Every tape played. Your sticker set is complete.'
              ) : (
                <>Pick a tape<span> or drag it into the deck</span>. {played.length} of {TAPES.length} played.</>
              )}
            </p>
            <div>
              {TAPES.map((t, i) => (
                <button
                  key={t.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
                  onClick={() => load(t.id)}
                  aria-label={`Play tape ${i + 1}: ${t.title}`}
                  aria-current={t.id === current}
                >
                  <Cassette tape={{ ...t, id: `${t.id}-shelf` as TapeId }} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <section ref={card} className={styles.card} onScroll={onRead} tabIndex={-1} aria-label='Liner notes'>
          {panels.map(([id, panel]) => (
            <article key={id} hidden={id !== current}>{panel}</article>
          ))}
        </section>
      </main>

      {loader && <Loader />}
      {openPopup && <ChatMePopup />}
    </div>
  );
}
