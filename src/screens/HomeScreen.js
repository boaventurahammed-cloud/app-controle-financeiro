import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import { formatMonthYear, formatShortMonth } from '../utils/dateUtils';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - Spacing.base * 2 - Spacing.sm;

const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export default function HomeScreen({ navigation }) {
  const { user, trialDaysLeft, isSubscribed } = useAuth();
  const { getTotalBalance, getMonthlyBalance, getYearlyData, getCategoryTotals, transactions } = useFinance();
  const [refreshing, setRefreshing] = useState(false);
  const [activeChart, setActiveChart] = useState('bar');

  const now = new Date();
  const monthBalance = getMonthlyBalance(now.getFullYear(), now.getMonth());
  const totalBalance = getTotalBalance();
  const yearlyData = getYearlyData();

  const incomeData = yearlyData.map((m) => m.income);
  const expenseData = yearlyData.map((m) => m.expense);

  const categoryTotals = getCategoryTotals('expense', now.getFullYear(), now.getMonth());
  const categoryEntries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const pieColors = [Colors.primary, Colors.secondary, Colors.expense, Colors.warning, Colors.income];
  const pieData = categoryEntries.map(([key, value], i) => ({
    name: key,
    population: value,
    color: pieColors[i % pieColors.length],
    legendFontColor: Colors.textSecondary,
    legendFontSize: 11,
  }));

  const chartConfig = {
    backgroundColor: Colors.surface,
    backgroundGradientFrom: Colors.surface,
    backgroundGradientTo: Colors.surfaceLight,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(155, 163, 199, ${opacity})`,
    style: { borderRadius: Radius.lg },
    propsForDots: { r: '4', strokeWidth: '2', stroke: Colors.primary },
    barPercentage: 0.6,
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const recentTransactions = transactions.slice(0, 5);

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        <LinearGradient colors={['#1D1E33', '#0A0E21']} style={styles.headerSection}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Olá, {user?.name?.split(' ')[0] || 'Usuário'} 👋</Text>
              <Text style={styles.dateText}>{formatMonthYear(now)}</Text>
            </View>
            <View style={styles.headerActions}>
              {!isSubscribed && trialDaysLeft > 0 && (
                <TouchableOpacity
                  style={styles.trialBadge}
                  onPress={() => navigation.navigate('Subscription')}
                >
                  <Ionicons name="time" size={12} color={Colors.gold} />
                  <Text style={styles.trialText}>{trialDaysLeft}d grátis</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.notifBtn}
                onPress={() => navigation.navigate('Profile')}
              >
                <Ionicons name="person-circle" size={32} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <LinearGradient colors={Colors.gradient.primary} style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Saldo Total</Text>
            <Text style={[styles.balanceValue, { color: totalBalance.balance >= 0 ? Colors.income : Colors.expense }]}>
              {formatCurrency(totalBalance.balance)}
            </Text>
            <View style={styles.balanceRow}>
              <View style={styles.balanceItem}>
                <View style={styles.balanceItemIcon}>
                  <Ionicons name="arrow-up-circle" size={18} color={Colors.income} />
                </View>
                <View>
                  <Text style={styles.balanceItemLabel}>Entradas</Text>
                  <Text style={[styles.balanceItemValue, { color: Colors.income }]}>
                    {formatCurrency(totalBalance.income)}
                  </Text>
                </View>
              </View>
              <View style={styles.balanceDivider} />
              <View style={styles.balanceItem}>
                <View style={styles.balanceItemIcon}>
                  <Ionicons name="arrow-down-circle" size={18} color={Colors.expense} />
                </View>
                <View>
                  <Text style={styles.balanceItemLabel}>Saídas</Text>
                  <Text style={[styles.balanceItemValue, { color: Colors.expense }]}>
                    {formatCurrency(totalBalance.expense)}
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.statsRow}>
            {[
              {
                label: 'Entradas do Mês',
                value: monthBalance.income,
                icon: 'trending-up',
                gradient: Colors.gradient.income,
              },
              {
                label: 'Saídas do Mês',
                value: monthBalance.expense,
                icon: 'trending-down',
                gradient: Colors.gradient.expense,
              },
            ].map((s, i) => (
              <LinearGradient key={i} colors={s.gradient} style={styles.statCard}>
                <Ionicons name={s.icon} size={24} color="#fff" />
                <Text style={styles.statValue}>{formatCurrency(s.value)}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </LinearGradient>
            ))}
          </View>

          <View style={styles.quickActions}>
            {[
              { label: 'Nova\nEntrada', icon: 'add-circle', color: Colors.income, type: 'income' },
              { label: 'Nova\nSaída', icon: 'remove-circle', color: Colors.expense, type: 'expense' },
              { label: 'Ver\nGráficos', icon: 'bar-chart', color: Colors.primary, screen: 'Charts' },
              { label: 'Histórico', icon: 'list', color: Colors.secondary, screen: 'Transactions' },
            ].map((a, i) => (
              <TouchableOpacity
                key={i}
                style={styles.quickAction}
                onPress={() => {
                  if (a.screen) {
                    navigation.navigate(a.screen);
                  } else {
                    navigation.navigate('AddTransaction', { type: a.type });
                  }
                }}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: a.color + '22' }]}>
                  <Ionicons name={a.icon} size={26} color={a.color} />
                </View>
                <Text style={styles.quickActionText}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fluxo Anual</Text>
            <View style={styles.chartTabs}>
              {['bar', 'line'].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.chartTab, activeChart === t && styles.chartTabActive]}
                  onPress={() => setActiveChart(t)}
                >
                  <Ionicons
                    name={t === 'bar' ? 'bar-chart' : 'trending-up'}
                    size={16}
                    color={activeChart === t ? Colors.primary : Colors.textMuted}
                  />
                  <Text style={[styles.chartTabText, activeChart === t && styles.chartTabTextActive]}>
                    {t === 'bar' ? 'Barras' : 'Linha'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.chartCard}>
              {activeChart === 'bar' ? (
                <BarChart
                  data={{
                    labels: MONTH_LABELS,
                    datasets: [{ data: incomeData.map((v) => v || 0) }],
                  }}
                  width={CHART_WIDTH}
                  height={200}
                  chartConfig={{ ...chartConfig, color: (o) => `rgba(76, 175, 80, ${o})` }}
                  style={styles.chart}
                  showValuesOnTopOfBars={false}
                  withInnerLines={false}
                  fromZero
                />
              ) : (
                <LineChart
                  data={{
                    labels: MONTH_LABELS,
                    datasets: [
                      { data: incomeData.map((v) => v || 0), color: (o) => `rgba(76,175,80,${o})`, strokeWidth: 2 },
                      { data: expenseData.map((v) => v || 0), color: (o) => `rgba(244,67,54,${o})`, strokeWidth: 2 },
                    ],
                    legend: ['Entradas', 'Saídas'],
                  }}
                  width={CHART_WIDTH}
                  height={200}
                  chartConfig={chartConfig}
                  style={styles.chart}
                  withDots={true}
                  withInnerLines={false}
                  bezier
                />
              )}
            </View>
          </View>

          {pieData.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Gastos por Categoria</Text>
              <View style={styles.chartCard}>
                <PieChart
                  data={pieData}
                  width={CHART_WIDTH}
                  height={180}
                  chartConfig={chartConfig}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute={false}
                />
              </View>
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Últimas Transações</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
                <Text style={styles.seeAll}>Ver todas</Text>
              </TouchableOpacity>
            </View>

            {recentTransactions.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyText}>Nenhuma transação ainda</Text>
                <Text style={styles.emptySubText}>Adicione sua primeira entrada ou saída</Text>
              </View>
            ) : (
              recentTransactions.map((t) => (
                <View key={t.id} style={styles.transactionItem}>
                  <LinearGradient
                    colors={t.type === 'income' ? Colors.gradient.income : Colors.gradient.expense}
                    style={styles.transactionIcon}
                  >
                    <Ionicons
                      name={t.type === 'income' ? 'arrow-up' : 'arrow-down'}
                      size={16}
                      color="#fff"
                    />
                  </LinearGradient>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionDesc} numberOfLines={1}>{t.description}</Text>
                    <Text style={styles.transactionDate}>{t.date?.split('T')[0]}</Text>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      { color: t.type === 'income' ? Colors.income : Colors.expense },
                    ]}
                  >
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSection: { paddingHorizontal: Spacing.base, paddingTop: 50, paddingBottom: Spacing.xl },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.base,
  },
  greeting: { fontSize: Fonts.sizes.xl, fontWeight: Fonts.weights.bold, color: Colors.text },
  dateText: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  trialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,215,0,0.2)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  trialText: { color: Colors.gold, fontSize: 11, fontWeight: '700' },
  notifBtn: {},
  balanceCard: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: Fonts.sizes.sm },
  balanceValue: { fontSize: Fonts.sizes.xxxl, fontWeight: Fonts.weights.extrabold, marginVertical: Spacing.sm },
  balanceRow: { flexDirection: 'row', alignItems: 'center' },
  balanceItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  balanceItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceItemLabel: { color: 'rgba(255,255,255,0.7)', fontSize: Fonts.sizes.xs },
  balanceItemValue: { fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.bold },
  balanceDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.3)', marginHorizontal: Spacing.md },
  content: { padding: Spacing.base },
  statsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.base },
  statCard: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    gap: Spacing.xs,
  },
  statValue: { fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold, color: '#fff' },
  statLabel: { fontSize: Fonts.sizes.xs, color: 'rgba(255,255,255,0.8)' },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  quickAction: { alignItems: 'center', gap: Spacing.xs },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.xs,
    textAlign: 'center',
    fontWeight: Fonts.weights.medium,
  },
  section: { marginBottom: Spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: Fonts.sizes.lg, fontWeight: Fonts.weights.bold, color: Colors.text, marginBottom: Spacing.md },
  seeAll: { color: Colors.primary, fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.semibold },
  chartTabs: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  chartTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chartTabActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '22' },
  chartTabText: { color: Colors.textMuted, fontSize: Fonts.sizes.sm },
  chartTabTextActive: { color: Colors.primary, fontWeight: Fonts.weights.semibold },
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
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: Spacing.sm },
  emptyText: { color: Colors.textSecondary, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.semibold },
  emptySubText: { color: Colors.textMuted, fontSize: Fonts.sizes.sm },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionInfo: { flex: 1 },
  transactionDesc: { color: Colors.text, fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.medium },
  transactionDate: { color: Colors.textMuted, fontSize: Fonts.sizes.xs, marginTop: 2 },
  transactionAmount: { fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.bold },
});
