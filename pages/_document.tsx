import { Head, Html, Main, NextScript } from 'next/document';

// Dark is the default. Applies a saved light choice before first paint, so it never flashes.
const themeScript = `try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}`;

export default function Document() {
  return (
    <Html lang='en'>
      <Head>
        <meta name='theme-color' content='#1f0b12' />
        <link rel='icon' href='/favicon.ico' />
        <link rel='apple-touch-icon' href='/apple-touch-icon.png' />
        <link rel='manifest' href='/site.webmanifest' />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
