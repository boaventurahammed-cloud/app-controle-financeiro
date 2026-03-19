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
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius } from '../theme/colors';
import { validateEmail } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { getUser, saveUser } from '../utils/storage';

export default function AuthScreen({ navigation }) {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!validateEmail(email)) {
      Alert.alert('Atenção', 'Digite um e-mail válido.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Atenção', 'Senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setLoading(true);
    try {
      const storedUser = await getUser();
      if (storedUser && storedUser.email === email.toLowerCase().trim()) {
        await login(storedUser);
      } else {
        Alert.alert('Erro', 'Usuário não encontrado. Faça o cadastro primeiro.');
      }
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível fazer login.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await login({
        name: 'Usuário Google',
        email: 'usuario@gmail.com',
        provider: 'google',
        avatar: null,
      });
    } catch (e) {
      Alert.alert('Erro', 'Falha no login com Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={Colors.gradient.dark} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <LinearGradient colors={Colors.gradient.primary} style={styles.logoContainer}>
              <Ionicons name="wallet" size={48} color="#fff" />
            </LinearGradient>
            <Text style={styles.appName}>Controle Financeiro</Text>
            <Text style={styles.appTagline}>Domine suas finanças com inteligência</Text>

            <View style={styles.trialBadge}>
              <Ionicons name="gift-outline" size={16} color={Colors.gold} />
              <Text style={styles.trialBadgeText}>5 dias grátis para novos usuários</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[styles.tab, mode === 'login' && styles.tabActive]}
                onPress={() => setMode('login')}
              >
                <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Entrar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, mode === 'register' && styles.tabActive]}
                onPress={() => navigation.navigate('Register')}
              >
                <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Cadastrar</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.form}>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="E-mail"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Senha"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword((v) => !v)} style={styles.eyeBtn}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={handleLogin} disabled={loading}>
                <LinearGradient colors={Colors.gradient.primary} style={styles.loginBtn}>
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.loginBtnText}>Entrar</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>ou</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleLogin} disabled={loading}>
                <View style={styles.googleIcon}>
                  <Text style={styles.googleIconText}>G</Text>
                </View>
                <Text style={styles.googleBtnText}>Continuar com Gmail</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.features}>
            {[
              { icon: 'bar-chart', text: 'Gráficos analíticos em tempo real' },
              { icon: 'shield-checkmark', text: 'Dados seguros no seu dispositivo' },
              { icon: 'notifications', text: 'Relatórios mensais e anuais' },
            ].map((f, i) => (
              <View key={i} style={styles.featureItem}>
                <LinearGradient colors={Colors.gradient.primary} style={styles.featureIcon}>
                  <Ionicons name={f.icon} size={18} color="#fff" />
                </LinearGradient>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.priceInfo}>
            Após o período gratuito:{' '}
            <Text style={{ color: Colors.gold, fontWeight: '700' }}>R$ 10,00 vitalício</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxxl, paddingTop: 60 },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  appName: {
    fontSize: Fonts.sizes.xxl,
    fontWeight: Fonts.weights.extrabold,
    color: Colors.text,
    textAlign: 'center',
  },
  appTagline: {
    fontSize: Fonts.sizes.md,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  trialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(255,215,0,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.4)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    marginTop: Spacing.md,
  },
  trialBadgeText: { color: Colors.gold, fontSize: Fonts.sizes.sm, fontWeight: Fonts.weights.semibold },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
  },
  tabRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: Colors.border },
  tab: { flex: 1, paddingVertical: Spacing.base, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { color: Colors.textSecondary, fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.medium },
  tabTextActive: { color: Colors.primary, fontWeight: Fonts.weights.bold },
  form: { padding: Spacing.base, gap: Spacing.md },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  inputIcon: { marginRight: Spacing.sm },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: Fonts.sizes.base,
    paddingVertical: Spacing.md,
  },
  eyeBtn: { padding: Spacing.xs },
  loginBtn: {
    borderRadius: Radius.lg,
    paddingVertical: Spacing.base,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  loginBtnText: { color: '#fff', fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.bold },
  divider: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: Colors.textMuted, fontSize: Fonts.sizes.sm },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
  },
  googleIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4285F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIconText: { color: '#fff', fontSize: 14, fontWeight: '900' },
  googleBtnText: { color: '#333', fontSize: Fonts.sizes.base, fontWeight: Fonts.weights.semibold },
  features: { gap: Spacing.md, marginBottom: Spacing.xl },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { flex: 1, color: Colors.textSecondary, fontSize: Fonts.sizes.md },
  priceInfo: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: Fonts.sizes.sm,
    marginBottom: Spacing.base,
  },
});
