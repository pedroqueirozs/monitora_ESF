import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/services/firebase';
import { Paciente } from '@/types/paciente';

export function usePacientes() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'pacientes'), orderBy('updatedAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      snap => {
        setPacientes(snap.docs.map(d => d.data() as Paciente));
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsubscribe;
  }, []);

  return { pacientes, loading };
}
