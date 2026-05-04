import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/services/firebase';
import { Paciente } from '@/types/paciente';

export function usePaciente(sus: string) {
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sus) return;
    const unsubscribe = onSnapshot(
      doc(db, 'pacientes', sus),
      snap => {
        setPaciente(snap.exists() ? (snap.data() as Paciente) : null);
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsubscribe;
  }, [sus]);

  return { paciente, loading };
}
