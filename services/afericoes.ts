import { collection, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Afericao } from '@/types/afericao';

export const salvarAfericao = (sus: string, dados: Omit<Afericao, 'id'>) =>
  addDoc(collection(db, 'pacientes', sus, 'aferições'), dados);
