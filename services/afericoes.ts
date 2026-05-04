import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Afericao } from '@/types/afericao';

export const salvarAfericao = (sus: string, dados: Omit<Afericao, 'id'>) =>
  addDoc(collection(db, 'pacientes', sus, 'aferições'), dados);

export const atualizarAfericao = (sus: string, id: string, dados: Partial<Omit<Afericao, 'id' | 'tipo' | 'pacienteSus' | 'agenteId'>>) =>
  updateDoc(doc(db, 'pacientes', sus, 'aferições', id), dados);

export const excluirAfericao = (sus: string, id: string) =>
  deleteDoc(doc(db, 'pacientes', sus, 'aferições', id));
