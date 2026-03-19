import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { useFinance, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../context/FinanceContext';
import { formatCurrencyInput, parseCurrency } from '../utils/formatters';
import { getTodayISO, formatDate } from '../utils/dateUtils';

export default function AddTransactionScreen({ route, navigation }) {
  const { addTransaction } = useFinance();
  const initialType = route.params?.type || 'income';

  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const selectedCategory = categories.find((c) => c.id === category);

  const handleAmountChange = (text) => {
    const digits = text.replace(/\D/g, '');
    if (!digits) {
      setAmount('');
      return;
    }
    const number = parseInt(digits, 10) / 100;
    setAmount(
      number.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  };

  const handleSave = async () => {
    if (!amount || parseCurrency(amount) <= 0) {
      Alert.alert('Atenção', 'Digite um valor válido.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Atenção', 'Adicione uma descrição.');
      return;
    }
    if (!category) {
      Alert.alert('Atenção', 'Selecione uma categoria.');
      return;
    }

    setSaving(true);
    try {
      await addTransaction({
        type,
        amount: parseCurrency(amount),
        description: description.trim(),
        category,
        date,
        notes: notes.trim(),
      });
      Alert.alert('Sucesso!', `${type === 'income' ? 'Entrada' : 'Saída'} registrada com sucesso.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Transação</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[styles.typeBtn, type === 'income' && styles.typeBtnActiveIncome]}
              onPress={() => { setType('income'); setCategory(''); }}
            >
              <Ionicons name="arrow-up-circle" size={22} color={type === 'income' ? '#fff' : Colors.income} />
              <Text style={[styles.typeBtnText, type === 'income' && { color: '#fff' }]}>Entrada</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, type === 'expense' && styles.typeBtnActiveExpense]}
              onPress={() => { setType('expense'); setCategory(''); }}
            >
              <Ionicons name="arrow-down-circle" size={22} color={type === 'expense' ? '#fff' : Colors.expense} />
              <Text style={[styles.typeBtnText, type === 'expense' && { color: '#fff' }]}>Saída</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.amountContainer}>
            <Text style={styles.amountLabel}>Valor (R$)</Text>
            <TextInput
              style={[
                styles.amountInput,
                { color: type === 'income' ? Colors.income : Colors.expense },
              ]}
              placeholder="0,00"
              placeholderTextColor={Colors.textMuted}
              keyboardType="number-pad"
              value={amount}
              onChangeText={handleAmountChange}
            />
          </View>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Descrição *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="create-outline" size={20} color={Colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Mercado, Salário de março..."
                  placeholderTextColor={Colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  maxLength={80}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Categoria *</Text>
              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => setShowCategoryModal(true)}
              >
                {selectedCategory ? (
                  <>
                    <View
                      style={[
                        styles.categoryDot,
                        { backgroundColor: selectedCategory.color },
                      ]}
                    />
                    <Text style={[styles.input, { color: Colors.text }]}>
                      {selectedCategory.label}
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="list" size={20} color={Colors.textMuted} />
                    <Text style={[styles.input, { color: Colors.textMuted }]}>
                      Selecionar categoria
                    </Text>
                  </>
                )}
                <Ionicons name="chevron-down" size={20} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Data</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="calendar" size={20} color={Colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="AAAA-MM-DD"
                  placeholderTextColor={Colors.textMuted}
                  value={date}
                  onChangeText={setDate}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <Text style={styles.fieldHint}>Formato: {formatDate(date)}</Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Observações (opcional)</Text>
              <View style={[styles.inputWrapper, { alignItems: 'flex-start', paddingTop: Spacing.sm }]}>
                <Ionicons name="document-text-outline" size={20} color={Colors.textMuted} style={{ marginTop: 2 }} />
                <TextInput
                  style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                  placeholder="Anotações adicionais..."
                  placeholderTextColor={Colors.textMuted}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  maxLength={200}
                />
              </View>
            </View>
          </View>

          <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveWrapper}>
            <LinearGradient
              colors={type === 'income' ? Colors.gradient.income : Colors.gradient.expense}
              style={styles.saveBtn}
            >
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.saveBtnText}>
                {saving ? 'Salvando...' : `Registrar ${type === 'income' ? 'Entrada' : 'Saída'}`}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={showCategoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryModal(false)}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              Categoria de {type === 'income' ? 'Entrada' : 'Saída'}
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryItem,
                    category === cat.id && styles.categoryItemActive,
                  ]}
                  onPress={() => {
                    setCategory(cat.id);
                    setShowCategoryModal(false);
                  }}
                >
                  <View style={[styles.categoryIconCircle, { backgroundColor: cat.color + '33' }]}>
                    <Ionicons name={cat.icon} size={22} color={cat.color} />
                  </View>
                  <Text style={styles.categoryItemText}>{cat.label}</Text>
                  {category === cat.id && (
                    <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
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
  scroll: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxxl },
  typeSelector: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xs,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  typeBtnActiveIncome: { backgroundColor: Colors.income },
  typeBtnActiveExpense: { backgroundColor: Colors.expense },
  typeBtnText: { fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold, color: Colors.textSecondary },
  amountContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  amountLabel: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm, marginBottom: Spacing.sm },
  amountInput: {
    fontSize: 44,
    fontWeight: Fonts.weights.extrabold,
    textAlign: 'center',
    minWidth: 150,
  },
  form: { gap: Spacing.base },
  field: { gap: Spacing.xs },
  fieldLabel: { color: Colors.textSecondary, fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.semibold },
  fieldHint: { color: Colors.textMuted, fontSize: Fonts.sizes.xs, marginLeft: Spacing.xs },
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
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: Fonts.sizes.base,
    paddingVertical: Spacing.md,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  saveWrapper: { marginTop: Spacing.xl },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.base,
  },
  saveBtnText: { color: '#fff', fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.base,
    maxHeight: '70%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.base,
  },
  modalTitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: Fonts.weights.bold,
    color: Colors.text,
    marginBottom: Spacing.base,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  categoryItemActive: { backgroundColor: Colors.primary + '22' },
  categoryIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryItemText: { flex: 1, color: Colors.text, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.medium },
});
