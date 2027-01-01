import styles from '@/styles/pages/DeckPage.module.scss';
import type { Tape } from './tapes';

const Reel = ({ x, side }: { x: number; side: 'left' | 'right' }) => (
  <g>
    <circle data-pack={side} cx={x} cy='112' r={side === 'left' ? 33 : 19} fill='#3a2119' />
    <g className={styles.reel}>
      <circle cx={x} cy='112' r='16' fill='#fbf9f4' />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect key={a} x={x - 2} y='98' width='4' height='7' fill='#1f0b12' transform={`rotate(${a} ${x} 112)`} />
      ))}
      <circle cx={x} cy='112' r='7' fill='#1f0b12' />
    </g>
  </g>
);

export default function Cassette({ tape }: { tape: Tape }) {
  const clip = `window-${tape.id}`;
  return (
    <svg viewBox='0 0 320 204' className={styles.cassette} aria-hidden='true'>
      <rect y='4' width='320' height='200' rx='14' fill='#1f0b12' opacity='.35' />
      <rect width='320' height='200' rx='14' fill={tape.shell} />
      <path d='M14 1h292a13 13 0 0 1 13 13' fill='none' stroke='#fff' strokeOpacity='.55' strokeWidth='2' />
      <path d='M0 150h320v36a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14z' fill='#1f0b12' opacity='.12' />
      <rect x='20' y='16' width='280' height='138' rx='8' fill='#fbf9f4' />
      <path d='M20 74h280v14H20z' fill={tape.stripe} />
      <path d='M20 88h280v14H20z' fill={tape.shell} />
      <path d='M20 102h280v14H20z' fill={tape.stripe} opacity='.55' />
      <text x='36' y='60' className={styles.handwriting}>{tape.title}</text>
      <rect x='66' y='80' width='188' height='64' rx='32' fill='#1f0b12' />
      <clipPath id={clip}><rect x='70' y='84' width='180' height='56' rx='28' /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x='70' y='84' width='180' height='56' fill='#8d7f7a' />
        <Reel x={104} side='left' />
        <Reel x={216} side='right' />
        <path d='M70 84h120l-44 56H70z' fill='#fff' opacity='.12' />
      </g>
      <path d='M62 200l12-34h172l12 34z' fill='#1f0b12' opacity='.28' />
      <g fill='#1f0b12'>
        <circle cx='100' cy='184' r='6' /><circle cx='220' cy='184' r='6' />
        <circle cx='140' cy='188' r='4' /><circle cx='180' cy='188' r='4' />
      </g>
      <g fill='#1f0b12' opacity='.45'>
        <circle cx='10' cy='10' r='4' /><circle cx='310' cy='10' r='4' />
        <circle cx='10' cy='190' r='4' /><circle cx='310' cy='190' r='4' />
      </g>
    </svg>
  );
}
