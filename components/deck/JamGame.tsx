import { useCallback, useEffect, useRef, useState } from 'react';
import styles from '@/styles/pages/DeckPage.module.scss';
import { track } from '@/components/Analytics';
import type { DeckAudio } from './audio';
import { CHANNELS } from './tapes';

const BPM = 104;
const STEP = 60 / BPM / 4;
const LEAD = 2.2;
const SPEED = 190; // px per second
const HIT_WINDOW = 0.15;

// [step in bar, lane] per bar. Starts with one layer, ends with the full stack.
const BARS: [number, number][][] = [
  [[0, 0], [4, 0], [8, 0], [12, 0]],
  [[0, 1], [4, 0], [8, 1], [12, 0]],
  [[0, 1], [4, 2], [8, 1], [12, 2]],
  [[0, 3], [4, 2], [8, 0], [12, 2]],
  [[0, 0], [4, 2], [6, 0], [8, 1], [12, 2]],
  [[0, 3], [4, 2], [8, 0], [10, 0], [12, 2]],
  [[0, 1], [2, 0], [4, 2], [8, 3], [12, 2], [14, 0]],
  [[0, 0], [4, 1], [6, 0], [8, 3], [12, 2]],
  [[0, 1], [0, 3], [4, 2], [6, 0], [8, 1], [12, 2], [14, 0]],
  [[0, 0], [2, 0], [4, 2], [8, 3], [10, 1], [12, 2]],
  [[0, 1], [4, 2], [6, 0], [8, 0], [8, 3], [12, 2], [14, 1]],
  [[0, 0], [4, 1], [8, 2], [12, 3]],
];
const NOTES = BARS.flatMap((bar, b) =>
  bar.map(([s, lane], i) => ({
    step: b * 16 + s,
    time: (b * 16 + s) * STEP,
    lane,
    name: CHANNELS[lane].skills[(b + i) % CHANNELS[lane].skills.length],
  }))
);
const END = BARS.length * 16 * STEP + 0.6;

const verdict = (pct: number) => {
  if (pct === 100) return 'Flawless. Zero bugs in production.';
  if (pct >= 85) return 'Shipped. The whole stack held together.';
  if (pct >= 60) return 'Good build, a few warnings.';
  return 'Build failed. Luckily, rebuilding is free.';
};

type Props = {
  audio: DeckAudio;
  active: boolean;
  onRunning: (running: boolean) => void;
  onHire: () => void;
};

export default function JamGame({ audio, active, onRunning, onHire }: Props) {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState({ hits: 0, combo: 0, longest: 0 });
  const [best, setBest] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const pads = useRef<(HTMLButtonElement | null)[]>([]);
  const start = useRef(0);
  const state = useRef<('hit' | 'miss' | null)[]>([]);

  const mark = useCallback((i: number, result: 'hit' | 'miss') => {
    state.current[i] = result;
    const el = strip.current?.children[i] as HTMLElement | undefined;
    if (el) el.dataset.state = result;
    setScore((s) => {
      const combo = result === 'hit' ? s.combo + 1 : 0;
      return {
        hits: s.hits + (result === 'hit' ? 1 : 0),
        combo,
        longest: Math.max(s.longest, combo),
      };
    });
  }, []);

  const press = useCallback(
    (lane: number) => {
      const t = audio.now() - start.current;
      let target = -1;
      NOTES.forEach((n, i) => {
        const gap = Math.abs(n.time - t);
        if (n.lane !== lane || state.current[i] || gap > HIT_WINDOW) return;
        if (target < 0 || gap < Math.abs(NOTES[target].time - t)) target = i;
      });
      const pad = pads.current[lane];
      if (pad) {
        pad.dataset.flash = target < 0 ? 'miss' : 'hit';
        setTimeout(() => delete pad.dataset.flash, 120);
      }
      if (target < 0) return audio.miss();
      audio.hit(lane, NOTES[target].step);
      mark(target, 'hit');
    },
    [audio, mark]
  );

  const begin = () => {
    state.current = NOTES.map(() => null);
    for (const el of Array.from(strip.current?.children || []))
      delete (el as HTMLElement).dataset.state;
    setScore({ hits: 0, combo: 0, longest: 0 });
    start.current = audio.startJam(BPM, LEAD);
    onRunning(true);
    setPhase('playing');
  };

  useEffect(() => {
    setBest(Number(localStorage.getItem('deck-jam-best')) || 0);
  }, []);

  useEffect(() => {
    if (!active) setPhase('ready');
  }, [active]);

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame = 0;
    const draw = () => {
      const t = audio.now() - start.current;
      if (strip.current) strip.current.style.transform = `translateY(${t * SPEED}px)`;
      NOTES.forEach((n, i) => {
        if (!state.current[i] && t > n.time + HIT_WINDOW) mark(i, 'miss');
      });
      if (t > END) {
        const pct = Math.round(
          (state.current.filter((s) => s === 'hit').length / NOTES.length) * 100
        );
        setBest((b) => {
          const top = Math.max(b, pct);
          localStorage.setItem('deck-jam-best', String(top));
          return top;
        });
        track('jam_finish', { score: pct });
        audio.stop();
        onRunning(false);
        setPhase('done');
        return;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const lane = CHANNELS.findIndex((c) => c.key === e.key.toLowerCase());
      if (lane >= 0) press(lane);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
    };
  }, [phase, audio, mark, press, onRunning]);

  const pct = Math.round((score.hits / NOTES.length) * 100);

  return (
    <div className={styles.jam}>
      <div className={styles.jamScore}>
        <span><b>{score.hits}</b> of {NOTES.length} caught</span>
        <span><b>{score.combo}</b> in a row</span>
        {best > 0 && <span>Best <b>{best}%</b></span>}
      </div>
      <div className={styles.lanes}>
        <div className={styles.laneLines} aria-hidden='true'><i /><i /><i /><i /></div>
        <div className={styles.strip} ref={strip} aria-hidden='true'>
          {NOTES.map((n, i) => (
            <span
              key={i}
              style={{ left: `${n.lane * 25}%`, bottom: n.time * SPEED, background: CHANNELS[n.lane].color }}
            >
              {n.name}
            </span>
          ))}
        </div>
        <div className={styles.hitLine} aria-hidden='true' />
        {phase !== 'playing' && (
          <div className={styles.jamCover}>
            {phase === 'done' ? (
              <>
                <strong>{pct}%</strong>
                <p>{verdict(pct)} Your longest run was {score.longest}.</p>
                <button className={styles.button} onClick={begin}>Play again</button>
                <button className={styles.textButton} onClick={onHire}>Now hire the real one</button>
              </>
            ) : (
              <>
                <p>Catch each block as it crosses the line. Use the <b>D&nbsp;F&nbsp;J&nbsp;K</b> keys, or tap the pads.</p>
                <button className={styles.button} onClick={begin}>Start the jam</button>
              </>
            )}
          </div>
        )}
      </div>
      <div className={styles.pads}>
        {CHANNELS.map((c, lane) => (
          <button
            key={c.name}
            ref={(el) => { pads.current[lane] = el; }}
            style={{ background: c.color }}
            disabled={phase !== 'playing'}
            onPointerDown={() => press(lane)}
          >
            {c.name}
            <kbd>{c.key.toUpperCase()}</kbd>
          </button>
        ))}
      </div>
    </div>
  );
}
