import React, { useEffect, useContext, useState } from 'react';
import Router, { useRouter } from 'next/router';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import styles from '@/styles/layouts/Layout.module.scss';
import { LoaderContext, ChatMeContext, ChatMeProvider } from './Context';
import Loader from './Loader';
import ChatMePopup from './ChatMePopup';
import Analytics from './Analytics';
import Seo, { SITE_URL } from './Seo';

const PAGE_NAMES = { '/projects': 'Projects', '/skills': 'Skills', '/contact-me': 'Contact' };

const breadcrumbs = (path) =>
  PAGE_NAMES[path] && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Akhil Nayak', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: PAGE_NAMES[path], item: `${SITE_URL}${path}` },
    ],
  };

function Layout({ title, keywords, description, children, headerFooterData }) {
  const router = useRouter();

  const [loader, setLoader] = useContext(LoaderContext);
  const [openPopup, setOpenPopup] = useContext(ChatMeContext);

  // loading controller
  useEffect(() => {
    const handleStart = (url) => setLoader(true);
    const handleComplete = (url) => setLoader(false);

    router.events.on('routeChangeStart', handleStart)
    router.events.on('routeChangeComplete', handleComplete)
    router.events.on('routeChangeError', handleComplete)

    return () => {
        router.events.off('routeChangeStart', handleStart)
        router.events.off('routeChangeComplete', handleComplete)
        router.events.off('routeChangeError', handleComplete)
    }
  })

  return (
    <div>
      <Analytics />
      <Seo
        title={title}
        description={description}
        keywords={keywords}
        path={router.pathname}
        jsonLd={breadcrumbs(router.pathname)}
        noindex={router.pathname === '/classic' || router.pathname === '/404'}
      />
      <Header headerFooterData={headerFooterData} />
        {/* <div id="#roundedCursor" className={`${styles.cursor} ${styles.rounded}`}></div>
        <div id="#pointedCursor" className={`${styles.cursor} ${styles.pointed}`}></div> */}
        {loader && <Loader />}
        {openPopup && <ChatMePopup />}
        {children}
      <Footer headerFooterData={headerFooterData} />
    </div>
  );
}

export default Layout;


// mouse logic
// const moveCursor = (e)=> {
//   const mouseY = e.clientY;
//   const mouseX = e.clientX;
  
//   const cursorRounded = document.getElementById('#roundedCursor');
//   const cursorPointed = document.getElementById('#pointedCursor');

//   cursorRounded.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
//   cursorPointed.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
  
// }

// useEffect(() => {
//   window.addEventListener('mousemove', moveCursor);

//   return () => {
//     window.removeEventListener('mousemove', moveCursor)
//   }
// // eslint-disable-next-line react-hooks/exhaustive-deps
// }, []);
