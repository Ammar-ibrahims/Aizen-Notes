import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();
export const useTheme = () => useContext(ThemeContext);

const THEMES = ['noir', 'ivory'];

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('aizen-theme');
      return THEMES.includes(saved) ? saved : 'noir';
    } catch { return 'noir'; }
  });

  useEffect(() => {
    try { localStorage.setItem('aizen-theme', theme); } catch {}
    document.body.className = `theme-${theme}`;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'noir' ? '#0b0a09' : '#f6f2eb');
  }, [theme]);

  const toggleTheme = (next) => setTheme(next || (theme === 'noir' ? 'ivory' : 'noir'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
};
