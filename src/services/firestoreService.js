import { db } from '../firebase';
import { collection, query, where, getDocs, doc, getDoc, addDoc, updateDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';

export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const getLessons = async () => {
  const snap = await getDocs(collection(db, 'lessons'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => a.dayNumber - b.dayNumber);
};

export const getLessonByDay = async (day) => {
  const q = query(collection(db, 'lessons'), where('dayNumber', '==', parseInt(day)));
  const snap = await getDocs(q);
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
};

export const getUserSubmissions = async (userId) => {
  const q = query(collection(db, 'submissions'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => b.dayNumber - a.dayNumber);
};

export const submitAssignment = async (userId, dayNumber, fileURL) => {
  const q = query(collection(db, 'submissions'), where('userId', '==', userId), where('dayNumber', '==', dayNumber));
  const snap = await getDocs(q);
  if (!snap.empty) throw new Error('Submission already exists for today.');
  
  await addDoc(collection(db, 'submissions'), {
    userId, dayNumber, fileURL, timestamp: serverTimestamp()
  });
  
  // Reward progress
  await updateDoc(doc(db, 'users', userId), { progressDay: dayNumber + 1 });
};

export const submitFinalProject = async (userId, userName, fileURL) => {
  await addDoc(collection(db, 'finalProjects'), {
    userId, userName, fileURL, certifiedStatus: false, timestamp: serverTimestamp()
  });
};

export const getFinalSubmissions = async () => {
  const snap = await getDocs(collection(db, 'finalProjects'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const certifyUser = async (projectId, userId) => {
  await updateDoc(doc(db, 'finalProjects', projectId), { certifiedStatus: true });
  await updateDoc(doc(db, 'users', userId), { certified: true });
};
