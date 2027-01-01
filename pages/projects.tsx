import type { GetStaticProps } from 'next';
import styles from '@/styles/pages/DeckPage.module.scss';
import Room from '@/components/deck/Room';
import Television, { type Show } from '@/components/deck/Television';
import projectJson from 'utils/projects.json';

export default function ProjectsPage({ shows }: { shows: Show[] }) {
  return (
    <Room
      tape='projects'
      path='/projects'
      title='Projects by Akhil Nayak | React, Node.js and MERN apps'
      description='Web and mobile projects built by Akhil Nayak with React, Next.js, React Native, Node.js, MongoDB and GraphQL, with code and screenshots.'
    >
      {() => (
        <>
          <h1><span className={styles.srOnly}>Projects by Akhil Nayak: </span>{shows.length} things I&apos;ve built</h1>
          <Television shows={shows} />
        </>
      )}
    </Room>
  );
}

export const getStaticProps: GetStaticProps<{ shows: Show[] }> = async () => ({
  props: {
    shows: projectJson.fullData.map((p) => ({
      title: p.title,
      description: p.description,
      codeUrl: p.codeUrl || null,
      websiteUrl: p.websiteUrl || null,
      shots: p.screenshots.map((s) => ({
        src: (s.formats as { large?: { url: string } })?.large?.url || s.url,
        full: s.url || (s.formats as { large?: { url: string } }).large.url,
      })),
    })),
  },
});
