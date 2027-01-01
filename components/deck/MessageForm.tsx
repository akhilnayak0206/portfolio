import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import ReCAPTCHA from 'react-google-recaptcha';
import styles from '@/styles/pages/DeckPage.module.scss';
import { track } from '@/components/Analytics';
import Cassette from './Cassette';
import type { Tape, TapeId } from './tapes';
import useRecorder, { MAX_SECONDS, type RecorderProblem } from './useRecorder';

type Status = 'writing' | 'checking' | 'sending' | 'sent' | 'failed';
type Props = { email: string; tape: Tape; onClose: () => void; onRecording?: () => void };

const PROBLEMS: Record<Exclude<RecorderProblem, ''>, string> = {
  blocked: 'Your microphone is blocked. Allow it in your browser and press Record again, or type your message.',
  missing: "This browser can't record here. Type your message instead.",
  silent: "That tape came out silent. Check your microphone and press Record again.",
  failed: "That recording didn't work. Press Record to try again, or type your message.",
};

const BARS = 48;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

// The last few seconds while recording, the whole message once it is on tape.
const wave = (levels: number[], recording: boolean) => {
  if (recording) return [...Array(Math.max(0, BARS - levels.length)).fill(0), ...levels.slice(-BARS)];
  return Array.from({ length: BARS }, (_, i) => {
    const from = Math.floor((i * levels.length) / BARS);
    const to = Math.max(from + 1, Math.floor(((i + 1) * levels.length) / BARS));
    return Math.max(0, ...levels.slice(from, to));
  });
};

export default function MessageForm({ email, tape, onClose, onRecording }: Props) {
  const [status, setStatus] = useState<Status>('writing');
  const [fields, setFields] = useState({ name: '', email: '', comment: '' });
  const [typing, setTyping] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const captcha = useRef<ReCAPTCHA>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { state, problem, levels, position, voice, seconds, record, stop, play, erase } = useRecorder();

  const recording = state === 'recording';
  const busy = state === 'asking' || state === 'saving';
  const sending = status === 'checking' || status === 'sending';
  const firstName = fields.name.trim().split(/\s+/)[0];

  const set = (field: keyof typeof fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [field]: e.target.value }));
    // Typed words go onto the tape too, so the reels turn with the typing.
    clearTimeout(typingTimer.current);
    setTyping(true);
    typingTimer.current = setTimeout(() => setTyping(false), 500);
  };

  // Focus moves in when the form opens and back to the button that opened it on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      clearTimeout(typingTimer.current);
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    if (status === 'sent') dialog.current?.querySelector<HTMLElement>('[data-done]')?.focus();
  }, [status]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key !== 'Tab') return;
    const stops = Array.from(
      dialog.current.querySelectorAll<HTMLElement>('input, textarea, button:not(:disabled), a')
    ).filter((el) => el.offsetParent && !el.closest('[data-captcha]'));
    const last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === stops[0]) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      stops[0].focus();
    }
  };

  const pressRecord = () => {
    if (recording) return stop();
    onRecording?.(); // the music stops, so it isn't on the recording
    record();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    stop();
    // "checking" stays clickable, so closing the reCAPTCHA puzzle never traps anyone.
    setStatus('checking');
    try {
      const code = await captcha.current.executeAsync();
      if (!code) throw new Error('reCAPTCHA expired');
      setStatus('sending');
      await axios.post('/contact-mes/', {
        ...fields,
        code,
        website: 'portfolio',
        ...(voice && { voice: await toBase64(voice) }),
      });
      track('message_sent', { kind: voice ? 'voice' : 'typed' });
      setStatus('sent');
    } catch {
      captcha.current?.reset();
      setStatus('failed');
    }
  };

  const untouched = !fields.name && !fields.email && !fields.comment && !voice && !recording && !busy;
  const played = state === 'playing' ? position / seconds : 0;

  const hint = problem
    ? PROBLEMS[problem]
    : {
        empty: 'Press Record and talk. You have a minute.',
        asking: 'Your browser is asking to use your microphone. Choose Allow.',
        recording: 'Recording. Press Stop when you’re done.',
        saving: 'Saving your tape…',
        recorded: 'Got your voice. Play it back, or send it.',
        playing: 'Playing it back.',
      }[state];

  return (
    <div
      className={styles.scrim}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget && (untouched || status === 'sent')) onClose();
      }}
    >
      <div ref={dialog} className={styles.message} role='dialog' aria-modal='true' aria-labelledby='message-title' onKeyDown={onKeyDown}>
        <section className={styles.recorder} aria-label='Voice recorder' data-rolling={recording || state === 'playing' || sending || typing} data-recording={recording} data-sent={status === 'sent'}>
          <div className={styles.recorderTop}>
            <span><i />{recording ? 'REC' : 'Voice recorder'}</span>
            <time>{clock(state === 'playing' ? position : seconds)}<small> / {clock(recording || !voice ? MAX_SECONDS : seconds)}</small></time>
          </div>

          <div className={styles.recorderDoor}>
            <Cassette tape={{ ...tape, id: 'message' as TapeId, title: fields.name.trim().slice(0, 15) || 'Your name' }} />
          </div>

          <div className={styles.wave} aria-hidden='true'>
            {wave(levels, recording).map((level, i) => (
              <i key={i} data-played={i / BARS < played} style={{ height: `${Math.max(5, level * 100)}%` }} />
            ))}
          </div>

          {status !== 'sent' && (
            <>
              <div className={styles.keys}>
                <button type='button' data-first='' className={styles.recKey} data-down={recording} onClick={pressRecord} disabled={busy || sending}>
                  <svg viewBox='0 0 24 24'>{recording ? <path d='M6 6h12v12H6z' /> : <circle cx='12' cy='12' r='7' />}</svg>
                  {recording ? 'Stop' : voice ? 'Redo' : 'Record'}
                </button>
                <button type='button' data-down={state === 'playing'} onClick={state === 'playing' ? stop : play} disabled={!voice || sending}>
                  <svg viewBox='0 0 24 24'>{state === 'playing' ? <path d='M6 5h4v14H6zM14 5h4v14h-4z' /> : <path d='M6 4l14 8-14 8z' />}</svg>
                  {state === 'playing' ? 'Pause' : 'Play'}
                </button>
                <button type='button' onClick={erase} disabled={!voice || sending}>
                  <svg viewBox='0 0 24 24'><path d='M6.400 5 12 10.600 17.600 5 19 6.400 13.400 12 19 17.600 17.600 19 12 13.400 6.400 19 5 17.600 10.600 12 5 6.400z' /></svg>
                  Erase
                </button>
              </div>
              <p className={styles.hint} role='status' data-problem={Boolean(problem)}>{hint}</p>
            </>
          )}
        </section>

        {status === 'sent' ? (
          <div className={styles.messageBody} role='status'>
            <h2 id='message-title'>Got it{firstName && `, ${firstName}`}.</h2>
            <p className={styles.lead}>Your {voice ? 'voice message' : 'message'} is on its way. I&apos;ll write back to {fields.email}.</p>
            <div className={styles.actions}>
              <button type='button' data-done='' className={styles.button} onClick={onClose}>Back to the site</button>
            </div>
          </div>
        ) : (
          <form className={styles.messageBody} onSubmit={submit}>
            <h2 id='message-title'>Record a message</h2>
            <p>Say it out loud, or type it here.</p>
            <label htmlFor='comment'>{voice || recording ? 'Add a note (optional)' : 'Type your message'}</label>
            <textarea id='comment' name='comment' rows={3} maxLength={2000} required={!voice} disabled={sending} value={fields.comment} onChange={set('comment')} />
            <label htmlFor='name'>Your name</label>
            <input id='name' name='name' autoComplete='name' maxLength={80} required disabled={sending} value={fields.name} onChange={set('name')} />
            <label htmlFor='email'>Your email, so I can reply</label>
            <input id='email' name='email' type='email' autoComplete='email' maxLength={120} required disabled={sending} value={fields.email} onChange={set('email')} />

            {status === 'failed' && (
              <p className={styles.messageError} role='alert'>
                That didn&apos;t send. Your message is still here, so try again or email{' '}
                <a href={`mailto:${email}`}>{email}</a>.
              </p>
            )}

            <div className={styles.messageActions}>
              <button type='submit' className={styles.button} disabled={status === 'sending' || recording || busy}>
                {status === 'checking' ? 'Checking…' : status === 'sending' ? 'Sending…' : status === 'failed' ? 'Try again' : voice ? 'Send voice message' : 'Send message'}
              </button>
              <button type='button' className={styles.textButton} onClick={onClose}>Cancel</button>
            </div>

            <small>
              Protected by reCAPTCHA. Google&apos;s{' '}
              <a href='https://policies.google.com/privacy' target='_blank' rel='noreferrer'>Privacy Policy</a> and{' '}
              <a href='https://policies.google.com/terms' target='_blank' rel='noreferrer'>Terms</a> apply.
            </small>
            <div data-captcha=''>
              <ReCAPTCHA ref={captcha} size='invisible' sitekey='6Leq-NMeAAAAAPUbuwVMafRvLHmA0K-7mq8e1AN_' />
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
