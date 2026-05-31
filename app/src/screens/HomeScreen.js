import { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, LineChart, BarChart } from 'react-native-chart-kit';

import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../theme/ThemeContext.js';
import { Card, Loading, EmptyState } from '../components/ui.js';
import { CATEGORY_MAP } from '../constants/categories.js';
import { formatMoney, currentMonthKey, monthLabel, shiftMonth } from '../utils/format.js';

const screenW = Dimensions.get('window').width;

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const c = theme.colors;

  const [month, setMonth] = useState(currentMonthKey());
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [s, t] = await Promise.all([
      api.get('/stats/summary', { params: { month } }),
      api.get('/stats/trend', { params: { months: 6 } }),
    ]);
    setSummary(s.data);
    setTrend(t.data.trend);
  }, [month]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (!summary || !trend) return <Loading />;

  const cur = user?.currency || 'INR';
  const chartConfig = {
    backgroundGradientFrom: c.card,
    backgroundGradientTo: c.card,
    decimalPlaces: 0,
    color: (o = 1) => hexA(c.primary, o),
    labelColor: () => c.textMuted,
    propsForDots: { r: '4' },
  };

  const pieData = summary.categories.map((row, i) => {
    const meta = CATEGORY_MAP[row.category] || {};
    return {
      name: meta.label || row.category,
      amount: row.total,
      color: c.chart[i % c.chart.length],
      legendFontColor: c.textMuted,
      legendFontSize: 12,
    };
  });

  const lineData = {
    labels: trend.map((t) => t.label),
    datasets: [
      { data: trend.map((t) => t.income), color: (o = 1) => hexA(c.income, o), strokeWidth: 2 },
      { data: trend.map((t) => t.expense), color: (o = 1) => hexA(c.expense, o), strokeWidth: 2 },
    ],
    legend: ['Income', 'Expense'],
  };

  // Bar graph: top 5 spending categories this month.
  const top = summary.categories.slice(0, 5);
  const barData = {
    labels: top.map((row) => (CATEGORY_MAP[row.category]?.label || row.category).split(' ')[0]),
    datasets: [{ data: top.map((row) => row.total) }],
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 96 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.primary} />}
    >
      {/* Month switcher */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <TouchableOpacity onPress={() => setMonth(shiftMonth(month, -1))}>
          <Ionicons name="chevron-back" size={24} color={c.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 16, fontWeight: '700', color: c.text }}>{monthLabel(month)}</Text>
        <TouchableOpacity
          onPress={() => setMonth(shiftMonth(month, 1))}
          disabled={month >= currentMonthKey()}
        >
          <Ionicons name="chevron-forward" size={24} color={month >= currentMonthKey() ? c.border : c.text} />
        </TouchableOpacity>
      </View>

      {/* Balance card */}
      <Card style={{ marginBottom: 14, backgroundColor: c.primary, borderColor: c.primary }}>
        <Text style={{ color: hexA(c.primaryText, 0.8), fontSize: 13, fontWeight: '600' }}>Balance this month</Text>
        <Text style={{ color: c.primaryText, fontSize: 32, fontWeight: '800', marginTop: 4 }}>
          {formatMoney(summary.balance, cur)}
        </Text>
        <View style={{ flexDirection: 'row', marginTop: 16, gap: 10 }}>
          <MiniStat label="Income" value={formatMoney(summary.income, cur)} icon="arrow-down" fg={c.primaryText} />
          <MiniStat label="Expense" value={formatMoney(summary.expense, cur)} icon="arrow-up" fg={c.primaryText} />
        </View>
      </Card>

      {/* Expense breakdown */}
      <Card style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: c.text, marginBottom: 8 }}>Spending by category</Text>
        {pieData.length === 0 ? (
          <EmptyState title="No expenses yet" subtitle="Add a transaction to see the breakdown." />
        ) : (
          <PieChart
            data={pieData}
            width={screenW - 64}
            height={210}
            chartConfig={chartConfig}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="8"
            absolute={false}
          />
        )}
      </Card>

      {/* Top categories bar graph */}
      {top.length > 0 && (
        <Card style={{ marginBottom: 14 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: c.text, marginBottom: 8 }}>Top spending categories</Text>
          <BarChart
            data={barData}
            width={screenW - 64}
            height={220}
            chartConfig={{ ...chartConfig, color: (o = 1) => hexA(c.accent, o) }}
            fromZero
            showValuesOnTopOfBars
            withInnerLines={false}
            yAxisLabel=""
            yAxisSuffix=""
            style={{ borderRadius: 12 }}
          />
        </Card>
      )}

      {/* Trend */}
      <Card>
        <Text style={{ fontSize: 15, fontWeight: '700', color: c.text, marginBottom: 8 }}>Last 6 months</Text>
        <LineChart
          data={lineData}
          width={screenW - 64}
          height={220}
          chartConfig={chartConfig}
          bezier
          fromZero
          style={{ borderRadius: 12 }}
        />
      </Card>

      {/* FAB */}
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
    </ScrollView>
  );
}

function MiniStat({ label, value, icon, fg }) {
  return (
    <View style={{ flex: 1, backgroundColor: hexA(fg, 0.15), borderRadius: 12, padding: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Ionicons name={icon} size={14} color={fg} />
        <Text style={{ color: hexA(fg, 0.85), fontSize: 12, fontWeight: '600' }}>{label}</Text>
      </View>
      <Text style={{ color: fg, fontSize: 16, fontWeight: '800', marginTop: 4 }}>{value}</Text>
    </View>
  );
}

// Apply alpha to a #RRGGBB hex.
function hexA(hex, o = 1) {
  if (o >= 1) return hex;
  const a = Math.round(o * 255).toString(16).padStart(2, '0');
  return hex + a;
}
