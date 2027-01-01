import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// Tapes change without a page load, so Google Analytics has to be told about them.
export const track = (event: string, details: Record<string, string | number> = {}) =>
  window.gtag?.('event', event, details);

export default function Analytics() {
  if (!GA_ID) return null;
  return (
    <>
      <Script strategy='lazyOnload' src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
      <Script id='google-analytics' strategy='afterInteractive'>
        {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}', {
            page_path: window.location.pathname,
            });
        `}
      </Script>
    </>
  );
}
