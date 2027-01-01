import React, { useEffect, useContext, useState } from 'react';
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import styles from '@/styles/layouts/Layout.module.scss';
import { LoaderContext, ChatMeContext } from './Context';
import Loader from './Loader';
import Analytics from './Analytics';
import Seo, { SITE_URL } from './Seo';

const MessagePopup = dynamic(() => import('./deck/MessagePopup'), { ssr: false });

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
        noindex={router.pathname === '/404'}
      />
      <Header headerFooterData={headerFooterData} />
        {loader && <Loader />}
        {openPopup && <MessagePopup email={headerFooterData.myEmail} onClose={() => setOpenPopup(false)} />}
        {children}
      <Footer headerFooterData={headerFooterData} />
    </div>
  );
}

export default Layout;
