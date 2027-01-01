import { useState, useEffect } from "react";
import { ChatMeProvider, LoaderProvider } from "@/components/Context";
import localFont from "next/font/local";
import "../styles/global.scss";
import axios from "axios";
import { API_URL } from "../config/index";
import apiAppendData from "../utils/apiAppendData";

// Latin letters only. The full family is Japanese and weighs about 6 MB.
const bodyFont = localFont({
  src: [
    { path: "../styles/fonts/zen-kaku-gothic-antique-300.woff2", weight: "300" },
    { path: "../styles/fonts/zen-kaku-gothic-antique-400.woff2", weight: "400" },
    { path: "../styles/fonts/zen-kaku-gothic-antique-500.woff2", weight: "500" },
    { path: "../styles/fonts/zen-kaku-gothic-antique-700.woff2", weight: "700" },
    { path: "../styles/fonts/zen-kaku-gothic-antique-900.woff2", weight: "900" },
  ],
  display: "swap",
});

axios.defaults.baseURL = API_URL;
axios.defaults.origin = "portfolio";

function MyApp({ Component, pageProps }) {
  // not needed
  // useEffect(() => {
  //   let headers = {
  //   };
  //   let getData = async () => {
  //     // let data = await apiAppendData();
  //     // headers['fullInfoFromApi'] = JSON.stringify(data);
  //     // headers['location'] = data.ipAndLocationData;
  //     // await axios.get("/", { headers });
  //   };
  //   getData();
  // }, []);

  return (
    <LoaderProvider>
      <style jsx global>{`
        :root {
          --body-font: ${bodyFont.style.fontFamily};
        }
      `}</style>
      <ChatMeProvider>
        <Component {...pageProps} />
      </ChatMeProvider>
    </LoaderProvider>
  );
}

export default MyApp;
