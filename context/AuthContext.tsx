import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/services/firebase';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  reloadUser: () => void;
};

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, reloadUser: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser ? { ...firebaseUser } as User : null);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const reloadUser = () => {
    if (auth.currentUser) setUser({ ...auth.currentUser } as User);
  };

  return (
    <AuthContext.Provider value={{ user, loading, reloadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
