import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../theme/ThemeContext.js';
import { useOcr } from '../context/OcrContext.js';
import { OCR_MODES } from '../services/ocr.js';
import { THEMES } from '../theme/themes.js';
import { Card, AppButton } from '../components/ui.js';
import { CURRENCIES, currencySymbol } from '../utils/format.js';

function Section({ title, children }) {
  const { theme } = useTheme();
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={{ color: theme.colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8, marginLeft: 4 }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const { user, logout, updateProfile } = useAuth();
  const { theme, themeId, setTheme } = useTheme();
  const { mode: ocrMode, setMode: setOcrMode } = useOcr();
  const c = theme.colors;
  const [exporting, setExporting] = useState(false);

  function chooseTheme(id) {
    setTheme(id);
    updateProfile({ theme: id }).catch(() => {});
  }

  function chooseCurrency(code) {
    updateProfile({ currency: code }).catch(() => {});
  }

  async function exportCSV() {
    setExporting(true);
    try {
      const res = await api.get('/transactions');
      const rows = [['Date', 'Type', 'Category', 'Amount', 'Note', 'Recurring']];
      res.data.forEach((t) => {
        rows.push([
          new Date(t.date).toISOString().slice(0, 10),
          t.type, t.category, t.amount,
          (t.note || '').replace(/"/g, '""'),
          t.recurring ? 'yes' : 'no',
        ]);
      });
      const csv = rows.map((r) => r.map((x) => `"${x}"`).join(',')).join('\n');
      const uri = FileSystem.documentDirectory + 'transactions.csv';
      await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'text/csv', dialogTitle: 'Export transactions' });
      } else {
        Alert.alert('Saved', `CSV written to:\n${uri}`);
      }
    } catch (err) {
      Alert.alert('Export failed', err.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ padding: 16 }}>
      {/* Profile */}
      <Card style={{ marginBottom: 18, flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: c.primaryText, fontSize: 22, fontWeight: '800' }}>
            {(user?.name || '?').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={{ marginLeft: 14 }}>
          <Text style={{ color: c.text, fontSize: 17, fontWeight: '700' }}>{user?.name}</Text>
          <Text style={{ color: c.textMuted, fontSize: 13 }}>{user?.email}</Text>
        </View>
      </Card>

      {/* Theme */}
      <Section title="Theme">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {THEMES.map((t) => {
            const active = themeId === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => chooseTheme(t.id)}
                style={{
                  width: '47%', borderRadius: 14, padding: 12, borderWidth: 2,
                  borderColor: active ? t.colors.primary : c.border, backgroundColor: c.card,
                }}
              >
                <View style={{ flexDirection: 'row', gap: 4, marginBottom: 8 }}>
                  {[t.colors.primary, t.colors.accent, t.colors.bg].map((col) => (
                    <View key={col} style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: col, borderWidth: 1, borderColor: c.border }} />
                  ))}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: c.text, fontWeight: '700' }}>{t.name}</Text>
                  {active && <Ionicons name="checkmark-circle" size={18} color={t.colors.primary} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </Section>

      {/* Currency */}
      <Section title="Currency">
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CURRENCIES.map((code) => {
              const active = (user?.currency || 'INR') === code;
              return (
                <TouchableOpacity
                  key={code}
                  onPress={() => chooseCurrency(code)}
                  style={{
                    paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999,
                    backgroundColor: active ? c.primary : c.surface2,
                  }}
                >
                  <Text style={{ color: active ? c.primaryText : c.textMuted, fontWeight: '700', fontSize: 13 }}>
                    {currencySymbol(code)} {code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>
      </Section>

      {/* Receipt OCR mode */}
      <Section title="Receipt OCR">
        <Card>
          {OCR_MODES.map((m, i) => {
            const active = ocrMode === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => setOcrMode(m.id)}
                style={{
                  flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
                  borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.border,
                }}
              >
                <Ionicons
                  name={m.network ? 'scan-outline' : 'flask-outline'}
                  size={20}
                  color={active ? c.primary : c.textMuted}
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>{m.label}</Text>
                  <Text style={{ color: c.textMuted, fontSize: 12 }}>{m.hint}</Text>
                </View>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={active ? c.primary : c.textMuted}
                />
              </TouchableOpacity>
            );
          })}
        </Card>
        <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 6, marginLeft: 4 }}>
          Real OCR uses the free OCR.space API. Upgrade to Google Vision / Azure / Textract later
          in src/services/ocr.js.
        </Text>
      </Section>

      {/* Data */}
      <Section title="Data">
        <AppButton
          title={exporting ? 'Exporting…' : 'Export transactions (CSV)'}
          variant="secondary"
          loading={exporting}
          onPress={exportCSV}
          icon={<Ionicons name="download-outline" size={18} color={c.text} />}
        />
      </Section>

      <AppButton
        title="Log out"
        variant="danger"
        onPress={logout}
        style={{ marginTop: 6 }}
        icon={<Ionicons name="log-out-outline" size={18} color="#fff" />}
      />

      <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center', marginTop: 20 }}>
        Expense Tracker · v1.0.0
      </Text>
    </ScrollView>
  );
}
