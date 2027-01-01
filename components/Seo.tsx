import Head from 'next/head';

// Filled in by next.config.js from Vercel's production domain.
export const SITE_URL = process.env.SITE_URL;

type Props = {
  title?: string;
  description?: string;
  keywords?: string;
  path: string;
  noindex?: boolean;
  jsonLd?: object;
};

export default function Seo({
  title = 'Akhil Nayak | AI Full-Stack Engineer',
  description = 'Akhil Nayak is an AI full-stack engineer in Mumbai, India, building with React, Node.js, MongoDB, SQL and Python.',
  keywords = 'Akhil Nayak, akhilnayak0206, AI full-stack engineer, MERN stack developer, React developer, Node.js developer, Python developer, SQL, Mumbai',
  path,
  noindex,
  jsonLd,
}: Props) {
  const url = `${SITE_URL}${path}`;
  const image = `${SITE_URL}/og-image.png`;
  return (
    <Head>
      <title>{title}</title>
      <meta name='viewport' content='width=device-width, initial-scale=1' />
      <meta name='description' content={description} />
      <meta name='keywords' content={keywords} />
      <meta name='author' content='Akhil Nayak' />
      <meta name='robots' content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'} />
      {!noindex && <link rel='canonical' href={url} />}
      <meta name='google-site-verification' content={process.env.NEXT_PUBLIC_GOOGLE_SEO} />
      <meta property='og:type' content='website' />
      <meta property='og:site_name' content='Akhil Nayak' />
      <meta property='og:locale' content='en_IN' />
      <meta property='og:url' content={url} />
      <meta property='og:title' content={title} />
      <meta property='og:description' content={description} />
      <meta property='og:image' content={image} />
      <meta property='og:image:width' content='1200' />
      <meta property='og:image:height' content='630' />
      <meta property='og:image:alt' content='Akhil Nayak, AI full-stack engineer, beside a vintage boombox' />
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:creator' content='@n_akhil_000' />
      <meta name='twitter:title' content={title} />
      <meta name='twitter:description' content={description} />
      <meta name='twitter:image' content={image} />
      {jsonLd && (
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
    </Head>
  );
}
