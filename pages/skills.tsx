import styles from '@/styles/pages/DeckPage.module.scss';
import rooms from '@/styles/pages/Rooms.module.scss';
import Room from '@/components/deck/Room';
import TapeShelf, { type Skill } from '@/components/deck/TapeShelf';
import skills from 'utils/skills.json';

const SHELVES = Array.from(new Set(skills.map((s) => s.shelf)));

export default function SkillsPage() {
  return (
    <Room
      tape='stack'
      path='/skills'
      title="Akhil Nayak's Skills | React, Node.js, Python, SQL and AI"
      description='The tools Akhil Nayak works with: JavaScript, React, Next.js, Node.js, Express, Python, PostgreSQL, MySQL, MongoDB, LangGraph, RAG, AWS, Docker and more.'
    >
      {() => (
        <>
          <h1><span className={styles.srOnly}>Skills of Akhil Nayak: </span>{skills.length} tools on the shelf</h1>
          <p className={rooms.intro}>Pull out a tape to read what it does.</p>
          <div className={rooms.shelves}>
            {SHELVES.map((name, i) => (
              <TapeShelf key={name} name={name} offset={i * 2} skills={skills.filter((s) => s.shelf === name) as Skill[]} />
            ))}
          </div>
        </>
      )}
    </Room>
  );
}
