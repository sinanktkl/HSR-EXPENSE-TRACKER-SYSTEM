import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext.js';
import { useTheme } from '../../theme/ThemeContext.js';
import { AppButton, AppInput } from '../../components/ui.js';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { theme } = useTheme();
  const c = theme.colors;
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (v) => setForm({ ...form, [k]: v });

  async function submit() {
    setError('');
    setBusy(true);
    try {
      await register({ ...form, email: form.email.trim() });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Ionicons name="person-add" size={30} color={c.primaryText} />
          </View>
          <Text style={{ fontSize: 24, fontWeight: '800', color: c.text }}>Create account</Text>
        </View>

        {error ? (
          <View style={{ backgroundColor: c.expense + '22', padding: 12, borderRadius: 12, marginBottom: 14 }}>
            <Text style={{ color: c.expense, fontSize: 13 }}>{error}</Text>
          </View>
        ) : null}

        <AppInput label="Full name" value={form.name} onChangeText={set('name')} placeholder="Jane Doe" />
        <AppInput label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
        <AppInput label="Password" value={form.password} onChangeText={set('password')} secureTextEntry placeholder="At least 6 characters" />

        <AppButton title="Register" onPress={submit} loading={busy} style={{ marginTop: 6 }} />

        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 22, alignItems: 'center' }}>
          <Text style={{ color: c.textMuted, fontSize: 14 }}>
            Already have an account? <Text style={{ color: c.primary, fontWeight: '700' }}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
