import { useEffect, useState } from 'react';

// Dark unless the visitor picked light. _document applies the saved choice before first paint.
export default function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    if (document.documentElement.dataset.theme === 'light') setTheme('light');
  }, []);

  const switchTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    setTheme(next);
  };

  return { switchTheme, themeLabel: theme === 'dark' ? 'Light mode' : 'Dark mode' };
}
