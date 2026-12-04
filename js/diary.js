import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { db } from "./firebase.js";

function userCollection(userId, name) {
  return collection(db, "users", userId, name);
}

export async function saveWord(userId, wordId, wordData = null) {
  const data = { wordId, savedAt: serverTimestamp() };

  if (wordData) data.word = wordData;

  await setDoc(
    doc(userCollection(userId, "savedWords"), wordId),
    data
  );
}

export async function removeWord(userId, wordId) {
  await deleteDoc(
    doc(userCollection(userId, "savedWords"), wordId)
  );
}

export async function getSavedWords(userId) {
  const snapshot = await getDocs(
    userCollection(userId, "savedWords")
  );

  return snapshot.docs.map(document => document.id);
}

export async function getSavedCustomWords(userId) {
  const snapshot = await getDocs(
    userCollection(userId, "savedWords")
  );

  return snapshot.docs
    .map(document => document.data().word)
    .filter(Boolean);
}

export async function createEntry(userId, title, text, wordId = null) {
  const entryRef = doc(userCollection(userId, "diaryEntries"));

  await setDoc(entryRef, {
    title,
    text,
    wordId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return entryRef.id;
}

export async function updateEntry(userId, entryId, title, text) {
  await updateDoc(
    doc(userCollection(userId, "diaryEntries"), entryId),
    {
      title,
      text,
      updatedAt: serverTimestamp()
    }
  );
}

export async function getEntries(userId) {
  const snapshot = await getDocs(
    userCollection(userId, "diaryEntries")
  );

  return snapshot.docs.map(document => ({
    id: document.id,
    ...document.data()
  }));
}

export async function deleteEntry(userId, entryId) {
  await deleteDoc(
    doc(userCollection(userId, "diaryEntries"), entryId)
  );
}
