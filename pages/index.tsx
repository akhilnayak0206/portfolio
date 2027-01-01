import { useEffect } from 'react';
import type { GetServerSideProps } from 'next';
import { Dela_Gothic_One, Covered_By_Your_Grace } from 'next/font/google';
import axios from 'axios';
import Analytics from '@/components/Analytics';
import Seo, { SITE_URL } from '@/components/Seo';
import TapeDeck from '@/components/deck/TapeDeck';
import { CHANNELS } from '@/components/deck/tapes';
import type { Links, Project, YearGroup } from '@/components/deck/Panels';
import apiAppendData from 'utils/apiAppendData';
import { getExperience } from 'utils/experience';
import achievementJson from 'utils/achievement.json';
import projectJson from 'utils/projects.json';
import defaultData from '../defaultData.json';

const display = Dela_Gothic_One({ weight: '400', subsets: ['latin'], variable: '--display' });
const marker = Covered_By_Your_Grace({ weight: '400', subsets: ['latin'], variable: '--marker' });

type Props = { experience: number; years: YearGroup[]; projects: Project[]; links: Links };

// Tells search engines who this is, what he knows and what he has built.
const buildSchema = ({ years, projects, links }: Props, description: string) => {
  // The most recent "Joined ..." entry on the career tape.
  const employer = years.flatMap((y) => y.wins).find((w) => /^Joined /.test(w.title))?.title.match(/^Joined (.+?)(?: as |$)/)?.[1];
  const person = { '@id': `${SITE_URL}/#person` };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        ...person,
        name: 'Akhil Nayak',
        alternateName: 'akhilnayak0206',
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/bitmoji-meditate.jpeg`,
        jobTitle: 'AI Full-Stack Engineer',
        hasOccupation: {
          '@type': 'Occupation',
          name: 'AI Full-Stack Engineer',
          occupationLocation: { '@type': 'City', name: 'Mumbai' },
          skills: CHANNELS.flatMap((c) => c.skills).join(', '),
        },
        description,
        address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressRegion: 'Maharashtra', addressCountry: 'IN' },
        knowsAbout: Array.from(new Set(['Artificial intelligence', 'Full-stack development', 'MERN stack', ...CHANNELS.flatMap((c) => c.skills)])),
        award: years.flatMap((y) => y.wins.filter((w) => /award/i.test(w.title)).map((w) => `${w.title} (${y.year})`)),
        ...(employer && { worksFor: { '@type': 'Organization', name: employer } }),
        sameAs: [links.linkedIn, links.github, links.stackOverflow, links.twitter, links.instagram],
      },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'Akhil Nayak', inLanguage: 'en', publisher: person },
      { '@type': 'ProfilePage', '@id': `${SITE_URL}/#page`, url: `${SITE_URL}/`, name: 'Akhil Nayak, AI full-stack engineer', isPartOf: { '@id': `${SITE_URL}/#website` }, mainEntity: person },
      {
        '@type': 'ItemList',
        name: 'Projects by Akhil Nayak',
        itemListElement: projects.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'CreativeWork', name: p.title, description: p.description, image: p.image, url: p.websiteUrl || p.codeUrl, creator: person },
        })),
      },
    ],
  };
};

export default function HomePage(props: Props) {
  const description = `Akhil Nayak is an AI full-stack engineer in Mumbai with ${props.experience}+ years of experience building with React, Node.js, MongoDB, SQL and Python. See ${props.projects.length} projects.`;

  // Same visit notification the site has always sent.
  useEffect(() => {
    apiAppendData()
      .then((data: { browser: string; ipAndLocationData?: unknown }) =>
        axios.get('/api-called', {
          headers: {
            fullInfoFromApi: JSON.stringify(data),
            location: JSON.stringify(data.ipAndLocationData),
            browser: data.browser,
          },
        })
      )
      .catch(() => null);
  }, []);

  return (
    <div className={`${display.variable} ${marker.variable}`}>
      <Analytics />
      <Seo
        title='Akhil Nayak | AI Full-Stack Engineer: MERN, Python, SQL'
        description={description}
        path='/'
        jsonLd={buildSchema(props, description)}
      />
      <TapeDeck {...props} />
    </div>
  );
}

// Worked out per request, so the years go up by themselves.
export const getServerSideProps: GetServerSideProps<Props> = async ({ res }) => {
  // Served from Vercel's edge and refreshed hourly, so pages load fast and the years stay right.
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

  const isWin = (title: string) => /award|promoted|^joined/i.test(title);
  const years = achievementJson.data
    .map(({ year, achievements }) => {
      // Newest first inside each year, matching the order of the years.
      const list = [...achievements].sort((a, b) => b.position - a.position).map(({ title, subtitle }) => {
        const link = subtitle.match(/^(.*)\[(.+)\]\((.+)\)$/);
        return link
          ? { title, subtitle: link[1], source: { name: link[2], url: link[3] } }
          : { title, subtitle };
      });
      return {
        year,
        wins: list.filter((a) => isWin(a.title)),
        certificates: list.filter((a) => !isWin(a.title)),
      };
    })
    .filter((y) => y.wins.length || y.certificates.length)
    .sort((a, b) => b.year - a.year);

  const projects = projectJson.fullData.map((p) => ({
    title: p.title,
    description: p.description,
    codeUrl: p.codeUrl || null,
    websiteUrl: p.websiteUrl || null,
    image: (p.heroImage.formats as { small?: { url: string } })?.small?.url || p.heroImage.url,
  }));

  const h = defaultData.headerFooterData;
  return {
    props: {
      experience: getExperience().years,
      years,
      projects,
      links: {
        email: h.myEmail,
        linkedIn: h.linkedInUrl,
        github: h.githubUrl,
        stackOverflow: h.stackoverflowUrl,
        twitter: h.twitterUrl,
        instagram: h.instagramUrl,
      },
    },
  };
};
