import { InputField } from '@/components/InputField';
import { login, registerWithName } from '@/services/auth';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const { reloadUser } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!email || !password || (isRegistering && !nome)) {
      setError('Preencha todos os campos.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (isRegistering) {
        await registerWithName(nome, email, password);
        reloadUser();
      } else {
        await login(email, password);
      }
    } catch (e: any) {
      setError(translateFirebaseError(e.code));
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering(v => !v);
    setError('');
    setNome('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.appName}>MONITORA ESF</Text>
          <Text style={styles.appTagline}>Sistema de Apoio à coleta de dados para ESF</Text>
        </View>

        <ScrollView
          style={styles.formWrapper}
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.formTitle}>
            {isRegistering ? 'Criar conta' : 'Entrar'}
          </Text>
          <Text style={styles.formSubtitle}>
            {isRegistering
              ? 'Preencha os dados para se cadastrar'
              : 'Acesse sua conta de agente de saúde'}
          </Text>

          {isRegistering && (
            <InputField
              label="Nome completo"
              icon="person-outline"
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
              placeholder="Seu nome"
            />
          )}

          <InputField
            label="E-mail"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="agente@email.com"
          />

          <InputField
            label="Senha"
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            isPassword
            placeholder="••••••"
          />

          {error !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {isRegistering ? 'Cadastrar' : 'Entrar'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.toggleContainer} onPress={toggleMode}>
            <Text style={styles.toggleText}>
              {isRegistering ? 'Já tem uma conta? ' : 'Não tem conta? '}
              <Text style={styles.toggleLink}>
                {isRegistering ? 'Entrar' : 'Cadastrar'}
              </Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function translateFirebaseError(code: string): string {
  const messages: Record<string, string> = {
    'auth/invalid-email': 'E-mail inválido.',
    'auth/user-not-found': 'Agente não encontrado.',
    'auth/wrong-password': 'Senha incorreta.',
    'auth/email-already-in-use': 'E-mail já cadastrado.',
    'auth/weak-password': 'A senha deve ter ao menos 6 caracteres.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
  };
  return messages[code] ?? 'Ocorreu um erro. Tente novamente.';
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#00695C',
  },
  flex: {
    flex: 1,
  },
  header: {
    flex: 0.38,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 8,
  },
  appName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
  },
  appTagline: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  formWrapper: {
    flex: 0.62,
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  formContent: {
    padding: 28,
    paddingTop: 32,
    flexGrow: 1,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 13,
    color: '#757575',
    marginBottom: 28,
  },
  errorBox: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#C62828',
    fontSize: 13,
  },
  button: {
    backgroundColor: '#00695C',
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#00695C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  toggleContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 14,
    color: '#757575',
  },
  toggleLink: {
    color: '#00695C',
    fontWeight: '700',
  },
});
