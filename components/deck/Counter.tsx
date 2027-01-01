import styles from '@/styles/pages/DeckPage.module.scss';

const Digit = ({ value }: { value: number }) => (
  <span className={styles.drum}>
    <span style={{ transform: `translateY(${-value * 10}%)` }}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
        <i key={n}>{n}</i>
      ))}
    </span>
  </span>
);

const Unit = ({ digits, label }: { digits: string; label: string }) => (
  <span className={styles.unit} aria-hidden='true'>
    <span className={styles.digits}>
      {digits.split('').map((d, i) => <Digit key={i} value={Number(d)} />)}
    </span>
    <small>{label}</small>
  </span>
);

// Whole years only. The server works the number out, so the start date itself
// never reaches the browser.
export default function Counter({ experience }: { experience: number }) {
  return (
    <div className={styles.counter} role='img' aria-label={`${experience}+ years of experience, coding since 2018`}>
      <Unit digits={String(experience).padStart(2, '0')} label='years' />
      <Unit digits='2018' label='coding since' />
    </div>
  );
}
