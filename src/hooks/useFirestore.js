// src/hooks/useFirestore.js
import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  doc,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

// ── Get single document ──────────────────────────────────────────
export function useDocument(collectionName, docId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!docId) { setLoading(false); return; }
    const ref = doc(db, collectionName, docId);
    const unsub = onSnapshot(ref, (snap) => {
      setData(snap.exists() ? { id: snap.id, ...snap.data() } : null);
      setLoading(false);
    });
    return unsub;
  }, [collectionName, docId]);

  return { data, loading };
}

// ── Get collection with optional constraints ─────────────────────
export function useCollection(collectionName, constraints = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ref = collection(db, collectionName);
    const q = constraints.length ? query(ref, ...constraints) : ref;
    const unsub = onSnapshot(q, (snap) => {
      setData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName]);

  return { data, loading };
}

// ── Firestore helpers ────────────────────────────────────────────
export const firestoreHelpers = {
  add: (col, data) =>
    addDoc(collection(db, col), { ...data, createdAt: serverTimestamp() }),

  set: (col, id, data) =>
    setDoc(doc(db, col, id), { ...data, updatedAt: serverTimestamp() }),

  update: (col, id, data) =>
    updateDoc(doc(db, col, id), { ...data, updatedAt: serverTimestamp() }),

  delete: (col, id) => deleteDoc(doc(db, col, id)),

  getOne: async (col, id) => {
    const snap = await getDoc(doc(db, col, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  getAll: async (col, constraints = []) => {
    const ref = collection(db, col);
    const q = constraints.length ? query(ref, ...constraints) : ref;
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },
};

export { where, orderBy, serverTimestamp };
