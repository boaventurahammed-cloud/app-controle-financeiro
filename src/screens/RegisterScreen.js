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
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { validateEmail, validatePassword } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      newErrors.name = 'Nome deve ter pelo menos 3 caracteres';
    }
    if (!validateEmail(form.email)) {
      newErrors.email = 'E-mail inválido';
    }
    if (!validatePassword(form.password)) {
      newErrors.password = 'Senha deve ter mín. 6 caracteres com letras e números';
    }
    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        provider: 'email',
      });
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível criar sua conta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ label, field, placeholder, keyboardType, secureEntry, showToggle, onToggle, icon }) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, errors[field] && styles.inputError]}>
        <Ionicons name={icon} size={20} color={Colors.textMuted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          keyboardType={keyboardType || 'default'}
          secureTextEntry={secureEntry}
          autoCapitalize={field === 'email' ? 'none' : 'words'}
          value={form[field]}
          onChangeText={(text) => {
            setForm((prev) => ({ ...prev, [field]: text }));
            if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
          }}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle} style={styles.eyeBtn}>
            <Ionicons name={secureEntry ? 'eye-off' : 'eye'} size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {errors[field] && <Text style={styles.errorText}>{errors[field]}</Text>}
    </View>
  );

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <LinearGradient colors={Colors.gradient.primary} style={styles.logoCircle}>
              <Ionicons name="person-add" size={36} color="#fff" />
            </LinearGradient>
            <Text style={styles.title}>Criar Conta</Text>
            <Text style={styles.subtitle}>Preencha seus dados para começar</Text>
          </View>

          <View style={styles.form}>
            <InputField
              label="Nome Completo"
              field="name"
              placeholder="Seu nome completo"
              icon="person"
            />
            <InputField
              label="E-mail"
              field="email"
              placeholder="seu@email.com"
              keyboardType="email-address"
              icon="mail"
            />
            <InputField
              label="Telefone (opcional)"
              field="phone"
              placeholder="(00) 00000-0000"
              keyboardType="phone-pad"
              icon="call"
            />
            <InputField
              label="Senha (letras e números)"
              field="password"
              placeholder="Mínimo 6 caracteres"
              secureEntry={!showPassword}
              showToggle
              onToggle={() => setShowPassword((v) => !v)}
              icon="lock-closed"
            />
            <InputField
              label="Confirmar Senha"
              field="confirmPassword"
              placeholder="Repita a senha"
              secureEntry={!showConfirm}
              showToggle
              onToggle={() => setShowConfirm((v) => !v)}
              icon="shield-checkmark"
            />

            <View style={styles.trialBanner}>
              <Ionicons name="gift" size={20} color={Colors.gold} />
              <Text style={styles.trialText}>
                <Text style={{ color: Colors.gold, fontWeight: '700' }}>5 dias grátis</Text> para testar o app completo
              </Text>
            </View>

            <TouchableOpacity onPress={handleRegister} disabled={loading}>
              <LinearGradient colors={Colors.gradient.primary} style={styles.registerBtn}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={22} color="#fff" />
                    <Text style={styles.registerBtnText}>Criar Minha Conta</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.loginLink} onPress={() => navigation.goBack()}>
              <Text style={styles.loginLinkText}>
                Já tem conta?{' '}
                <Text style={{ color: Colors.primary, fontWeight: '700' }}>Entrar</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxxl },
  backBtn: { marginTop: 50, marginBottom: Spacing.md },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: { fontSize: Fonts.sizes.xxl, fontWeight: Fonts.weights.bold, color: Colors.text },
  subtitle: { fontSize: Fonts.sizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
  form: { gap: Spacing.md },
  inputContainer: { gap: Spacing.xs },
  label: { fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.semibold, color: Colors.textSecondary },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  inputError: { borderColor: Colors.expense },
  inputIcon: { marginRight: Spacing.sm },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: Fonts.sizes.base,
    paddingVertical: Spacing.md,
  },
  eyeBtn: { padding: Spacing.xs },
  errorText: { fontSize: Fonts.sizes.xs, color: Colors.expense, marginLeft: Spacing.xs },
  trialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  trialText: { flex: 1, color: Colors.textSecondary, fontSize: Fonts.sizes.sm },
  registerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.base,
    marginTop: Spacing.md,
  },
  registerBtnText: { color: '#fff', fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  loginLink: { alignItems: 'center', marginTop: Spacing.base },
  loginLinkText: { color: Colors.textSecondary, fontSize: Fonts.sizes.md },
});
