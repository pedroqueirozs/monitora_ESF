import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/services/firebase';
import { useAuth } from '@/context/AuthContext';
import { Paciente } from '@/types/paciente';

export function usePacientes() {
  const { user } = useAuth();
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'pacientes'),
      where('agenteCriadorId', '==', user.uid),
    );
    const unsubscribe = onSnapshot(
      q,
      snap => {
        const lista = snap.docs
          .map(d => d.data() as Paciente)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        setPacientes(lista);
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsubscribe;
  }, [user]);

  return { pacientes, loading };
}
