import type { CSSProperties } from 'react';
import type { Tape } from './tapes';

export default function Stripes({ tape }: { tape: Tape }) {
  return (
    <svg viewBox='0 0 1440 900' preserveAspectRatio='xMidYMid slice'>
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M-40 ${640 + i * 46}H${560 + i * 30}C${900 + i * 20} ${640 + i * 46} ${820 + i * 46} ${120 + i * 46} ${1120 + i * 20} ${120 + i * 46}H1480`}
          style={{ stroke: [tape.shell, '#fff', tape.stripe, 'var(--edge)'][i], '--o': [0.5, 0.28, 0.42, 0.16][i] } as CSSProperties}
        />
      ))}
    </svg>
  );
}
