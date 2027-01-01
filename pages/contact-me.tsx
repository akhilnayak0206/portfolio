import { useEffect, useState } from 'react';
import Image from 'next/image';
import styles from '@/styles/pages/DeckPage.module.scss';
import rooms from '@/styles/pages/Rooms.module.scss';
import Room from '@/components/deck/Room';
import { links } from '../defaultData.json';
import map from '../public/mumbai.png';

const PROFILES = [
  { name: 'LinkedIn', url: links.linkedIn },
  { name: 'GitHub', url: links.github },
  { name: 'Stack Overflow', url: links.stackOverflow },
  { name: 'Twitter', url: links.twitter },
  { name: 'Instagram', url: links.instagram },
];

const mumbaiTime = () =>
  new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });

export default function ContactPage() {
  const [time, setTime] = useState('');

  useEffect(() => {
    setTime(mumbaiTime());
    const timer = setInterval(() => setTime(mumbaiTime()), 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Room
      tape='hire'
      path='/contact-me'
      title='Contact Akhil Nayak | AI Full-Stack Engineer'
      description='Get in touch with Akhil Nayak, an AI full-stack engineer in Mumbai, by message, email, LinkedIn or GitHub.'
      footer={false}
    >
      {(record) => (
        <div className={rooms.desk}>
          <figure className={rooms.postcard}>
            <div>
              <Image src={map} alt='Map of Mumbai, India' fill priority sizes='(max-width: 1099px) 92vw, 46vw' />
              <p>Greetings from <b>Mumbai</b></p>
            </div>
            <figcaption>From your friendly neighbourhood full-stack developer</figcaption>
          </figure>

          <section className={rooms.paper}>
            <h1><span className={styles.srOnly}>Contact Akhil Nayak: </span>Let&apos;s make something amazing together</h1>
            <p className={styles.lead}>
              Tell me about the role, the product or the problem, and I&apos;ll write back.
              {time && ` It's ${time} here in Mumbai.`}
            </p>
            <button className={styles.record} onClick={record}><i /> Record a message</button>
            <ul className={styles.contacts}>
              <li><a href={`mailto:${links.email}`}>Email<span>{links.email}</span></a></li>
              {PROFILES.map((p) => <li key={p.name}><a href={p.url} target='_blank' rel='noreferrer'>{p.name}</a></li>)}
            </ul>
          </section>
        </div>
      )}
    </Room>
  );
}
