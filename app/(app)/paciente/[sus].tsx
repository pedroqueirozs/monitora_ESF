import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePaciente } from '@/hooks/use-paciente';
import { useAfericoes } from '@/hooks/use-afericoes';
import { Afericao, AfericaoHAS, AfericaoDiabetes } from '@/types/afericao';
import { Condicao } from '@/types/paciente';
import { alertaHAS, alertaGlicemia, CORES_ALERTA } from '@/constants/alertas';
import { atualizarPaciente, excluirPaciente } from '@/services/pacientes';

const mascaraSUS = (sus: string) => `••• ••• ••• ${sus.slice(-4)}`;
const formatarData = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const CONDICOES: { key: Condicao; label: string }[] = [
  { key: 'HAS', label: 'Hipertensão (HAS)' },
  { key: 'DIABETES', label: 'Diabetes' },
];

function AfericaoItem({ afericao }: { afericao: Afericao }) {
  if (afericao.tipo === 'HAS') {
    const a = afericao as AfericaoHAS;
    const alerta = alertaHAS(a.sistolica, a.diastolica);
    const cores = CORES_ALERTA[alerta.nivel];
    return (
      <View style={styles.afericaoCard}>
        <View style={styles.afericaoHeader}>
          <View style={styles.badgeHAS}><Text style={styles.badgeTextHAS}>HAS</Text></View>
          <Text style={styles.afericaoData}>{formatarData(a.data)}</Text>
        </View>
        <Text style={styles.afericaoValorPrincipal}>{a.sistolica}/{a.diastolica} <Text style={styles.afericaoUnidade}>mmHg</Text></Text>
        {a.bpm && <Text style={styles.afericaoValorSec}>Batimentos: {a.bpm} bpm</Text>}
        <View style={[styles.alertaBox, { backgroundColor: cores.bg, borderColor: cores.border }]}>
          <Text style={[styles.alertaTexto, { color: cores.text }]}>{alerta.texto}</Text>
        </View>
        {a.observacoes ? <Text style={styles.afericaoObs}>{a.observacoes}</Text> : null}
      </View>
    );
  }

  const a = afericao as AfericaoDiabetes;
  const primeirValor = a.jejum ?? a.posPrandial;
  const alerta = primeirValor
    ? alertaGlicemia(primeirValor, a.jejum ? 'jejum' : 'posPrandial')
    : null;
  const cores = alerta ? CORES_ALERTA[alerta.nivel] : null;

  return (
    <View style={styles.afericaoCard}>
      <View style={styles.afericaoHeader}>
        <View style={styles.badgeDiabetes}><Text style={styles.badgeTextDiabetes}>Diabetes</Text></View>
        <Text style={styles.afericaoData}>{formatarData(a.data)}</Text>
      </View>
      {a.jejum && <Text style={styles.afericaoValorSec}>Jejum: <Text style={styles.valorDestaque}>{a.jejum}</Text> mg/dL</Text>}
      {a.prePrandial && <Text style={styles.afericaoValorSec}>Pré-prandial: <Text style={styles.valorDestaque}>{a.prePrandial}</Text> mg/dL</Text>}
      {a.posPrandial && <Text style={styles.afericaoValorSec}>Pós-prandial: <Text style={styles.valorDestaque}>{a.posPrandial}</Text> mg/dL</Text>}
      {a.hba1c && <Text style={styles.afericaoValorSec}>HbA1c: <Text style={styles.valorDestaque}>{a.hba1c}%</Text></Text>}
      {alerta && cores && (
        <View style={[styles.alertaBox, { backgroundColor: cores.bg, borderColor: cores.border }]}>
          <Text style={[styles.alertaTexto, { color: cores.text }]}>{alerta.texto}</Text>
        </View>
      )}
      {a.observacoes ? <Text style={styles.afericaoObs}>{a.observacoes}</Text> : null}
    </View>
  );
}

export default function PacienteDetailScreen() {
  const { sus } = useLocalSearchParams<{ sus: string }>();
  const router = useRouter();
  const { paciente, loading } = usePaciente(sus);
  const { afericoes, loading: loadingAfericoes } = useAfericoes(sus);

  const [modalVisible, setModalVisible] = useState(false);
  const [editNome, setEditNome] = useState('');
  const [editCondicoes, setEditCondicoes] = useState<Condicao[]>([]);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const abrirModal = () => {
    if (!paciente) return;
    setEditNome(paciente.nome);
    setEditCondicoes([...paciente.condicoes]);
    setEditError('');
    setModalVisible(true);
  };

  const toggleCondicao = (key: Condicao) => {
    setEditCondicoes(prev =>
      prev.includes(key) ? prev.filter(c => c !== key) : [...prev, key],
    );
  };

  const handleSalvarEdicao = async () => {
    if (!editNome.trim()) { setEditError('Informe o nome do paciente.'); return; }
    if (editCondicoes.length === 0) { setEditError('Selecione ao menos uma condição.'); return; }

    setSaving(true);
    setEditError('');
    try {
      await atualizarPaciente(sus, editNome.trim(), editCondicoes);
      setModalVisible(false);
    } catch {
      setEditError('Erro ao salvar. Verifique sua conexão.');
    } finally {
      setSaving(false);
    }
  };

  const handleExcluir = () => {
    Alert.alert(
      'Excluir paciente',
      `Tem certeza que deseja excluir ${paciente?.nome}? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirPaciente(sus);
              router.replace('/(app)/dashboard');
            } catch {
              Alert.alert('Erro', 'Não foi possível excluir o paciente. Verifique sua conexão.');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ActivityIndicator style={{ flex: 1 }} color="#00695C" size="large" />
      </SafeAreaView>
    );
  }

  if (!paciente) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Text style={{ padding: 20, color: '#9E9E9E' }}>Paciente não encontrado.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{paciente.nome}</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={abrirModal} hitSlop={8}>
            <Ionicons name="pencil-outline" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleExcluir} hitSlop={8}>
            <Ionicons name="trash-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Text style={styles.infoSUS}>{mascaraSUS(paciente.sus)}</Text>
          <View style={styles.badges}>
            {paciente.condicoes.includes('HAS') && (
              <View style={styles.badgeHAS}><Text style={styles.badgeTextHAS}>HAS</Text></View>
            )}
            {paciente.condicoes.includes('DIABETES') && (
              <View style={styles.badgeDiabetes}><Text style={styles.badgeTextDiabetes}>Diabetes</Text></View>
            )}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Nova aferição</Text>
        <View style={styles.botoesAfericao}>
          {paciente.condicoes.includes('HAS') && (
            <TouchableOpacity
              style={[styles.botaoAfericao, styles.botaoHAS]}
              onPress={() => router.push({ pathname: '/(app)/afericao/has', params: { sus, nome: paciente.nome } })}
            >
              <Ionicons name="heart-outline" size={20} color="#00695C" />
              <Text style={styles.botaoAfericaoTexto}>Aferir Pressão (HAS)</Text>
            </TouchableOpacity>
          )}
          {paciente.condicoes.includes('DIABETES') && (
            <TouchableOpacity
              style={[styles.botaoAfericao, styles.botaoDiabetes]}
              onPress={() => router.push({ pathname: '/(app)/afericao/diabetes', params: { sus, nome: paciente.nome } })}
            >
              <Ionicons name="water-outline" size={20} color="#E65100" />
              <Text style={[styles.botaoAfericaoTexto, { color: '#E65100' }]}>Aferir Glicemia</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>Histórico</Text>

        {loadingAfericoes ? (
          <ActivityIndicator color="#00695C" style={{ marginTop: 16 }} />
        ) : afericoes.length === 0 ? (
          <View style={styles.emptyHistorico}>
            <Ionicons name="document-text-outline" size={36} color="#BDBDBD" />
            <Text style={styles.emptyTexto}>Nenhuma aferição registrada.</Text>
          </View>
        ) : (
          afericoes.map((a, i) => <AfericaoItem key={a.id ?? i} afericao={a} />)
        )}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Editar Paciente</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color="#424242" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Nome Completo</Text>
            <TextInput
              style={styles.modalInput}
              value={editNome}
              onChangeText={setEditNome}
              autoCapitalize="words"
              placeholder="Nome do paciente"
              placeholderTextColor="#BDBDBD"
            />

            <Text style={[styles.modalLabel, { marginTop: 16 }]}>Condições em tratamento</Text>
            {CONDICOES.map(({ key, label }) => {
              const checked = editCondicoes.includes(key);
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

            {editError !== '' && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{editError}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.modalButton, saving && styles.buttonDisabled]}
              onPress={handleSalvarEdicao}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.modalButtonText}>Salvar alterações</Text>
              }
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7F6' },
  header: {
    backgroundColor: '#00695C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff', flex: 1, textAlign: 'center', marginHorizontal: 8 },
  headerActions: { flexDirection: 'row', gap: 16 },
  content: { padding: 16, paddingBottom: 40 },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  infoSUS: { fontSize: 13, color: '#9E9E9E', letterSpacing: 0.5 },
  badges: { flexDirection: 'row', gap: 8 },
  badgeHAS: { backgroundColor: '#E0F2F1', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  badgeTextHAS: { fontSize: 12, fontWeight: '700', color: '#00695C' },
  badgeDiabetes: { backgroundColor: '#FFF3E0', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  badgeTextDiabetes: { fontSize: 12, fontWeight: '700', color: '#E65100' },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#9E9E9E', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  botoesAfericao: { gap: 10, marginBottom: 24 },
  botaoAfericao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  botaoHAS: { borderColor: '#A5D6A7' },
  botaoDiabetes: { borderColor: '#FFCC80' },
  botaoAfericaoTexto: { fontSize: 15, fontWeight: '600', color: '#00695C' },
  afericaoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  afericaoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  afericaoData: { fontSize: 11, color: '#BDBDBD' },
  afericaoValorPrincipal: { fontSize: 22, fontWeight: '800', color: '#1A1A1A' },
  afericaoUnidade: { fontSize: 13, fontWeight: '400', color: '#9E9E9E' },
  afericaoValorSec: { fontSize: 14, color: '#424242' },
  valorDestaque: { fontWeight: '700', color: '#1A1A1A' },
  alertaBox: { borderRadius: 8, padding: 8, borderWidth: 1, marginTop: 4 },
  alertaTexto: { fontSize: 12, fontWeight: '600' },
  afericaoObs: { fontSize: 12, color: '#9E9E9E', fontStyle: 'italic', marginTop: 2 },
  emptyHistorico: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyTexto: { fontSize: 14, color: '#BDBDBD' },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  modalLabel: { fontSize: 13, fontWeight: '600', color: '#424242', marginBottom: 8 },
  modalInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1A1A1A',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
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
  checkboxChecked: { backgroundColor: '#00695C', borderColor: '#00695C' },
  checkboxLabel: { fontSize: 15, color: '#1A1A1A', fontWeight: '500' },
  errorBox: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginTop: 8 },
  errorText: { color: '#C62828', fontSize: 13 },
  modalButton: {
    backgroundColor: '#00695C',
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: { opacity: 0.7 },
  modalButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
