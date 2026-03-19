import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { useFinance, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import { formatDate } from '../utils/dateUtils';

const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export default function TransactionsScreen({ navigation }) {
  const { transactions, deleteTransaction } = useFinance();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(null);

  const now = new Date();
  const MONTH_LABELS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

  const filtered = transactions.filter((t) => {
    const matchType = filter === 'all' || t.type === filter;
    const matchSearch = !search || t.description.toLowerCase().includes(search.toLowerCase());
    const matchMonth = selectedMonth === null || new Date(t.date).getMonth() === selectedMonth;
    return matchType && matchSearch && matchMonth;
  });

  const getCategoryInfo = (catId) => ALL_CATEGORIES.find((c) => c.id === catId);

  const handleDelete = (id) => {
    Alert.alert(
      'Excluir',
      'Deseja excluir esta transação?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => deleteTransaction(id),
        },
      ]
    );
  };

  const totalIncome = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const renderItem = ({ item }) => {
    const cat = getCategoryInfo(item.category);
    return (
      <View style={styles.item}>
        <LinearGradient
          colors={item.type === 'income' ? Colors.gradient.income : Colors.gradient.expense}
          style={styles.itemIcon}
        >
          <Ionicons
            name={cat?.icon || (item.type === 'income' ? 'arrow-up' : 'arrow-down')}
            size={18}
            color="#fff"
          />
        </LinearGradient>
        <View style={styles.itemInfo}>
          <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text>
          <View style={styles.itemMeta}>
            {cat && (
              <View style={[styles.catBadge, { backgroundColor: cat.color + '33' }]}>
                <Text style={[styles.catBadgeText, { color: cat.color }]}>{cat.label}</Text>
              </View>
            )}
            <Text style={styles.itemDate}>{formatDate(item.date)}</Text>
          </View>
        </View>
        <View style={styles.itemRight}>
          <Text
            style={[
              styles.itemAmount,
              { color: item.type === 'income' ? Colors.income : Colors.expense },
            ]}
          >
            {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
          </Text>
          <TouchableOpacity
            onPress={() => handleDelete(item.id)}
            style={styles.deleteBtn}
          >
            <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transações</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('AddTransaction', { type: 'income' })}
          style={styles.addBtn}
        >
          <Ionicons name="add" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Ionicons name="arrow-up-circle" size={16} color={Colors.income} />
          <Text style={[styles.summaryValue, { color: Colors.income }]}>{formatCurrency(totalIncome)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Ionicons name="arrow-down-circle" size={16} color={Colors.expense} />
          <Text style={[styles.summaryValue, { color: Colors.expense }]}>{formatCurrency(totalExpense)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Ionicons name="swap-vertical" size={16} color={Colors.textSecondary} />
          <Text style={[styles.summaryValue, { color: (totalIncome - totalExpense) >= 0 ? Colors.income : Colors.expense }]}>
            {formatCurrency(totalIncome - totalExpense)}
          </Text>
        </View>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar transações..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.filterRow}>
        {[
          { key: 'all', label: 'Todos' },
          { key: 'income', label: 'Entradas' },
          { key: 'expense', label: 'Saídas' },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterBtnText, filter === f.key && styles.filterBtnTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={60} color={Colors.textMuted} />
            <Text style={styles.emptyText}>Nenhuma transação encontrada</Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 100 }} />}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction', { type: 'income' })}
      >
        <LinearGradient colors={Colors.gradient.primary} style={styles.fabGradient}>
          <Ionicons name="add" size={28} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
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
  addBtn: { padding: Spacing.xs },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.base,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: Spacing.md,
  },
  summaryItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  summaryValue: { fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.bold },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.base,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  searchInput: { flex: 1, color: Colors.text, fontSize: Fonts.sizes.md, paddingVertical: Spacing.md },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  filterBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterBtnText: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  filterBtnTextActive: { color: '#fff', fontWeight: Fonts.weights.bold },
  list: { paddingHorizontal: Spacing.base },
  item: {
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
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1 },
  itemDesc: { color: Colors.text, fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.medium },
  itemMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: 4 },
  catBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  catBadgeText: { fontSize: Fonts.sizes.xs, fontWeight: Fonts.weights.medium },
  itemDate: { color: Colors.textMuted, fontSize: Fonts.sizes.xs },
  itemRight: { alignItems: 'flex-end', gap: Spacing.xs },
  itemAmount: { fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.bold },
  deleteBtn: { padding: Spacing.xs },
  empty: { alignItems: 'center', paddingVertical: 60, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: Fonts.sizes.base },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: Spacing.base,
    borderRadius: 32,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabGradient: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
