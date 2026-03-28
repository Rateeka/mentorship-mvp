import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCAT68PVcgE-ksc3slamFARD0eTHTZ-ato",
  authDomain: "mentorship-mvp.firebaseapp.com",
  databaseURL: "https://mentorship-mvp-default-rtdb.firebaseio.com",
  projectId: "mentorship-mvp",
  storageBucket: "mentorship-mvp.firebasestorage.app",
  messagingSenderId: "484035341368",
  appId: "1:484035341368:web:604cba992dc633b97b8acd",
  measurementId: "G-KQ9HH8238K"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
