import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Paciente } from '@/types/paciente';

type Props = {
  paciente: Paciente;
  onPress: () => void;
};

const mascaraSUS = (sus: string) => `••• ••• ••• ${sus.slice(-4)}`;

const formatarData = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export function PacienteCard({ paciente, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.nome} numberOfLines={1}>{paciente.nome}</Text>
          <Text style={styles.sus}>{mascaraSUS(paciente.sus)}</Text>
          <View style={styles.badges}>
            {paciente.condicoes.includes('HAS') && (
              <View style={[styles.badge, styles.badgeHAS]}>
                <Text style={[styles.badgeText, styles.badgeTextHAS]}>HAS</Text>
              </View>
            )}
            {paciente.condicoes.includes('DIABETES') && (
              <View style={[styles.badge, styles.badgeDiabetes]}>
                <Text style={[styles.badgeText, styles.badgeTextDiabetes]}>Diabetes</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.right}>
          <Text style={styles.data}>{formatarData(paciente.updatedAt)}</Text>
          <Ionicons name="chevron-forward" size={18} color="#BDBDBD" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  nome: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  sus: {
    fontSize: 12,
    color: '#9E9E9E',
    letterSpacing: 0.5,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeHAS: {
    backgroundColor: '#E0F2F1',
  },
  badgeDiabetes: {
    backgroundColor: '#FFF3E0',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeTextHAS: {
    color: '#00695C',
  },
  badgeTextDiabetes: {
    color: '#E65100',
  },
  right: {
    alignItems: 'flex-end',
    gap: 8,
    marginLeft: 12,
  },
  data: {
    fontSize: 11,
    color: '#BDBDBD',
  },
});
