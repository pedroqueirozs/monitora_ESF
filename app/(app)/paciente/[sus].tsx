import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePaciente } from '@/hooks/use-paciente';
import { useAfericoes } from '@/hooks/use-afericoes';
import { Afericao, AfericaoHAS, AfericaoDiabetes } from '@/types/afericao';
import { alertaHAS, alertaGlicemia, CORES_ALERTA } from '@/constants/alertas';

const mascaraSUS = (sus: string) => `••• ••• ••• ${sus.slice(-4)}`;
const formatarData = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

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
        <View style={{ width: 24 }} />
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
});
