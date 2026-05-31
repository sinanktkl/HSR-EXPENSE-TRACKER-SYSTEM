import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext.js';
import { useTheme } from '../../theme/ThemeContext.js';
import { AppButton, AppInput } from '../../components/ui.js';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { theme } = useTheme();
  const c = theme.colors;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError('');
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your connection / API URL.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
        <View style={{ alignItems: 'center', marginBottom: 28 }}>
          <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Ionicons name="wallet" size={32} color={c.primaryText} />
          </View>
          <Text style={{ fontSize: 26, fontWeight: '800', color: c.text }}>Expense Tracker</Text>
          <Text style={{ fontSize: 14, color: c.textMuted, marginTop: 4 }}>Welcome back 👋</Text>
        </View>

        {error ? (
          <View style={{ backgroundColor: c.expense + '22', padding: 12, borderRadius: 12, marginBottom: 14 }}>
            <Text style={{ color: c.expense, fontSize: 13 }}>{error}</Text>
          </View>
        ) : null}

        <AppInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
        <AppInput label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />

        <AppButton title="Sign In" onPress={submit} loading={busy} style={{ marginTop: 6 }} />

        <View style={{ backgroundColor: c.surface2, padding: 12, borderRadius: 12, marginTop: 18 }}>
          <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 4 }}>Demo account</Text>
          <TouchableOpacity onPress={() => { setEmail('demo@expense.com'); setPassword('demo123'); }}>
            <Text style={{ color: c.primary, fontSize: 13 }}>demo@expense.com / demo123  (tap to fill)</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: 22, alignItems: 'center' }}>
          <Text style={{ color: c.textMuted, fontSize: 14 }}>
            New here? <Text style={{ color: c.primary, fontWeight: '700' }}>Create an account</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
