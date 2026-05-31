import { useState, useLayoutEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, Alert, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';

import api from '../api/client.js';
import { useTheme } from '../theme/ThemeContext.js';
import { useOcr } from '../context/OcrContext.js';
import { runOcr } from '../services/ocr.js';
import { AppButton, AppInput } from '../components/ui.js';
import { categoriesFor, CATEGORY_MAP } from '../constants/categories.js';
import { formatDate } from '../utils/format.js';

const RECURRENCES = ['daily', 'weekly', 'monthly'];

export default function AddTransactionScreen({ navigation, route }) {
  const editing = route.params?.transaction || null;
  const { theme } = useTheme();
  const { mode: ocrMode } = useOcr();
  const c = theme.colors;

  const [type, setType] = useState(editing?.type || 'expense');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [category, setCategory] = useState(editing?.category || 'food');
  const [note, setNote] = useState(editing?.note || '');
  const [date, setDate] = useState(editing ? new Date(editing.date) : new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [recurring, setRecurring] = useState(editing?.recurring || false);
  const [recurrence, setRecurrence] = useState(editing?.recurrence === 'none' ? 'monthly' : editing?.recurrence || 'monthly');
  const [receipt, setReceipt] = useState(editing?.receipt || '');
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit Transaction' : 'Add Transaction' });
  }, [navigation, editing]);

  // Switching type resets to a sensible default category.
  function switchType(t) {
    setType(t);
    const list = categoriesFor(t);
    if (!list.find((x) => x.key === category)) setCategory(list[0].key);
  }

  // Run OCR on a captured/picked image using the mode chosen in Settings
  // ('simulated' or real 'ocrspace'). Offers to fill the detected amount.
  async function processImage(base64) {
    setReceipt(`data:image/jpeg;base64,${base64}`);
    setScanning(true);
    try {
      const { amount: detected, provider } = await runOcr(base64, ocrMode);
      const label = provider === 'simulated' ? 'Simulated OCR' : 'OCR';
      if (detected) {
        Alert.alert(`${label} result`, `Detected an amount of ₹${detected}. Use it?`, [
          { text: 'No', style: 'cancel' },
          { text: 'Use amount', onPress: () => setAmount(String(detected)) },
        ]);
      } else {
        Alert.alert(`${label} result`, 'No amount could be detected. Enter it manually.');
      }
    } catch (err) {
      Alert.alert('OCR failed', err.message + '\n\nYou can switch OCR mode in Settings.');
    } finally {
      setScanning(false);
    }
  }

  async function scanReceipt() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Camera access is required to scan receipts.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.4, base64: true });
    if (result.canceled) return;
    await processImage(result.assets[0].base64);
  }

  async function pickFromLibrary() {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.4, base64: true, mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (result.canceled) return;
    await processImage(result.assets[0].base64);
  }

  async function save() {
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      Alert.alert('Invalid amount', 'Please enter an amount greater than 0.');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        type, amount: value, category, note, date: date.toISOString(),
        recurring, recurrence: recurring ? recurrence : 'none', receipt,
      };
      if (editing) await api.put(`/transactions/${editing._id}`, payload);
      else await api.post('/transactions', payload);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    Alert.alert('Delete', 'Delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await api.delete(`/transactions/${editing._id}`);
          navigation.goBack();
        },
      },
    ]);
  }

  const cats = categoriesFor(type);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {/* Type toggle */}
      <View style={{ flexDirection: 'row', backgroundColor: c.surface2, borderRadius: 14, padding: 4, marginBottom: 18 }}>
        {['expense', 'income'].map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => switchType(t)}
            style={{
              flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center',
              backgroundColor: type === t ? (t === 'income' ? c.income : c.expense) : 'transparent',
            }}
          >
            <Text style={{ color: type === t ? '#fff' : c.textMuted, fontWeight: '700', textTransform: 'capitalize' }}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Amount */}
      <Text style={{ color: c.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 6 }}>Amount</Text>
      <AppInput
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0"
        style={{ fontSize: 28, fontWeight: '800', textAlign: 'center', paddingVertical: 16 }}
      />

      {/* Category grid */}
      <Text style={{ color: c.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 6 }}>Category</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {cats.map((cat) => {
          const active = category === cat.key;
          return (
            <TouchableOpacity
              key={cat.key}
              onPress={() => setCategory(cat.key)}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12,
                borderRadius: 999, borderWidth: 1.5,
                borderColor: active ? cat.color : c.border,
                backgroundColor: active ? cat.color + '22' : c.card,
              }}
            >
              <Ionicons name={cat.icon} size={16} color={cat.color} />
              <Text style={{ color: active ? c.text : c.textMuted, fontWeight: '600', fontSize: 13 }}>{cat.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <AppInput label="Note (optional)" value={note} onChangeText={setNote} placeholder="e.g. Lunch with friends" />

      {/* Date */}
      <Text style={{ color: c.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 6 }}>Date</Text>
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.surface2, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 14, marginBottom: 16 }}
      >
        <Ionicons name="calendar-outline" size={18} color={c.textMuted} />
        <Text style={{ color: c.text, fontSize: 15 }}>{formatDate(date)}</Text>
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={date}
          mode="date"
          maximumDate={new Date()}
          onChange={(e, selected) => {
            setShowPicker(Platform.OS === 'ios');
            if (selected) setDate(selected);
          }}
        />
      )}

      {/* Recurring */}
      <TouchableOpacity
        onPress={() => setRecurring((r) => !r)}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: c.card, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 14, marginBottom: recurring ? 10 : 16 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="repeat" size={18} color={c.textMuted} />
          <Text style={{ color: c.text, fontSize: 15, fontWeight: '600' }}>Recurring</Text>
        </View>
        <View style={{ width: 46, height: 28, borderRadius: 14, backgroundColor: recurring ? c.primary : c.surface2, padding: 3, justifyContent: 'center' }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', alignSelf: recurring ? 'flex-end' : 'flex-start' }} />
        </View>
      </TouchableOpacity>
      {recurring && (
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          {RECURRENCES.map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setRecurrence(r)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: recurrence === r ? c.primary : c.surface2 }}
            >
              <Text style={{ color: recurrence === r ? c.primaryText : c.textMuted, fontWeight: '700', fontSize: 13, textTransform: 'capitalize' }}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Receipt */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={{ color: c.textMuted, fontSize: 13, fontWeight: '600' }}>Receipt scan</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c.surface2, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 }}>
          <Ionicons name={ocrMode === 'simulated' ? 'flask-outline' : 'scan-outline'} size={12} color={c.textMuted} />
          <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '700' }}>
            {ocrMode === 'simulated' ? 'Simulated OCR' : 'Real OCR'}
          </Text>
        </View>
      </View>
      <Text style={{ color: c.textMuted, fontSize: 11, marginBottom: 8 }}>Change mode in Settings → Receipt OCR.</Text>
      {receipt ? (
        <View style={{ marginBottom: 12 }}>
          <Image source={{ uri: receipt }} style={{ width: '100%', height: 180, borderRadius: 12 }} resizeMode="cover" />
          <TouchableOpacity onPress={() => setReceipt('')} style={{ position: 'absolute', top: 8, right: 8, backgroundColor: '#000a', borderRadius: 16, padding: 4 }}>
            <Ionicons name="close" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 22 }}>
        <AppButton title={scanning ? 'Reading…' : 'Scan receipt'} variant="secondary" onPress={scanReceipt} loading={scanning} style={{ flex: 1 }} icon={<Ionicons name="camera-outline" size={18} color={c.text} />} />
        <AppButton title="Gallery" variant="secondary" onPress={pickFromLibrary} disabled={scanning} style={{ flex: 1 }} icon={<Ionicons name="images-outline" size={18} color={c.text} />} />
      </View>

      <AppButton title={editing ? 'Save changes' : 'Add transaction'} onPress={save} loading={busy} />
      {editing && (
        <AppButton title="Delete" variant="danger" onPress={remove} style={{ marginTop: 10 }} />
      )}
    </ScrollView>
  );
}
