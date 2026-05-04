import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { logout } from '@/services/auth';
import { useAuth } from '@/context/AuthContext';
import { usePacientes } from '@/hooks/use-pacientes';
import { PacienteCard } from '@/components/PacienteCard';

export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { pacientes, loading } = usePacientes();
  const [busca, setBusca] = useState('');

  const pacientesFiltrados = pacientes.filter(p =>
    p.nome.toLowerCase().includes(busca.toLowerCase()) || p.sus.includes(busca),
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {user?.displayName ?? user?.email}</Text>
          <Text style={styles.title}>Pacientes</Text>
        </View>
        <TouchableOpacity onPress={() => logout()} style={styles.logoutBtn} hitSlop={8}>
          <Ionicons name="log-out-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color="#9E9E9E" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome ou SUS..."
          placeholderTextColor="#BDBDBD"
          value={busca}
          onChangeText={setBusca}
        />
        {busca !== '' && (
          <TouchableOpacity onPress={() => setBusca('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color="#BDBDBD" />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color="#00695C" size="large" />
      ) : (
        <FlatList
          data={pacientesFiltrados}
          keyExtractor={p => p.sus}
          renderItem={({ item }) => (
            <PacienteCard
              paciente={item}
              onPress={() => router.push({ pathname: '/(app)/paciente/[sus]', params: { sus: item.sus, nome: item.nome } })}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={52} color="#BDBDBD" />
              <Text style={styles.emptyTitle}>
                {busca ? 'Nenhum resultado' : 'Nenhum paciente'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {busca
                  ? 'Tente buscar por outro nome ou número do SUS'
                  : 'Toque no botão + para cadastrar o primeiro paciente'}
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(app)/identificar')}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F6',
  },
  header: {
    backgroundColor: '#00695C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },
  logoutBtn: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: -14,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A1A',
  },
  loader: {
    flex: 1,
    alignSelf: 'center',
  },
  list: {
    paddingTop: 16,
    paddingBottom: 100,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#9E9E9E',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#BDBDBD',
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#00695C',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00695C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
});
