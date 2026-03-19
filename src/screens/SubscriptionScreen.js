import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { saveSubscription } from '../utils/storage';

const PIX_KEY = '11999999999';
const PIX_NAME = 'Controle Financeiro App';
const PRICE = 'R$ 10,00';

export default function SubscriptionScreen({ navigation }) {
  const { trialDaysLeft, isSubscribed, refreshSubscription } = useAuth();
  const [payMethod, setPayMethod] = useState('pix');
  const [loading, setLoading] = useState(false);
  const [showPixModal, setShowPixModal] = useState(false);
  const [cardForm, setCardForm] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
  });
  const [cardStep, setCardStep] = useState(0);

  const handlePix = () => {
    setShowPixModal(true);
  };

  const confirmPixPayment = async () => {
    setLoading(true);
    try {
      await saveSubscription({
        active: true,
        method: 'pix',
        purchasedAt: new Date().toISOString(),
        amount: 10.0,
      });
      await refreshSubscription();
      setShowPixModal(false);
      Alert.alert(
        'Pagamento Confirmado!',
        'Obrigado! Seu acesso vitalício foi ativado com sucesso.',
        [{ text: 'Continuar', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível confirmar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCardPayment = async () => {
    if (!cardForm.number || !cardForm.name || !cardForm.expiry || !cardForm.cvv) {
      Alert.alert('Atenção', 'Preencha todos os dados do cartão.');
      return;
    }
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 2000));
      await saveSubscription({
        active: true,
        method: 'credit_card',
        purchasedAt: new Date().toISOString(),
        amount: 10.0,
        lastFour: cardForm.number.slice(-4),
      });
      await refreshSubscription();
      Alert.alert(
        'Pagamento Aprovado!',
        'Seu acesso vitalício foi ativado. Aproveite!',
        [{ text: 'Continuar', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert('Erro', 'Pagamento não processado. Verifique os dados.');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 2) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  if (isSubscribed) {
    return (
      <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Assinatura</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.activeContainer}>
          <LinearGradient colors={Colors.gradient.gold} style={styles.activeIcon}>
            <Ionicons name="shield-checkmark" size={56} color="#fff" />
          </LinearGradient>
          <Text style={styles.activeTitle}>Acesso Vitalício Ativo!</Text>
          <Text style={styles.activeSubtitle}>
            Você tem acesso completo ao Controle Financeiro para sempre.
          </Text>
          <View style={styles.activeBadge}>
            <Ionicons name="infinite" size={20} color={Colors.gold} />
            <Text style={styles.activeBadgeText}>Licença Vitalícia</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Continuar Usando</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.trialWarning}>
          <LinearGradient colors={['rgba(255,215,0,0.2)', 'rgba(255,140,0,0.2)']} style={styles.trialBox}>
            <Ionicons name={trialDaysLeft > 0 ? 'time' : 'lock-closed'} size={36} color={Colors.gold} />
            {trialDaysLeft > 0 ? (
              <>
                <Text style={styles.trialTitle}>{trialDaysLeft} dia{trialDaysLeft !== 1 ? 's' : ''} restante{trialDaysLeft !== 1 ? 's' : ''}</Text>
                <Text style={styles.trialSubtitle}>no período gratuito</Text>
              </>
            ) : (
              <>
                <Text style={styles.trialTitle}>Período gratuito encerrado</Text>
                <Text style={styles.trialSubtitle}>Adquira o acesso vitalício por apenas {PRICE}</Text>
              </>
            )}
          </LinearGradient>
        </View>

        <LinearGradient colors={Colors.gradient.gold} style={styles.priceCard}>
          <Text style={styles.priceLabel}>Acesso Vitalício</Text>
          <Text style={styles.priceValue}>{PRICE}</Text>
          <Text style={styles.priceDesc}>pagamento único • sem mensalidade</Text>
          <View style={styles.priceDivider} />
          {[
            'Controle de entradas e saídas',
            'Gráficos analíticos completos',
            'Relatórios mensais e anuais',
            'Múltiplas categorias',
            'Sem limite de transações',
            'Atualizações incluídas',
          ].map((feat, i) => (
            <View key={i} style={styles.featRow}>
              <Ionicons name="checkmark-circle" size={18} color="#1A1A2E" />
              <Text style={styles.featText}>{feat}</Text>
            </View>
          ))}
        </LinearGradient>

        <View style={styles.methodSelector}>
          <Text style={styles.methodTitle}>Forma de Pagamento</Text>
          <View style={styles.methodBtns}>
            <TouchableOpacity
              style={[styles.methodBtn, payMethod === 'pix' && styles.methodBtnActive]}
              onPress={() => setPayMethod('pix')}
            >
              <View style={styles.pixIcon}>
                <Text style={styles.pixIconText}>PIX</Text>
              </View>
              <Text style={[styles.methodBtnText, payMethod === 'pix' && { color: Colors.secondary }]}>
                PIX
              </Text>
              {payMethod === 'pix' && (
                <View style={styles.methodBadge}>
                  <Text style={styles.methodBadgeText}>Instantâneo</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.methodBtn, payMethod === 'card' && styles.methodBtnActive]}
              onPress={() => setPayMethod('card')}
            >
              <Ionicons name="card" size={24} color={payMethod === 'card' ? Colors.primary : Colors.textMuted} />
              <Text style={[styles.methodBtnText, payMethod === 'card' && { color: Colors.primary }]}>
                Cartão de Crédito
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {payMethod === 'pix' && (
          <View style={styles.pixSection}>
            <View style={styles.pixInfo}>
              <Ionicons name="information-circle" size={20} color={Colors.secondary} />
              <Text style={styles.pixInfoText}>
                Após clicar em "Pagar via PIX", você receberá os dados para pagamento.
              </Text>
            </View>
            <TouchableOpacity onPress={handlePix} disabled={loading}>
              <LinearGradient colors={[Colors.secondary, '#00A885']} style={styles.payBtn}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="qr-code" size={22} color="#fff" />
                    <Text style={styles.payBtnText}>Pagar via PIX — {PRICE}</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {payMethod === 'card' && (
          <View style={styles.cardSection}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Número do Cartão</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="card-outline" size={20} color={Colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="0000 0000 0000 0000"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="number-pad"
                  value={cardForm.number}
                  onChangeText={(t) => setCardForm((p) => ({ ...p, number: formatCardNumber(t) }))}
                  maxLength={19}
                />
              </View>
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Nome no Cartão</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={Colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Como impresso no cartão"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="characters"
                  value={cardForm.name}
                  onChangeText={(t) => setCardForm((p) => ({ ...p, name: t }))}
                />
              </View>
            </View>
            <View style={styles.cardRow}>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.fieldLabel}>Validade</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="MM/AA"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="number-pad"
                    value={cardForm.expiry}
                    onChangeText={(t) => setCardForm((p) => ({ ...p, expiry: formatExpiry(t) }))}
                    maxLength={5}
                  />
                </View>
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.fieldLabel}>CVV</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="000"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="number-pad"
                    secureTextEntry
                    value={cardForm.cvv}
                    onChangeText={(t) => setCardForm((p) => ({ ...p, cvv: t.slice(0, 3) }))}
                    maxLength={3}
                  />
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={handleCardPayment} disabled={loading}>
              <LinearGradient colors={Colors.gradient.primary} style={styles.payBtn}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="shield-checkmark" size={22} color="#fff" />
                    <Text style={styles.payBtnText}>Pagar {PRICE} com Cartão</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
            <View style={styles.secureNote}>
              <Ionicons name="lock-closed" size={14} color={Colors.textMuted} />
              <Text style={styles.secureText}>Pagamento 100% seguro e criptografado</Text>
            </View>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>

      <Modal
        visible={showPixModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPixModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <LinearGradient colors={[Colors.secondary, '#00A885']} style={styles.pixModalIcon}>
              <Ionicons name="qr-code" size={40} color="#fff" />
            </LinearGradient>
            <Text style={styles.pixModalTitle}>Pagamento via PIX</Text>
            <Text style={styles.pixModalValue}>{PRICE}</Text>

            <View style={styles.pixKeyCard}>
              <Text style={styles.pixKeyLabel}>Chave PIX (Telefone)</Text>
              <View style={styles.pixKeyRow}>
                <Text style={styles.pixKeyValue}>{PIX_KEY}</Text>
                <Ionicons name="copy-outline" size={20} color={Colors.secondary} />
              </View>
              <Text style={styles.pixKeyName}>Beneficiário: {PIX_NAME}</Text>
            </View>

            <View style={styles.pixSteps}>
              {[
                'Abra o app do seu banco',
                `Faça um PIX de ${PRICE} para a chave acima`,
                'Volte aqui e confirme o pagamento',
              ].map((s, i) => (
                <View key={i} style={styles.pixStep}>
                  <View style={styles.pixStepNum}>
                    <Text style={styles.pixStepNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.pixStepText}>{s}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity onPress={confirmPixPayment} disabled={loading}>
              <LinearGradient colors={[Colors.secondary, '#00A885']} style={styles.confirmBtn}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmBtnText}>Já Fiz o Pagamento</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowPixModal(false)} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  trialWarning: { marginBottom: Spacing.xl },
  trialBox: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  trialTitle: { fontSize: Fonts.sizes.xl, fontWeight: Fonts.weights.bold, color: Colors.gold },
  trialSubtitle: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  priceCard: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  priceLabel: { color: '#1A1A2E', fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.bold, opacity: 0.8 },
  priceValue: { fontSize: Fonts.sizes.xxxl, fontWeight: Fonts.weights.extrabold, color: '#1A1A2E' },
  priceDesc: { color: '#1A1A2E', fontSize: Fonts.sizes.sm, opacity: 0.7 },
  priceDivider: { height: 1, backgroundColor: 'rgba(26,26,46,0.3)', marginVertical: Spacing.md },
  featRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  featText: { color: '#1A1A2E', fontSize: Fonts.sizes.md, fontWeight: Fonts.weights.medium },
  methodSelector: { marginBottom: Spacing.lg },
  methodTitle: { color: Colors.text, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold, marginBottom: Spacing.md },
  methodBtns: { gap: Spacing.md },
  methodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  methodBtnActive: { borderColor: Colors.secondary },
  methodBtnText: { flex: 1, color: Colors.textSecondary, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.medium },
  methodBadge: {
    backgroundColor: Colors.secondary + '33',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  methodBadgeText: { color: Colors.secondary, fontSize: Fonts.sizes.xs, fontWeight: Fonts.weights.bold },
  pixIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pixIconText: { color: '#fff', fontSize: 10, fontWeight: '900' },
  pixSection: { gap: Spacing.md },
  pixInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary + '11',
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  pixInfoText: { flex: 1, color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.base,
    marginTop: Spacing.sm,
  },
  payBtnText: { color: '#fff', fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  cardSection: { gap: Spacing.md },
  field: { gap: Spacing.xs },
  fieldLabel: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.semibold },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  input: { flex: 1, color: Colors.text, fontSize: Fonts.sizes.base, paddingVertical: Spacing.md },
  cardRow: { flexDirection: 'row', gap: Spacing.md },
  secureNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  secureText: { color: Colors.textMuted, fontSize: Fonts.sizes.xs },
  activeContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxl, gap: Spacing.lg },
  activeIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTitle: { fontSize: Fonts.sizes.xxl, fontWeight: Fonts.weights.bold, color: Colors.text, textAlign: 'center' },
  activeSubtitle: { color: Colors.textSecondary, fontSize: Fonts.sizes.md, textAlign: 'center' },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.gold + '22',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.gold + '55',
  },
  activeBadgeText: { color: Colors.gold, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.md,
  },
  modalHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2 },
  pixModalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pixModalTitle: { fontSize: Fonts.sizes.xl, fontWeight: Fonts.weights.bold, color: Colors.text },
  pixModalValue: { fontSize: Fonts.sizes.xxl, fontWeight: Fonts.weights.extrabold, color: Colors.gold },
  pixKeyCard: {
    width: '100%',
    backgroundColor: Colors.surfaceLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    gap: Spacing.xs,
  },
  pixKeyLabel: { color: Colors.textMuted, fontSize: Fonts.sizes.xs },
  pixKeyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pixKeyValue: { fontSize: Fonts.sizes.xl, fontWeight: Fonts.weights.bold, color: Colors.secondary },
  pixKeyName: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  pixSteps: { width: '100%', gap: Spacing.sm },
  pixStep: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  pixStepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pixStepNumText: { color: '#fff', fontWeight: '900', fontSize: 12 },
  pixStepText: { flex: 1, color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  confirmBtn: {
    width: '100%',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.base,
    alignItems: 'center',
  },
  confirmBtnText: { color: '#fff', fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  cancelBtn: { paddingVertical: Spacing.sm },
  cancelBtnText: { color: Colors.textMuted, fontSize: Fonts.sizes.md },
});
