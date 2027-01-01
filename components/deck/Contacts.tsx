import { useEffect, useRef, useState } from 'react';
import styles from '@/styles/pages/DeckPage.module.scss';
import { track } from '@/components/Analytics';
import type { Links } from './Panels';

const PROFILES = {
  linkedIn: { name: 'LinkedIn', icon: 'M41 4H9a5 5 0 0 0-5 5v32a5 5 0 0 0 5 5h32a5 5 0 0 0 5-5V9a5 5 0 0 0-5-5ZM17 20v19h-6V20Zm-6-5.531C11 13.07 12.2 12 14 12s2.93 1.07 3 2.469C17 15.87 15.879 17 14 17c-1.8 0-3-1.129-3-2.531ZM39 39h-6V29c0-2-1-4-3.5-4.04h-.078C27 24.96 26 27.02 26 29v10h-6V20h6v2.559S27.93 20 31.809 20C35.78 20 39 22.73 39 28.262Zm0 0' },
  github: { name: 'GitHub', icon: 'M17.79 46.836A1.992 1.992 0 0 0 19 45v-5.398c0-.2.016-.403.04-.614A.491.491 0 0 1 19 39h-3.602c-1.5 0-2.796-.602-3.398-1.8-.7-1.302-1-3.5-2.8-4.7-.302-.2-.098-.5.5-.5.6.102 1.902.898 2.698 2 .903 1.102 1.801 2 3.403 2 2.484 0 3.82-.125 4.62-.555C21.356 34.055 22.649 33 24 33v-.023c-5.668-.184-9.29-2.067-10.977-4.977-3.664.043-6.855.406-8.675.707a20.29 20.29 0 0 1-.153-.988c1.797-.293 4.844-.645 8.348-.711a8.109 8.109 0 0 1-.293-.852c-3.512-.176-6.54-.039-8.188.098-.019-.332-.046-.664-.05-1a65.824 65.824 0 0 1 8.02-.11 9.946 9.946 0 0 1-.13-1.542c0-1.7.598-3.5 1.7-5-.5-1.7-1.2-5.301.199-6.602 2.699 0 4.601 1.3 5.5 2.102C21 13.398 22.898 13 25 13s4 .398 5.602 1.102C31.5 13.3 33.398 12 36.102 12c1.5 1.398.699 5 .199 6.602 1.097 1.5 1.699 3.199 1.597 5 0 .484-.043.949-.109 1.406a66.72 66.72 0 0 1 8.203.101c0 .34-.031.668-.05 1-1.669-.136-4.774-.28-8.356-.09-.09.336-.2.665-.328.981 3.547.047 6.668.39 8.55.691-.042.332-.093.66-.152.985-1.914-.305-5.172-.664-8.879-.68C35.113 30.871 31.56 32.75 26 32.97V33c2.602 0 5 3.898 5 6.602V45c0 .824.496 1.531 1.21 1.836C41.372 43.805 48 35.164 48 25 48 12.316 37.684 2 25 2S2 12.316 2 25c0 10.164 6.629 18.805 15.79 21.836Zm0 0' },
  stackOverflow: { name: 'Stack Overflow', icon: 'm40.926 1.89-3.067.528 3.328 18.207 2.844-.371ZM29.969 6.353l-2.867 1.726L37.3 23.035l2.52-1.555Zm-9.172 8.68-1.684 2.671L34.5 27l1.402-2.422Zm-4.422 9.37-.746 3 17.73 4.493.282-2.692ZM9 29v18.984L38.902 48v-.016C38.934 47.984 39 29 39 29h-3v16H12V29Zm6.152 3.355-.25 2.985L33 37l.203-2.5ZM14.902 39 15 42l18-.07V39Zm0 0' },
  twitter: { name: 'Twitter', icon: 'M50.063 10.438a20.57 20.57 0 0 1-5.91 1.62 10.309 10.309 0 0 0 4.523-5.687 20.648 20.648 0 0 1-6.531 2.492 10.258 10.258 0 0 0-7.504-3.246c-5.68 0-10.286 4.602-10.286 10.281 0 .805.094 1.59.27 2.344-8.547-.43-16.121-4.523-21.195-10.746a10.243 10.243 0 0 0-1.39 5.172c0 3.566 1.812 6.715 4.573 8.562a10.274 10.274 0 0 1-4.66-1.289v.13c0 4.984 3.547 9.136 8.246 10.085a10.29 10.29 0 0 1-4.644.172c1.312 4.082 5.11 7.063 9.605 7.145A20.613 20.613 0 0 1 2.39 41.87c-.831 0-1.648-.047-2.449-.144a29.053 29.053 0 0 0 15.762 4.62c18.914 0 29.258-15.667 29.258-29.253 0-.446-.012-.895-.027-1.332a20.904 20.904 0 0 0 5.129-5.325Zm0 0' },
  instagram: { name: 'Instagram', icon: 'M16 3C8.828 3 3 8.828 3 16v18c0 7.172 5.828 13 13 13h18c7.172 0 13-5.828 13-13V16c0-7.172-5.828-13-13-13Zm21 8c1.102 0 2 .898 2 2 0 1.102-.898 2-2 2-1.102 0-2-.898-2-2 0-1.102.898-2 2-2Zm-12 3c6.07 0 11 4.93 11 11s-4.93 11-11 11-11-4.93-11-11 4.93-11 11-11Zm0 2c-4.96 0-9 4.04-9 9s4.04 9 9 9 9-4.04 9-9-4.04-9-9-9Zm0 0' },
};

type Profile = keyof typeof PROFILES;

// The email to copy, and a button for each profile. Usernames stay out of sight.
export default function Contacts({ links, show }: { links: Links; show: Profile[] }) {
  const [copied, setCopied] = useState<'' | 'Copied' | 'Press Ctrl+C'>('');
  const address = useRef<HTMLAnchorElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    track('email_copy');
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied('Copied');
    } catch {
      // No clipboard on http pages, so select the address ready to copy by hand.
      getSelection().selectAllChildren(address.current);
      setCopied('Press Ctrl+C');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(''), 2500);
  };

  return (
    <div className={styles.contacts}>
      <div className={styles.emailCard}>
        <p>Email me<a ref={address} href={`mailto:${links.email}`}>{links.email}</a></p>
        <button type='button' onClick={copy} aria-live='polite'>{copied || 'Copy'}</button>
      </div>
      <ul>
        {show.map((id) => (
          <li key={id}>
            <a href={links[id]} target='_blank' rel='noreferrer'>
              <svg viewBox='0 0 50 50' aria-hidden='true'><path d={PROFILES[id].icon} /></svg>
              {PROFILES[id].name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
