import React, { createContext, useContext, useEffect } from 'react';

// The Maison design uses one light theme everywhere.
const ThemeContext = createContext();
export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  useEffect(() => {
    document.body.className = 'theme-maison';
    try { localStorage.removeItem('aizen-theme'); } catch {}
  }, []);
  return <ThemeContext.Provider value={{ theme: 'maison', toggleTheme: () => {} }}>{children}</ThemeContext.Provider>;
};
