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
import { atualizarAfericao, excluirAfericao } from '@/services/afericoes';

const mascaraSUS = (sus: string) => `••• ••• ••• ${sus.slice(-4)}`;
const formatarData = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const CONDICOES: { key: Condicao; label: string }[] = [
  { key: 'HAS', label: 'Hipertensão (HAS)' },
  { key: 'DIABETES', label: 'Diabetes' },
];

function AfericaoItem({
  afericao,
  onEdit,
  onDelete,
}: {
  afericao: Afericao;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isHAS = afericao.tipo === 'HAS';
  const a = afericao as AfericaoHAS & AfericaoDiabetes;

  const alerta = isHAS
    ? alertaHAS(a.sistolica, a.diastolica)
    : (a.jejum ?? a.posPrandial)
      ? alertaGlicemia(a.jejum ?? a.posPrandial!, a.jejum ? 'jejum' : 'posPrandial')
      : null;
  const cores = alerta ? CORES_ALERTA[alerta.nivel] : null;

  return (
    <View style={styles.afericaoCard}>
      <View style={styles.afericaoHeader}>
        <View style={isHAS ? styles.badgeHAS : styles.badgeDiabetes}>
          <Text style={isHAS ? styles.badgeTextHAS : styles.badgeTextDiabetes}>
            {isHAS ? 'HAS' : 'Diabetes'}
          </Text>
        </View>
        <Text style={styles.afericaoData}>{formatarData(a.data)}</Text>
        <View style={styles.afericaoAcoes}>
          <TouchableOpacity onPress={onEdit} hitSlop={8}>
            <Ionicons name="pencil-outline" size={16} color="#9E9E9E" />
          </TouchableOpacity>
          <TouchableOpacity onPress={onDelete} hitSlop={8}>
            <Ionicons name="trash-outline" size={16} color="#9E9E9E" />
          </TouchableOpacity>
        </View>
      </View>

      {isHAS ? (
        <>
          <Text style={styles.afericaoValorPrincipal}>
            {a.sistolica}/{a.diastolica} <Text style={styles.afericaoUnidade}>mmHg</Text>
          </Text>
          {a.bpm && <Text style={styles.afericaoValorSec}>Batimentos: {a.bpm} bpm</Text>}
        </>
      ) : (
        <>
          {a.jejum && <Text style={styles.afericaoValorSec}>Jejum: <Text style={styles.valorDestaque}>{a.jejum}</Text> mg/dL</Text>}
          {a.prePrandial && <Text style={styles.afericaoValorSec}>Pré-prandial: <Text style={styles.valorDestaque}>{a.prePrandial}</Text> mg/dL</Text>}
          {a.posPrandial && <Text style={styles.afericaoValorSec}>Pós-prandial: <Text style={styles.valorDestaque}>{a.posPrandial}</Text> mg/dL</Text>}
          {a.hba1c && <Text style={styles.afericaoValorSec}>HbA1c: <Text style={styles.valorDestaque}>{a.hba1c}%</Text></Text>}
        </>
      )}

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

  // Estado do modal de edição do paciente
  const [modalPaciente, setModalPaciente] = useState(false);
  const [editNome, setEditNome] = useState('');
  const [editCondicoes, setEditCondicoes] = useState<Condicao[]>([]);
  const [savingPaciente, setSavingPaciente] = useState(false);
  const [erroPaciente, setErroPaciente] = useState('');

  // Estado do modal de edição de aferição
  const [afericaoEmEdicao, setAfericaoEmEdicao] = useState<Afericao | null>(null);
  const [editSistolica, setEditSistolica] = useState('');
  const [editDiastolica, setEditDiastolica] = useState('');
  const [editBpm, setEditBpm] = useState('');
  const [editJejum, setEditJejum] = useState('');
  const [editPrePrandial, setEditPrePrandial] = useState('');
  const [editPosPrandial, setEditPosPrandial] = useState('');
  const [editHba1c, setEditHba1c] = useState('');
  const [editObs, setEditObs] = useState('');
  const [savingAfericao, setSavingAfericao] = useState(false);
  const [erroAfericao, setErroAfericao] = useState('');

  const abrirModalPaciente = () => {
    if (!paciente) return;
    setEditNome(paciente.nome);
    setEditCondicoes([...paciente.condicoes]);
    setErroPaciente('');
    setModalPaciente(true);
  };

  const toggleCondicao = (key: Condicao) => {
    setEditCondicoes(prev =>
      prev.includes(key) ? prev.filter(c => c !== key) : [...prev, key],
    );
  };

  const handleSalvarPaciente = async () => {
    if (!editNome.trim()) { setErroPaciente('Informe o nome do paciente.'); return; }
    if (editCondicoes.length === 0) { setErroPaciente('Selecione ao menos uma condição.'); return; }
    setSavingPaciente(true);
    setErroPaciente('');
    try {
      await atualizarPaciente(sus, editNome.trim(), editCondicoes);
      setModalPaciente(false);
    } catch {
      setErroPaciente('Erro ao salvar. Verifique sua conexão.');
    } finally {
      setSavingPaciente(false);
    }
  };

  const handleExcluirPaciente = () => {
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

  const abrirEdicaoAfericao = (afericao: Afericao) => {
    setErroAfericao('');
    if (afericao.tipo === 'HAS') {
      const a = afericao as AfericaoHAS;
      setEditSistolica(String(a.sistolica));
      setEditDiastolica(String(a.diastolica));
      setEditBpm(a.bpm ? String(a.bpm) : '');
    } else {
      const a = afericao as AfericaoDiabetes;
      setEditJejum(a.jejum ? String(a.jejum) : '');
      setEditPrePrandial(a.prePrandial ? String(a.prePrandial) : '');
      setEditPosPrandial(a.posPrandial ? String(a.posPrandial) : '');
      setEditHba1c(a.hba1c ? String(a.hba1c) : '');
    }
    setEditObs(afericao.observacoes ?? '');
    setAfericaoEmEdicao(afericao);
  };

  const handleSalvarAfericao = async () => {
    if (!afericaoEmEdicao?.id) return;

    const validar = (val: string, min: number, max: number, nome: string) => {
      if (!val) return true;
      const n = parseFloat(val);
      if (isNaN(n) || n < min || n > max) { setErroAfericao(`${nome} deve estar entre ${min} e ${max}.`); return false; }
      return true;
    };

    let dados: Parameters<typeof atualizarAfericao>[2] = {};

    if (afericaoEmEdicao.tipo === 'HAS') {
      if (!editSistolica || !editDiastolica) { setErroAfericao('Sistólica e diastólica são obrigatórias.'); return; }
      if (!validar(editSistolica, 50, 300, 'Sistólica')) return;
      if (!validar(editDiastolica, 30, 200, 'Diastólica')) return;
      if (!validar(editBpm, 30, 200, 'Batimentos')) return;
      dados = {
        sistolica: parseFloat(editSistolica),
        diastolica: parseFloat(editDiastolica),
        ...(editBpm ? { bpm: parseFloat(editBpm) } : { bpm: null }),
        observacoes: editObs.trim() || null,
      } as Parameters<typeof atualizarAfericao>[2];
    } else {
      const temAlgum = editJejum || editPrePrandial || editPosPrandial || editHba1c;
      if (!temAlgum) { setErroAfericao('Informe ao menos um valor de glicemia.'); return; }
      if (!validar(editJejum, 30, 600, 'Glicemia em jejum')) return;
      if (!validar(editPrePrandial, 30, 600, 'Glicemia pré-prandial')) return;
      if (!validar(editPosPrandial, 30, 600, 'Glicemia pós-prandial')) return;
      if (!validar(editHba1c, 3, 20, 'HbA1c')) return;
      dados = {
        ...(editJejum ? { jejum: parseFloat(editJejum) } : { jejum: null }),
        ...(editPrePrandial ? { prePrandial: parseFloat(editPrePrandial) } : { prePrandial: null }),
        ...(editPosPrandial ? { posPrandial: parseFloat(editPosPrandial) } : { posPrandial: null }),
        ...(editHba1c ? { hba1c: parseFloat(editHba1c) } : { hba1c: null }),
        observacoes: editObs.trim() || null,
      } as Parameters<typeof atualizarAfericao>[2];
    }

    setSavingAfericao(true);
    setErroAfericao('');
    try {
      await atualizarAfericao(sus, afericaoEmEdicao.id, dados);
      setAfericaoEmEdicao(null);
    } catch {
      setErroAfericao('Erro ao salvar. Verifique sua conexão.');
    } finally {
      setSavingAfericao(false);
    }
  };

  const handleExcluirAfericao = (afericao: Afericao) => {
    Alert.alert(
      'Excluir aferição',
      'Tem certeza que deseja excluir esta aferição? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirAfericao(sus, afericao.id!);
            } catch {
              Alert.alert('Erro', 'Não foi possível excluir a aferição.');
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
          <TouchableOpacity onPress={abrirModalPaciente} hitSlop={8}>
            <Ionicons name="pencil-outline" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleExcluirPaciente} hitSlop={8}>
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
          afericoes.map((a, i) => (
            <AfericaoItem
              key={a.id ?? i}
              afericao={a}
              onEdit={() => abrirEdicaoAfericao(a)}
              onDelete={() => handleExcluirAfericao(a)}
            />
          ))
        )}
      </ScrollView>

      {/* Modal edição do paciente */}
      <Modal visible={modalPaciente} animationType="slide" transparent onRequestClose={() => setModalPaciente(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Editar Paciente</Text>
              <TouchableOpacity onPress={() => setModalPaciente(false)} hitSlop={8}>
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
                <TouchableOpacity key={key} style={styles.checkboxRow} onPress={() => toggleCondicao(key)} activeOpacity={0.7}>
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                  <Text style={styles.checkboxLabel}>{label}</Text>
                </TouchableOpacity>
              );
            })}

            {erroPaciente !== '' && <View style={styles.errorBox}><Text style={styles.errorText}>{erroPaciente}</Text></View>}

            <TouchableOpacity style={[styles.modalButton, savingPaciente && styles.buttonDisabled]} onPress={handleSalvarPaciente} disabled={savingPaciente}>
              {savingPaciente ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalButtonText}>Salvar alterações</Text>}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal edição de aferição */}
      <Modal visible={!!afericaoEmEdicao} animationType="slide" transparent onRequestClose={() => setAfericaoEmEdicao(null)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.modalSheetScroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Editar {afericaoEmEdicao?.tipo === 'HAS' ? 'Aferição HAS' : 'Aferição Diabetes'}
              </Text>
              <TouchableOpacity onPress={() => setAfericaoEmEdicao(null)} hitSlop={8}>
                <Ionicons name="close" size={24} color="#424242" />
              </TouchableOpacity>
            </View>

            {afericaoEmEdicao?.tipo === 'HAS' ? (
              <>
                <View style={styles.pressaoRow}>
                  <View style={styles.pressaoField}>
                    <Text style={styles.modalLabel}>Sistólica (mmHg)</Text>
                    <TextInput style={styles.modalInput} value={editSistolica} onChangeText={setEditSistolica} keyboardType="numeric" placeholder="120" placeholderTextColor="#BDBDBD" />
                  </View>
                  <Text style={styles.pressaoSep}>/</Text>
                  <View style={styles.pressaoField}>
                    <Text style={styles.modalLabel}>Diastólica (mmHg)</Text>
                    <TextInput style={styles.modalInput} value={editDiastolica} onChangeText={setEditDiastolica} keyboardType="numeric" placeholder="80" placeholderTextColor="#BDBDBD" />
                  </View>
                </View>
                <Text style={[styles.modalLabel, { marginTop: 12 }]}>Batimentos (bpm) — opcional</Text>
                <TextInput style={styles.modalInput} value={editBpm} onChangeText={setEditBpm} keyboardType="numeric" placeholder="72" placeholderTextColor="#BDBDBD" />
              </>
            ) : (
              <>
                <Text style={styles.modalHint}>Preencha ao menos um campo de glicemia.</Text>
                {[
                  { label: 'Glicemia em jejum (mg/dL)', value: editJejum, set: setEditJejum, placeholder: '90' },
                  { label: 'Glicemia pré-prandial (mg/dL)', value: editPrePrandial, set: setEditPrePrandial, placeholder: '110' },
                  { label: 'Glicemia pós-prandial (mg/dL)', value: editPosPrandial, set: setEditPosPrandial, placeholder: '140' },
                  { label: 'HbA1c (%)', value: editHba1c, set: setEditHba1c, placeholder: '5.7' },
                ].map(({ label, value, set, placeholder }) => (
                  <View key={label}>
                    <Text style={styles.modalLabel}>{label}</Text>
                    <TextInput style={[styles.modalInput, { marginBottom: 12 }]} value={value} onChangeText={set} keyboardType="numeric" placeholder={placeholder} placeholderTextColor="#BDBDBD" />
                  </View>
                ))}
              </>
            )}

            <Text style={[styles.modalLabel, { marginTop: 12 }]}>Observações</Text>
            <TextInput
              style={[styles.modalInput, styles.obsInput]}
              value={editObs}
              onChangeText={setEditObs}
              multiline
              numberOfLines={3}
              placeholder="Anotações sobre a aferição..."
              placeholderTextColor="#BDBDBD"
              textAlignVertical="top"
            />

            {erroAfericao !== '' && <View style={styles.errorBox}><Text style={styles.errorText}>{erroAfericao}</Text></View>}

            <TouchableOpacity style={[styles.modalButton, savingAfericao && styles.buttonDisabled]} onPress={handleSalvarAfericao} disabled={savingAfericao}>
              {savingAfericao ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalButtonText}>Salvar alterações</Text>}
            </TouchableOpacity>
          </ScrollView>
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
  afericaoHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 8 },
  afericaoData: { flex: 1, fontSize: 11, color: '#BDBDBD' },
  afericaoAcoes: { flexDirection: 'row', gap: 12 },
  afericaoValorPrincipal: { fontSize: 22, fontWeight: '800', color: '#1A1A1A' },
  afericaoUnidade: { fontSize: 13, fontWeight: '400', color: '#9E9E9E' },
  afericaoValorSec: { fontSize: 14, color: '#424242' },
  valorDestaque: { fontWeight: '700', color: '#1A1A1A' },
  alertaBox: { borderRadius: 8, padding: 8, borderWidth: 1, marginTop: 4 },
  alertaTexto: { fontSize: 12, fontWeight: '600' },
  afericaoObs: { fontSize: 12, color: '#9E9E9E', fontStyle: 'italic', marginTop: 2 },
  emptyHistorico: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyTexto: { fontSize: 14, color: '#BDBDBD' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalSheetScroll: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  modalLabel: { fontSize: 13, fontWeight: '600', color: '#424242', marginBottom: 8 },
  modalHint: { fontSize: 13, color: '#9E9E9E', marginBottom: 16 },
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
  obsInput: { minHeight: 80, textAlignVertical: 'top' },
  pressaoRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  pressaoField: { flex: 1 },
  pressaoSep: { fontSize: 28, fontWeight: '300', color: '#9E9E9E', paddingBottom: 10 },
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
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#BDBDBD', marginRight: 12, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  checkboxChecked: { backgroundColor: '#00695C', borderColor: '#00695C' },
  checkboxLabel: { fontSize: 15, color: '#1A1A1A', fontWeight: '500' },
  errorBox: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginTop: 8 },
  errorText: { color: '#C62828', fontSize: 13 },
  modalButton: { backgroundColor: '#00695C', borderRadius: 12, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  buttonDisabled: { opacity: 0.7 },
  modalButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
