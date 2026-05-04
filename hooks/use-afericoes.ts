import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/services/firebase';
import { Afericao } from '@/types/afericao';

export function useAfericoes(sus: string) {
  const [afericoes, setAfericoes] = useState<Afericao[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sus) return;
    const q = query(
      collection(db, 'pacientes', sus, 'aferições'),
      orderBy('data', 'desc'),
    );
    const unsubscribe = onSnapshot(
      q,
      snap => {
        setAfericoes(snap.docs.map(d => ({ id: d.id, ...d.data() } as Afericao)));
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsubscribe;
  }, [sus]);

  return { afericoes, loading };
}
