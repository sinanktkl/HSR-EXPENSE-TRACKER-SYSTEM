import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTheme, DEFAULT_THEME } from './themes.js';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'theme';

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(DEFAULT_THEME);

  // Load saved theme on startup.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setThemeId(saved);
    });
  }, []);

  function setTheme(id) {
    setThemeId(id);
    AsyncStorage.setItem(STORAGE_KEY, id);
  }

  const theme = getTheme(themeId);
  return (
    <ThemeContext.Provider value={{ theme, themeId, setTheme }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
