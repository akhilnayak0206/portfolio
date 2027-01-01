import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import ReCAPTCHA from 'react-google-recaptcha';
import styles from '@/styles/pages/DeckPage.module.scss';
import { track } from '@/components/Analytics';
import Cassette from './Cassette';
import { TAPES, type Tape } from './tapes';

const BLANK_TAPE = { ...TAPES.find((t) => t.id === 'hire'), id: 'message' } as unknown as Tape;

type Status = 'writing' | 'checking' | 'sending' | 'sent' | 'failed';

export default function MessageForm({ email, onClose }: { email: string; onClose: () => void }) {
  const [status, setStatus] = useState<Status>('writing');
  const [fields, setFields] = useState({ name: '', email: '', comment: '' });
  const dialog = useRef<HTMLDivElement>(null);
  const captcha = useRef<ReCAPTCHA>(null);

  const firstName = fields.name.trim().split(/\s+/)[0];
  const set = (field: keyof typeof fields) => (e: { target: { value: string } }) =>
    setFields((f) => ({ ...f, [field]: e.target.value }));

  // Focus moves in when the form opens and back to the button that opened it on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector('input')?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    if (status === 'sent') dialog.current?.querySelector('button')?.focus();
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

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // "checking" stays clickable, so closing the reCAPTCHA puzzle never traps anyone.
    setStatus('checking');
    try {
      const code = await captcha.current.executeAsync();
      if (!code) throw new Error('reCAPTCHA expired');
      setStatus('sending');
      await axios.post('/contact-mes/', { ...fields, code, website: 'portfolio' });
      track('message_sent');
      setStatus('sent');
    } catch {
      captcha.current?.reset();
      setStatus('failed');
    }
  };

  const untouched = !fields.name && !fields.email && !fields.comment;

  return (
    <div
      className={styles.scrim}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget && (untouched || status === 'sent')) onClose();
      }}
    >
      <div ref={dialog} className={styles.message} role='dialog' aria-modal='true' aria-labelledby='message-title' onKeyDown={onKeyDown}>
        <div className={styles.messageTape} data-recording={status === 'checking' || status === 'sending'}>
          <Cassette tape={{ ...BLANK_TAPE, title: fields.name.trim().slice(0, 15) || 'Your name' }} />
        </div>

        {status === 'sent' ? (
          <div className={styles.messageBody} role='status'>
            <h2 id='message-title'>Got it{firstName && `, ${firstName}`}.</h2>
            <p className={styles.lead}>Your message is on tape. I&apos;ll write back to {fields.email}.</p>
            <div className={styles.actions}>
              <button type='button' className={styles.button} onClick={onClose}>Back to the music</button>
            </div>
          </div>
        ) : (
          <form className={styles.messageBody} onSubmit={submit}>
            <h2 id='message-title'>Record a message</h2>
            <label htmlFor='name'>Your name</label>
            <input id='name' name='name' autoComplete='name' maxLength={80} required value={fields.name} onChange={set('name')} />
            <label htmlFor='email'>Email</label>
            <input id='email' name='email' type='email' autoComplete='email' maxLength={120} required value={fields.email} onChange={set('email')} />
            <label htmlFor='comment'>Your message</label>
            <textarea id='comment' name='comment' rows={4} maxLength={2000} required value={fields.comment} onChange={set('comment')} />

            {status === 'failed' && (
              <p className={styles.messageError} role='alert'>
                That didn&apos;t send. Your message is still here, so try again or email{' '}
                <a href={`mailto:${email}`}>{email}</a>.
              </p>
            )}

            <div className={styles.messageActions}>
              <button type='submit' className={styles.record} disabled={status === 'sending'}>
                <i />
                {status === 'checking' ? 'Checking…' : status === 'sending' ? 'Sending…' : status === 'failed' ? 'Try again' : 'Send message'}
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
