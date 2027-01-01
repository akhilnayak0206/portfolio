import type { GetServerSideProps } from 'next';
import { SITE_URL } from '@/components/Seo';

const PATHS = ['/', '/projects', '/skills', '/contact-me'];

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'application/xml');
  res.write(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PATHS.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>`
  );
  res.end();
  return { props: {} };
};

export default function Sitemap() {
  return null;
}
