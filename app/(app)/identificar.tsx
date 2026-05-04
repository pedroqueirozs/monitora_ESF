import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { InputField } from '@/components/InputField';
import { useAuth } from '@/context/AuthContext';
import { salvarPaciente } from '@/services/pacientes';
import { Condicao } from '@/types/paciente';

const CONDICOES: { key: Condicao; label: string }[] = [
  { key: 'HAS', label: 'Hipertensão (HAS)' },
  { key: 'DIABETES', label: 'Diabetes' },
];

export default function IdentificarScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [sus, setSus] = useState('');
  const [condicoes, setCondicoes] = useState<Condicao[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleCondicao = (key: Condicao) => {
    setCondicoes(prev =>
      prev.includes(key) ? prev.filter(c => c !== key) : [...prev, key],
    );
  };

  const handleSalvar = async () => {
    if (!nome.trim()) { setError('Informe o nome do paciente.'); return; }
    if (sus.length !== 15) { setError('O número do SUS deve ter 15 dígitos.'); return; }
    if (condicoes.length === 0) { setError('Selecione ao menos uma condição.'); return; }

    setError('');
    setLoading(true);
    try {
      await salvarPaciente({ nome: nome.trim(), sus, condicoes, agenteId: user!.uid });
      router.replace({ pathname: '/(app)/paciente/[sus]', params: { sus, nome: nome.trim() } });
    } catch {
      setError('Erro ao salvar. Verifique sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Identificar Paciente</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <InputField
            label="Nome Completo"
            icon="person-outline"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            placeholder="Nome do paciente"
          />

          <InputField
            label="Número do SUS"
            icon="card-outline"
            value={sus}
            onChangeText={t => setSus(t.replace(/\D/g, '').slice(0, 15))}
            keyboardType="numeric"
            placeholder="15 dígitos"
          />

          <Text style={styles.sectionTitle}>Condições em tratamento</Text>

          {CONDICOES.map(({ key, label }) => {
            const checked = condicoes.includes(key);
            return (
              <TouchableOpacity
                key={key}
                style={styles.checkboxRow}
                onPress={() => toggleCondicao(key)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                  {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Text style={styles.checkboxLabel}>{label}</Text>
              </TouchableOpacity>
            );
          })}

          {error !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSalvar}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Salvar e continuar</Text>
            }
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F6',
  },
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: '#00695C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 14,
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#BDBDBD',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: '#00695C',
    borderColor: '#00695C',
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  errorBox: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 4,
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
    marginTop: 24,
    shadowColor: '#00695C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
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
  },
});
