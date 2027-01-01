import type { AppProps } from 'next/app';
import localFont from 'next/font/local';
import axios from 'axios';
import '../styles/global.scss';
import { API_URL } from '../config/index';

// Latin letters only. The full family is Japanese and weighs about 6 MB.
const bodyFont = localFont({
  src: [
    { path: '../styles/fonts/zen-kaku-gothic-antique-300.woff2', weight: '300' },
    { path: '../styles/fonts/zen-kaku-gothic-antique-400.woff2', weight: '400' },
    { path: '../styles/fonts/zen-kaku-gothic-antique-500.woff2', weight: '500' },
    { path: '../styles/fonts/zen-kaku-gothic-antique-700.woff2', weight: '700' },
    { path: '../styles/fonts/zen-kaku-gothic-antique-900.woff2', weight: '900' },
  ],
  display: 'swap',
});

axios.defaults.baseURL = API_URL;

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <style jsx global>{`
        :root {
          --body-font: ${bodyFont.style.fontFamily};
        }
      `}</style>
      <Component {...pageProps} />
    </>
  );
}
