import 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext.js';
import { AuthProvider } from './src/context/AuthContext.js';
import { OcrProvider } from './src/context/OcrContext.js';
import RootNavigator from './src/navigation/RootNavigator.js';

function ThemedStatusBar() {
  const { theme } = useTheme();
  return <StatusBar style={theme.dark ? 'light' : 'dark'} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <OcrProvider>
            <ThemedStatusBar />
            <RootNavigator />
          </OcrProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
