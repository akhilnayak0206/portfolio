import { useEffect } from 'react';
import axios from 'axios';
import apiAppendData from 'utils/apiAppendData';

// Same visit notification the site has always sent, once per page.
export default function useVisitPing() {
  useEffect(() => {
    apiAppendData()
      .then((data: { browser: string; ipAndLocationData?: unknown }) =>
        axios.get('/api-called', {
          headers: {
            fullInfoFromApi: JSON.stringify(data),
            location: JSON.stringify(data.ipAndLocationData),
            browser: data.browser,
          },
        })
      )
      .catch(() => null);
  }, []);
}
