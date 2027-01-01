// The site's public address: an explicit override, else Vercel's production domain.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://portfolio-akhilnayak0206s-projects.vercel.app');

module.exports = {
  env: { SITE_URL },
  reactStrictMode: true,
  images: {
    remotePatterns: ['upload.wikimedia.org', 'res.cloudinary.com', 'github.com', 'raw.githubusercontent.com'].map(
      (hostname) => ({ protocol: 'https', hostname })
    ),
  },
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
    http: true
  },
}
