import React, { useEffect, useContext, useState } from 'react';
import { useRouter } from 'next/router';
import styles from "@/styles/components/Loader.module.scss";
import Image from 'next/image';
import LoaderIcon from "../public/loader-icon.svg";
import { LoaderContext } from './Context';

function Loader(props) {
  const router = useRouter();

  const [loader, setLoader] = useContext(LoaderContext);

  return (
    <div className={`${styles.loader__mainDiv}`}>
      <div>
          <div>
                <Image src={LoaderIcon} alt="loader" width={50} height={50} />
          </div>
      </div>
    </div>
  );
}

export default Loader;
