import { doc, setDoc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Paciente, Condicao } from '@/types/paciente';

type SalvarPacienteParams = {
  nome: string;
  sus: string;
  condicoes: Condicao[];
  agenteId: string;
};

export const salvarPaciente = async ({ nome, sus, condicoes, agenteId }: SalvarPacienteParams) => {
  const ref = doc(db, 'pacientes', sus);
  const snap = await getDoc(ref);
  const now = new Date().toISOString();

  if (snap.exists()) {
    await setDoc(ref, { condicoes, updatedAt: now }, { merge: true });
  } else {
    const paciente: Paciente = { sus, nome, condicoes, agenteCriadorId: agenteId, criadoEm: now, updatedAt: now };
    await setDoc(ref, paciente);
  }
};

export const atualizarPaciente = async (sus: string, nome: string, condicoes: Condicao[]) => {
  const ref = doc(db, 'pacientes', sus);
  await updateDoc(ref, { nome, condicoes, updatedAt: new Date().toISOString() });
};

export const excluirPaciente = async (sus: string) => {
  await deleteDoc(doc(db, 'pacientes', sus));
};
