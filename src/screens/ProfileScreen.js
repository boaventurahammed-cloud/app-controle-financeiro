import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import { formatDateLong } from '../utils/dateUtils';

export default function ProfileScreen({ navigation }) {
  const { user, logout, trialDaysLeft, isSubscribed } = useAuth();
  const { getTotalBalance, transactions } = useFinance();
  const balance = getTotalBalance();

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente sair da conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  };

  const initials = user?.name
    ?.split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || 'CF';

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Minha Conta</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <LinearGradient colors={Colors.gradient.primary} style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName}>{user?.name || 'Usuário'}</Text>
          <Text style={styles.userEmail}>{user?.email || ''}</Text>
          {user?.provider === 'google' && (
            <View style={styles.googleBadge}>
              <Text style={styles.googleBadgeText}>G</Text>
              <Text style={styles.googleBadgeLabel}>Conta Google</Text>
            </View>
          )}
        </LinearGradient>

        <View style={styles.statusCard}>
          {isSubscribed ? (
            <View style={styles.subStatus}>
              <Ionicons name="shield-checkmark" size={28} color={Colors.gold} />
              <View>
                <Text style={styles.subStatusTitle}>Acesso Vitalício</Text>
                <Text style={styles.subStatusSub}>Licença ativa permanentemente</Text>
              </View>
            </View>
          ) : trialDaysLeft > 0 ? (
            <View style={styles.subStatus}>
              <Ionicons name="time" size={28} color={Colors.warning} />
              <View style={{ flex: 1 }}>
                <Text style={styles.subStatusTitle}>
                  {trialDaysLeft} dia{trialDaysLeft !== 1 ? 's' : ''} de uso grátis restante{trialDaysLeft !== 1 ? 's' : ''}
                </Text>
                <Text style={styles.subStatusSub}>Adquira o acesso vitalício por R$ 10,00</Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('Subscription')}
                style={styles.upgradeBtn}
              >
                <LinearGradient colors={Colors.gradient.gold} style={styles.upgradeBtnGrad}>
                  <Text style={styles.upgradeBtnText}>Ativar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.subStatus}>
              <Ionicons name="lock-closed" size={28} color={Colors.expense} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.subStatusTitle, { color: Colors.expense }]}>Período gratuito encerrado</Text>
                <Text style={styles.subStatusSub}>Adquira o acesso vitalício para continuar</Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('Subscription')}
                style={styles.upgradeBtn}
              >
                <LinearGradient colors={Colors.gradient.gold} style={styles.upgradeBtnGrad}>
                  <Text style={styles.upgradeBtnText}>Comprar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Resumo Geral</Text>
          <View style={styles.statsGrid}>
            {[
              { label: 'Total Transações', value: transactions.length.toString(), icon: 'receipt', color: Colors.primary },
              { label: 'Total Entradas', value: formatCurrency(balance.income), icon: 'trending-up', color: Colors.income },
              { label: 'Total Saídas', value: formatCurrency(balance.expense), icon: 'trending-down', color: Colors.expense },
              { label: 'Saldo Atual', value: formatCurrency(balance.balance), icon: 'wallet', color: balance.balance >= 0 ? Colors.income : Colors.expense },
            ].map((s, i) => (
              <View key={i} style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: s.color + '22' }]}>
                  <Ionicons name={s.icon} size={22} color={s.color} />
                </View>
                <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Configurações</Text>
          {[
            { icon: 'person-outline', label: 'Editar Perfil', color: Colors.primary, onPress: () => {} },
            { icon: 'bar-chart-outline', label: 'Relatórios', color: Colors.secondary, onPress: () => navigation.navigate('Charts') },
            { icon: 'star-outline', label: 'Avaliação', color: Colors.warning, onPress: () => {} },
            { icon: 'help-circle-outline', label: 'Suporte', color: Colors.textSecondary, onPress: () => {} },
          ].map((item, i) => (
            <TouchableOpacity key={i} style={styles.menuItem} onPress={item.onPress}>
              <View style={[styles.menuIcon, { backgroundColor: item.color + '22' }]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={22} color={Colors.expense} />
          <Text style={styles.logoutText}>Sair da Conta</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Controle Financeiro v1.0.0</Text>

        <View style={{ height: 60 }} />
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
  scroll: { paddingHorizontal: Spacing.base },
  profileCard: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarText: { fontSize: Fonts.sizes.xxl, fontWeight: Fonts.weights.bold, color: '#fff' },
  userName: { fontSize: Fonts.sizes.xl, fontWeight: Fonts.weights.bold, color: '#fff' },
  userEmail: { color: 'rgba(255,255,255,0.8)', fontSize: Fonts.sizes.md },
  googleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    marginTop: Spacing.xs,
  },
  googleBadgeText: { color: '#fff', fontWeight: '900', fontSize: 14 },
  googleBadgeLabel: { color: '#fff', fontSize: Fonts.sizes.sm },
  statusCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: Spacing.lg,
  },
  subStatus: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  subStatusTitle: { color: Colors.text, fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.semibold },
  subStatusSub: { color: Colors.textMuted, fontSize: Fonts.sizes.xs, marginTop: 2 },
  upgradeBtn: { borderRadius: Radius.md, overflow: 'hidden' },
  upgradeBtnGrad: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  upgradeBtnText: { color: '#1A1A2E', fontWeight: Fonts.weights.bold, fontSize: Fonts.sizes.sm },
  statsSection: { marginBottom: Spacing.lg },
  sectionTitle: {
    fontSize: Fonts.sizes.base,
    fontWeight: Fonts.weights.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  statItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'flex-start',
    gap: Spacing.xs,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  statValue: { fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.bold },
  statLabel: { color: Colors.textMuted, fontSize: Fonts.sizes.xs },
  menuSection: { marginBottom: Spacing.lg },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { flex: 1, color: Colors.text, fontSize: Fonts.sizes.md },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.expense + '22',
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.expense + '44',
    marginBottom: Spacing.md,
  },
  logoutText: { color: Colors.expense, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  version: { textAlign: 'center', color: Colors.textMuted, fontSize: Fonts.sizes.xs },
});
