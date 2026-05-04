import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Condicoes = {
  hipertensao: boolean;
  diabetes: boolean;
};

export default function LoginScreen() {
  const [nome, setNome] = useState('');
  const [sus, setSus] = useState('');
  const [condicoes, setCondicoes] = useState<Condicoes>({
    hipertensao: false,
    diabetes: false,
  });

  const toggleCondicao = (key: keyof Condicoes) => {
    setCondicoes(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAbrirFormularios = () => {
    // navegação para os formulários
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>SISTEMA DE APOIO À COLETA DE DADOS PARA ESF</Text>

        <Text style={styles.label}>Nome Completo:</Text>
        <TextInput
          style={styles.input}
          value={nome}
          onChangeText={setNome}
          placeholder=""
        />

        <Text style={styles.label}>Número do SUS:</Text>
        <TextInput
          style={styles.input}
          value={sus}
          onChangeText={setSus}
          keyboardType="numeric"
          placeholder=""
        />

        <Text style={styles.sectionTitle}>Você está em tratamento de:</Text>

        <TouchableOpacity style={styles.checkboxRow} onPress={() => toggleCondicao('hipertensao')}>
          <View style={styles.checkbox}>
            {condicoes.hipertensao && <View style={styles.checkboxMark} />}
          </View>
          <Text style={styles.checkboxLabel}>Hipertensão (HAS)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.checkboxRow} onPress={() => toggleCondicao('diabetes')}>
          <View style={styles.checkbox}>
            {condicoes.diabetes && <View style={styles.checkboxMark} />}
          </View>
          <Text style={styles.checkboxLabel}>Diabetes</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleAbrirFormularios}>
          <Text style={styles.buttonText}>Abrir Formulários</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 4,
    height: 42,
    paddingHorizontal: 10,
    marginBottom: 16,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 8,
    marginBottom: 14,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    borderColor: '#555',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxMark: {
    width: 10,
    height: 10,
    backgroundColor: '#333',
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#333',
  },
  button: {
    backgroundColor: '#1565C0',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 20,
    marginBottom: 40,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    fontSize: 11,
    color: '#555',
    textTransform: 'uppercase',
    lineHeight: 16,
  },
});
