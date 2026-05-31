import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_OCR_MODE } from '../services/ocr.js';

// Holds the user's chosen OCR mode ('simulated' | 'ocrspace' | ...), persisted.
const OcrContext = createContext(null);
const STORAGE_KEY = 'ocrMode';

export function OcrProvider({ children }) {
  const [mode, setModeState] = useState(DEFAULT_OCR_MODE);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setModeState(saved);
    });
  }, []);

  function setMode(id) {
    setModeState(id);
    AsyncStorage.setItem(STORAGE_KEY, id);
  }

  return <OcrContext.Provider value={{ mode, setMode }}>{children}</OcrContext.Provider>;
}

export function useOcr() {
  return useContext(OcrContext);
}
