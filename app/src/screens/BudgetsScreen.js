import { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../theme/ThemeContext.js';
import { Card, AppButton, AppInput, Loading, EmptyState } from '../components/ui.js';
import { CATEGORY_MAP, categoriesFor } from '../constants/categories.js';
import { formatMoney, currentMonthKey } from '../utils/format.js';

export default function BudgetsScreen() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const c = theme.colors;
  const cur = user?.currency || 'INR';
  const month = currentMonthKey();

  const [budgets, setBudgets] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [modal, setModal] = useState(false);
  const [category, setCategory] = useState('food');
  const [limit, setLimit] = useState('');

  const load = useCallback(async () => {
    const res = await api.get('/budgets', { params: { month } });
    setBudgets(res.data.budgets);
  }, [month]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function saveBudget() {
    const value = parseFloat(limit);
    if (!value || value <= 0) {
      Alert.alert('Invalid limit', 'Enter a limit greater than 0.');
      return;
    }
    await api.post('/budgets', { category, limit: value });
    setModal(false);
    setLimit('');
    load();
  }

  function removeBudget(b) {
    Alert.alert('Delete budget', `Remove the ${CATEGORY_MAP[b.category]?.label} budget?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await api.delete(`/budgets/${b._id}`); load(); } },
    ]);
  }

  if (!budgets) return <Loading />;
  const expenseCats = categoriesFor('expense');

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 96 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.primary} />}
      >
        <Text style={{ color: c.textMuted, fontSize: 13, marginBottom: 14 }}>
          Monthly limits per category. Bars turn red when you go over.
        </Text>

        {budgets.length === 0 ? (
          <EmptyState title="No budgets yet" subtitle="Tap + to set a monthly limit for a category." />
        ) : (
          budgets.map((b) => {
            const meta = CATEGORY_MAP[b.category] || {};
            const pct = Math.min(b.percent, 100);
            const over = b.spent > b.limit;
            const near = !over && b.percent >= 80;
            const barColor = over ? c.expense : near ? c.warning : (meta.color || c.primary);
            return (
              <Card key={b._id} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: (meta.color || c.primary) + '22', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={meta.icon || 'pricetag-outline'} size={18} color={meta.color || c.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={{ color: c.text, fontWeight: '700', fontSize: 15 }}>{meta.label || b.category}</Text>
                    <Text style={{ color: c.textMuted, fontSize: 12 }}>
                      {formatMoney(b.spent, cur)} of {formatMoney(b.limit, cur)}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => removeBudget(b)} style={{ padding: 4 }}>
                    <Ionicons name="trash-outline" size={18} color={c.textMuted} />
                  </TouchableOpacity>
                </View>

                <View style={{ height: 10, borderRadius: 6, backgroundColor: c.surface2, overflow: 'hidden' }}>
                  <View style={{ width: `${pct}%`, height: '100%', backgroundColor: barColor, borderRadius: 6 }} />
                </View>
                <Text style={{ color: over ? c.expense : c.textMuted, fontSize: 12, marginTop: 6, fontWeight: '600' }}>
                  {over ? `Over by ${formatMoney(b.spent - b.limit, cur)}` : `${formatMoney(b.remaining, cur)} left · ${b.percent}%`}
                </Text>
              </Card>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity
        onPress={() => { setCategory('food'); setLimit(''); setModal(true); }}
        activeOpacity={0.9}
        style={{
          position: 'absolute', right: 20, bottom: 20, width: 60, height: 60, borderRadius: 30,
          backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center',
          shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
        }}
      >
        <Ionicons name="add" size={32} color={c.primaryText} />
      </TouchableOpacity>

      {/* Add budget modal */}
      <Modal visible={modal} transparent animationType="slide" onRequestClose={() => setModal(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008' }}>
          <View style={{ backgroundColor: c.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>Set a budget</Text>
              <TouchableOpacity onPress={() => setModal(false)}><Ionicons name="close" size={24} color={c.textMuted} /></TouchableOpacity>
            </View>

            <Text style={{ color: c.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 8 }}>Category</Text>
            <ScrollView style={{ maxHeight: 180, marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {expenseCats.map((cat) => {
                  const active = category === cat.key;
                  return (
                    <TouchableOpacity
                      key={cat.key}
                      onPress={() => setCategory(cat.key)}
                      style={{
                        flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12,
                        borderRadius: 999, borderWidth: 1.5, borderColor: active ? cat.color : c.border,
                        backgroundColor: active ? cat.color + '22' : c.surface2,
                      }}
                    >
                      <Ionicons name={cat.icon} size={16} color={cat.color} />
                      <Text style={{ color: active ? c.text : c.textMuted, fontWeight: '600', fontSize: 13 }}>{cat.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <AppInput label="Monthly limit" value={limit} onChangeText={setLimit} keyboardType="decimal-pad" placeholder="5000" />
            <AppButton title="Save budget" onPress={saveBudget} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
