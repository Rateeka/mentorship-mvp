import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from 'firebase/auth';
import { setDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

export const signUpUser = async (email, password, name) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  
  await setDoc(doc(db, 'users', cred.user.uid), {
    name, 
    email,
    batch: "default",
    startDate: serverTimestamp(),
    progressDay: 1,
    certified: false,
    isAdmin: false,
    createdAt: serverTimestamp()
  });
  return cred.user;
};

export const loginUser = (email, password) => signInWithEmailAndPassword(auth, email, password);

export const loginWithGoogle = async () => {
  const res = await signInWithPopup(auth, googleProvider);
  const snap = await getDoc(doc(db, 'users', res.user.uid));
  
  if (!snap.exists()) {
    await setDoc(doc(db, 'users', res.user.uid), {
      name: res.user.displayName, 
      email: res.user.email,
      batch: "default",
      startDate: serverTimestamp(),
      progressDay: 1, 
      certified: false, 
      isAdmin: false, 
      createdAt: serverTimestamp()
    });
  }
  return res.user;
};

export const logoutUser = () => signOut(auth);
