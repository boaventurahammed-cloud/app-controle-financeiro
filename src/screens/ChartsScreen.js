import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BarChart, LineChart, PieChart, ProgressChart } from 'react-native-chart-kit';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { useFinance, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - Spacing.base * 2 - 8;
const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const chartConfig = {
  backgroundColor: Colors.surface,
  backgroundGradientFrom: Colors.surface,
  backgroundGradientTo: Colors.surfaceLight,
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(155, 163, 199, ${opacity})`,
  style: { borderRadius: Radius.lg },
  propsForDots: { r: '4', strokeWidth: '2', stroke: Colors.primary },
};

const ALL_CATS = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export default function ChartsScreen({ navigation }) {
  const { getYearlyData, getCategoryTotals, getMonthlyBalance, transactions } = useFinance();
  const [activeTab, setActiveTab] = useState('anual');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  const now = new Date();
  const yearlyData = getYearlyData();
  const incomeData = yearlyData.map((m) => m.income || 0);
  const expenseData = yearlyData.map((m) => m.expense || 0);
  const balanceData = yearlyData.map((m) => Math.max(m.balance, 0));

  const monthBalance = getMonthlyBalance(now.getFullYear(), selectedMonth);
  const incomeCats = getCategoryTotals('income', now.getFullYear(), selectedMonth);
  const expenseCats = getCategoryTotals('expense', now.getFullYear(), selectedMonth);

  const buildPie = (catTotals, catList) => {
    const pieColors = [Colors.primary, Colors.secondary, Colors.warning, Colors.income, Colors.accent, '#AB47BC', '#26C6DA'];
    const entries = Object.entries(catTotals).filter(([, v]) => v > 0);
    if (entries.length === 0) return [];
    return entries.map(([key, value], i) => {
      const cat = catList.find((c) => c.id === key);
      return {
        name: cat?.label || key,
        population: value,
        color: cat?.color || pieColors[i % pieColors.length],
        legendFontColor: Colors.textSecondary,
        legendFontSize: 11,
      };
    });
  };

  const incomePie = buildPie(incomeCats, INCOME_CATEGORIES);
  const expensePie = buildPie(expenseCats, EXPENSE_CATEGORIES);

  const totalYearIncome = incomeData.reduce((a, b) => a + b, 0);
  const totalYearExpense = expenseData.reduce((a, b) => a + b, 0);

  const progressData = {
    labels: ['Meta\nPoupança'],
    data: [totalYearIncome > 0 ? Math.min(((totalYearIncome - totalYearExpense) / totalYearIncome), 1) : 0],
  };

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Análise Financeira</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.tabs}>
        {[
          { key: 'anual', label: 'Anual', icon: 'calendar' },
          { key: 'mensal', label: 'Mensal', icon: 'bar-chart' },
          { key: 'categorias', label: 'Categorias', icon: 'pie-chart' },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, activeTab === t.key && styles.tabActive]}
            onPress={() => setActiveTab(t.key)}
          >
            <Ionicons name={t.icon} size={16} color={activeTab === t.key ? Colors.primary : Colors.textMuted} />
            <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {activeTab === 'anual' && (
          <>
            <View style={styles.statCards}>
              <LinearGradient colors={Colors.gradient.income} style={styles.statCard}>
                <Text style={styles.statLabel}>Total Entradas</Text>
                <Text style={styles.statValue}>{formatCurrency(totalYearIncome)}</Text>
                <Text style={styles.statSub}>{now.getFullYear()}</Text>
              </LinearGradient>
              <LinearGradient colors={Colors.gradient.expense} style={styles.statCard}>
                <Text style={styles.statLabel}>Total Saídas</Text>
                <Text style={styles.statValue}>{formatCurrency(totalYearExpense)}</Text>
                <Text style={styles.statSub}>{now.getFullYear()}</Text>
              </LinearGradient>
            </View>

            <View style={styles.chartSection}>
              <Text style={styles.chartTitle}>Entradas vs Saídas por Mês</Text>
              <View style={styles.chartCard}>
                <LineChart
                  data={{
                    labels: MONTH_LABELS,
                    datasets: [
                      { data: incomeData, color: (o) => `rgba(76,175,80,${o})`, strokeWidth: 2 },
                      { data: expenseData, color: (o) => `rgba(244,67,54,${o})`, strokeWidth: 2 },
                    ],
                    legend: ['Entradas', 'Saídas'],
                  }}
                  width={CHART_WIDTH}
                  height={220}
                  chartConfig={chartConfig}
                  bezier
                  style={styles.chart}
                  withInnerLines={false}
                />
              </View>
            </View>

            <View style={styles.chartSection}>
              <Text style={styles.chartTitle}>Saldo Mensal (Sobras)</Text>
              <View style={styles.chartCard}>
                <BarChart
                  data={{
                    labels: MONTH_LABELS,
                    datasets: [{ data: balanceData }],
                  }}
                  width={CHART_WIDTH}
                  height={200}
                  chartConfig={{ ...chartConfig, color: (o) => `rgba(108,99,255,${o})` }}
                  style={styles.chart}
                  fromZero
                  withInnerLines={false}
                />
              </View>
            </View>

            <View style={styles.chartSection}>
              <Text style={styles.chartTitle}>Índice de Poupança Anual</Text>
              <View style={styles.chartCard}>
                <ProgressChart
                  data={progressData}
                  width={CHART_WIDTH}
                  height={160}
                  strokeWidth={14}
                  radius={36}
                  chartConfig={{ ...chartConfig, color: (o) => `rgba(0,212,170,${o})` }}
                  hideLegend={false}
                  style={styles.chart}
                />
              </View>
            </View>
          </>
        )}

        {activeTab === 'mensal' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthPicker}>
              {MONTH_LABELS.map((m, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.monthBtn, selectedMonth === i && styles.monthBtnActive]}
                  onPress={() => setSelectedMonth(i)}
                >
                  <Text style={[styles.monthBtnText, selectedMonth === i && styles.monthBtnTextActive]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.statCards}>
              <LinearGradient colors={Colors.gradient.income} style={styles.statCard}>
                <Text style={styles.statLabel}>Entradas</Text>
                <Text style={styles.statValue}>{formatCurrency(monthBalance.income)}</Text>
              </LinearGradient>
              <LinearGradient colors={Colors.gradient.expense} style={styles.statCard}>
                <Text style={styles.statLabel}>Saídas</Text>
                <Text style={styles.statValue}>{formatCurrency(monthBalance.expense)}</Text>
              </LinearGradient>
            </View>

            <View style={[styles.balanceBlock, { borderColor: monthBalance.balance >= 0 ? Colors.income : Colors.expense }]}>
              <Text style={styles.balanceBlockLabel}>Saldo do Mês</Text>
              <Text style={[styles.balanceBlockValue, { color: monthBalance.balance >= 0 ? Colors.income : Colors.expense }]}>
                {formatCurrency(monthBalance.balance)}
              </Text>
            </View>
          </>
        )}

        {activeTab === 'categorias' && (
          <>
            {incomePie.length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Entradas por Categoria</Text>
                <View style={styles.chartCard}>
                  <PieChart
                    data={incomePie}
                    width={CHART_WIDTH}
                    height={180}
                    chartConfig={chartConfig}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft="10"
                    absolute={false}
                  />
                </View>
              </View>
            )}

            {expensePie.length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Saídas por Categoria</Text>
                <View style={styles.chartCard}>
                  <PieChart
                    data={expensePie}
                    width={CHART_WIDTH}
                    height={180}
                    chartConfig={chartConfig}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft="10"
                    absolute={false}
                  />
                </View>
              </View>
            )}

            {incomePie.length === 0 && expensePie.length === 0 && (
              <View style={styles.empty}>
                <Ionicons name="pie-chart-outline" size={60} color={Colors.textMuted} />
                <Text style={styles.emptyText}>Nenhum dado para este período</Text>
                <Text style={styles.emptySubText}>Adicione transações para ver os gráficos</Text>
              </View>
            )}
          </>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: 50,
    paddingBottom: Spacing.md,
  },
  backBtn: { padding: Spacing.xs },
  headerTitle: { fontSize: Fonts.sizes.lg, fontWeight: Fonts.weights.bold, color: Colors.text },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '22' },
  tabText: { color: Colors.textMuted, fontSize: Fonts.sizes.sm },
  tabTextActive: { color: Colors.primary, fontWeight: Fonts.weights.bold },
  scroll: { paddingHorizontal: Spacing.base },
  statCards: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  statCard: { flex: 1, borderRadius: Radius.lg, padding: Spacing.md, gap: 4 },
  statLabel: { color: 'rgba(255,255,255,0.8)', fontSize: Fonts.sizes.xs },
  statValue: { color: '#fff', fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  statSub: { color: 'rgba(255,255,255,0.6)', fontSize: Fonts.sizes.xs },
  chartSection: { marginBottom: Spacing.lg },
  chartTitle: { color: Colors.text, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold, marginBottom: Spacing.sm },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
    padding: Spacing.sm,
    alignItems: 'center',
  },
  chart: { borderRadius: Radius.md },
  monthPicker: { marginBottom: Spacing.base },
  monthBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
  },
  monthBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  monthBtnText: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  monthBtnTextActive: { color: '#fff', fontWeight: Fonts.weights.bold },
  balanceBlock: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 2,
    padding: Spacing.xl,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  balanceBlockLabel: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm, marginBottom: Spacing.sm },
  balanceBlockValue: { fontSize: Fonts.sizes.xxxl, fontWeight: Fonts.weights.extrabold },
  empty: { alignItems: 'center', paddingVertical: 60, gap: Spacing.sm },
  emptyText: { color: Colors.textSecondary, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.semibold },
  emptySubText: { color: Colors.textMuted, fontSize: Fonts.sizes.sm },
});
