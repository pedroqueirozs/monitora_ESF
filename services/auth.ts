import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { auth } from './firebase';

export const login = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const registerWithName = async (nome: string, email: string, password: string) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: nome });
  return credential;
};

export const logout = () => signOut(auth);
