import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NumericField } from '@/components/NumericField';
import { useAuth } from '@/context/AuthContext';
import { salvarAfericao } from '@/services/afericoes';
import { alertaHAS, CORES_ALERTA } from '@/constants/alertas';

export default function HasScreen() {
  const { sus, nome } = useLocalSearchParams<{ sus: string; nome: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [sistolica, setSistolica] = useState('');
  const [diastolica, setDiastolica] = useState('');
  const [bpm, setBpm] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sis = parseInt(sistolica);
  const dia = parseInt(diastolica);
  const alerta = sistolica && diastolica && !isNaN(sis) && !isNaN(dia)
    ? alertaHAS(sis, dia)
    : null;
  const cores = alerta ? CORES_ALERTA[alerta.nivel] : null;

  const handleSalvar = async () => {
    if (!sistolica || !diastolica) { setError('Pressão sistólica e diastólica são obrigatórias.'); return; }
    if (sis < 50 || sis > 300) { setError('Sistólica deve estar entre 50 e 300 mmHg.'); return; }
    if (dia < 30 || dia > 200) { setError('Diastólica deve estar entre 30 e 200 mmHg.'); return; }
    const bpmNum = bpm ? parseInt(bpm) : undefined;
    if (bpmNum !== undefined && (bpmNum < 30 || bpmNum > 200)) { setError('Batimentos devem estar entre 30 e 200 bpm.'); return; }

    setError('');
    setLoading(true);
    try {
      await salvarAfericao(sus, {
        tipo: 'HAS',
        pacienteSus: sus,
        agenteId: user!.uid,
        data: new Date().toISOString(),
        sistolica: sis,
        diastolica: dia,
        ...(bpmNum !== undefined && { bpm: bpmNum }),
        ...(observacoes.trim() && { observacoes: observacoes.trim() }),
      });
      router.back();
    } catch {
      setError('Erro ao salvar. Verifique sua conexão.');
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
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Aferição HAS</Text>
          <Text style={styles.headerSub} numberOfLines={1}>{nome}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <View style={styles.pressaoRow}>
            <View style={styles.pressaoField}>
              <NumericField label="Sistólica" unit="mmHg" required value={sistolica} onChangeText={setSistolica} placeholder="120" />
            </View>
            <Text style={styles.pressaoSlash}>/</Text>
            <View style={styles.pressaoField}>
              <NumericField label="Diastólica" unit="mmHg" required value={diastolica} onChangeText={setDiastolica} placeholder="80" />
            </View>
          </View>

          <NumericField label="Batimentos cardíacos" unit="bpm" value={bpm} onChangeText={setBpm} placeholder="72" />

          {alerta && cores && (
            <View style={[styles.alertaBox, { backgroundColor: cores.bg, borderColor: cores.border }]}>
              <Ionicons
                name={alerta.nivel === 'normal' ? 'checkmark-circle' : alerta.nivel === 'atencao' ? 'warning' : 'alert-circle'}
                size={18}
                color={cores.text}
              />
              <Text style={[styles.alertaTexto, { color: cores.text }]}>{alerta.texto}</Text>
            </View>
          )}

          <Text style={styles.obsLabel}>Observações</Text>
          <TextInput
            style={styles.obsInput}
            value={observacoes}
            onChangeText={setObservacoes}
            multiline
            numberOfLines={4}
            placeholder="Anotações sobre a aferição..."
            placeholderTextColor="#BDBDBD"
            textAlignVertical="top"
          />

          {error !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSalvar} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Registrar aferição</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7F6' },
  flex: { flex: 1 },
  header: {
    backgroundColor: '#00695C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerText: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  content: { padding: 20, paddingBottom: 40 },
  pressaoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  pressaoField: { flex: 1 },
  pressaoSlash: { fontSize: 28, fontWeight: '300', color: '#BDBDBD', marginTop: 14 },
  alertaBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  alertaTexto: { fontSize: 13, fontWeight: '600', flex: 1 },
  obsLabel: { fontSize: 13, fontWeight: '600', color: '#424242', marginBottom: 6 },
  obsInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    padding: 14,
    fontSize: 14,
    color: '#1A1A1A',
    minHeight: 100,
    marginBottom: 16,
  },
  errorBox: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginBottom: 12 },
  errorText: { color: '#C62828', fontSize: 13 },
  button: {
    backgroundColor: '#00695C',
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#00695C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
