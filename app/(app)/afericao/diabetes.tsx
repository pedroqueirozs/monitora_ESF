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
import { alertaGlicemia, CORES_ALERTA } from '@/constants/alertas';

export default function DiabetesScreen() {
  const { sus, nome } = useLocalSearchParams<{ sus: string; nome: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [jejum, setJejum] = useState('');
  const [prePrandial, setPrePrandial] = useState('');
  const [posPrandial, setPosPrandial] = useState('');
  const [hba1c, setHba1c] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const jejumNum = jejum ? parseFloat(jejum) : undefined;
  const posPrandialNum = posPrandial ? parseFloat(posPrandial) : undefined;
  const alertaAtivo = jejumNum
    ? alertaGlicemia(jejumNum, 'jejum')
    : posPrandialNum
      ? alertaGlicemia(posPrandialNum, 'posPrandial')
      : null;
  const cores = alertaAtivo ? CORES_ALERTA[alertaAtivo.nivel] : null;

  const handleSalvar = async () => {
    const temAlgumValor = jejum || prePrandial || posPrandial || hba1c;
    if (!temAlgumValor) { setError('Informe ao menos um valor de glicemia.'); return; }

    const validar = (val: string, min: number, max: number, nome: string) => {
      if (!val) return true;
      const n = parseFloat(val);
      if (isNaN(n) || n < min || n > max) { setError(`${nome} deve estar entre ${min} e ${max}.`); return false; }
      return true;
    };

    if (!validar(jejum, 30, 600, 'Glicemia em jejum')) return;
    if (!validar(prePrandial, 30, 600, 'Glicemia pré-prandial')) return;
    if (!validar(posPrandial, 30, 600, 'Glicemia pós-prandial')) return;
    if (!validar(hba1c, 3, 20, 'HbA1c')) return;

    setError('');
    setLoading(true);
    try {
      await salvarAfericao(sus, {
        tipo: 'DIABETES',
        pacienteSus: sus,
        agenteId: user!.uid,
        data: new Date().toISOString(),
        ...(jejum && { jejum: parseFloat(jejum) }),
        ...(prePrandial && { prePrandial: parseFloat(prePrandial) }),
        ...(posPrandial && { posPrandial: parseFloat(posPrandial) }),
        ...(hba1c && { hba1c: parseFloat(hba1c) }),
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
          <Text style={styles.headerTitle}>Aferição Diabetes</Text>
          <Text style={styles.headerSub} numberOfLines={1}>{nome}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <Text style={styles.sectionHint}>Preencha ao menos um campo de glicemia.</Text>

          <NumericField label="Glicemia em jejum" unit="mg/dL" value={jejum} onChangeText={setJejum} placeholder="90" />
          <NumericField label="Glicemia pré-prandial" unit="mg/dL" value={prePrandial} onChangeText={setPrePrandial} placeholder="110" />
          <NumericField label="Glicemia pós-prandial" unit="mg/dL" value={posPrandial} onChangeText={setPosPrandial} placeholder="140" />
          <NumericField label="Hemoglobina Glicada (HbA1c)" unit="%" value={hba1c} onChangeText={setHba1c} placeholder="5.7" />

          {alertaAtivo && cores && (
            <View style={[styles.alertaBox, { backgroundColor: cores.bg, borderColor: cores.border }]}>
              <Ionicons
                name={alertaAtivo.nivel === 'normal' ? 'checkmark-circle' : alertaAtivo.nivel === 'atencao' ? 'warning' : 'alert-circle'}
                size={18}
                color={cores.text}
              />
              <Text style={[styles.alertaTexto, { color: cores.text }]}>{alertaAtivo.texto}</Text>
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
  sectionHint: { fontSize: 13, color: '#9E9E9E', marginBottom: 16 },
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
