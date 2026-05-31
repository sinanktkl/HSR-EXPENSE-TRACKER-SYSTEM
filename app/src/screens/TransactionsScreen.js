import { useCallback, useState } from 'react';
import { View, Text, SectionList, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../theme/ThemeContext.js';
import { Loading, EmptyState } from '../components/ui.js';
import { CATEGORY_MAP } from '../constants/categories.js';
import { formatMoney, currentMonthKey, monthLabel, shiftMonth, dayHeading } from '../utils/format.js';

const FILTERS = ['all', 'expense', 'income'];

export default function TransactionsScreen({ navigation }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const c = theme.colors;
  const cur = user?.currency || 'INR';

  const [month, setMonth] = useState(currentMonthKey());
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState(null);

  const load = useCallback(async () => {
    const params = { month };
    if (filter !== 'all') params.type = filter;
    const res = await api.get('/transactions', { params });
    setItems(res.data);
  }, [month, filter]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function confirmDelete(tx) {
    Alert.alert('Delete transaction', 'Are you sure you want to delete this?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await api.delete(`/transactions/${tx._id}`);
          load();
        },
      },
    ]);
  }

  if (!items) return <Loading />;

  // Group by day for the SectionList.
  const groups = {};
  for (const tx of items) {
    const key = dayHeading(tx.date);
    (groups[key] = groups[key] || []).push(tx);
  }
  const sections = Object.entries(groups).map(([title, data]) => ({ title, data }));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Controls */}
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <TouchableOpacity onPress={() => setMonth(shiftMonth(month, -1))}>
            <Ionicons name="chevron-back" size={22} color={c.text} />
          </TouchableOpacity>
          <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }}>{monthLabel(month)}</Text>
          <TouchableOpacity onPress={() => setMonth(shiftMonth(month, 1))} disabled={month >= currentMonthKey()}>
            <Ionicons name="chevron-forward" size={22} color={month >= currentMonthKey() ? c.border : c.text} />
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={{
                paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999,
                backgroundColor: filter === f ? c.primary : c.surface2,
              }}
            >
              <Text style={{ color: filter === f ? c.primaryText : c.textMuted, fontWeight: '700', fontSize: 13, textTransform: 'capitalize' }}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 96 }}
        ListEmptyComponent={<EmptyState title="No transactions" subtitle="Tap + to add your first one this month." />}
        renderSectionHeader={({ section }) => (
          <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700', marginTop: 14, marginBottom: 6 }}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => {
          const meta = CATEGORY_MAP[item.category] || {};
          const isIncome = item.type === 'income';
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate('AddTransaction', { transaction: item })}
              onLongPress={() => confirmDelete(item)}
              style={{
                flexDirection: 'row', alignItems: 'center', backgroundColor: c.card,
                borderRadius: 14, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: c.border,
              }}
            >
              <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: (meta.color || c.primary) + '22', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={meta.icon || 'pricetag-outline'} size={20} color={meta.color || c.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: c.text, fontSize: 15, fontWeight: '600' }}>{meta.label || item.category}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  {item.note ? <Text style={{ color: c.textMuted, fontSize: 12 }} numberOfLines={1}>{item.note}</Text> : null}
                  {item.recurring ? <Ionicons name="repeat" size={12} color={c.textMuted} /> : null}
                  {item.receipt ? <Ionicons name="image-outline" size={12} color={c.textMuted} /> : null}
                </View>
              </View>
              <Text style={{ color: isIncome ? c.income : c.expense, fontSize: 15, fontWeight: '800' }}>
                {isIncome ? '+' : '-'}{formatMoney(item.amount, cur).replace('-', '')}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity
        onPress={() => navigation.navigate('AddTransaction')}
        activeOpacity={0.9}
        style={{
          position: 'absolute', right: 20, bottom: 20, width: 60, height: 60, borderRadius: 30,
          backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center',
          shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
        }}
      >
        <Ionicons name="add" size={32} color={c.primaryText} />
      </TouchableOpacity>
    </View>
  );
}
