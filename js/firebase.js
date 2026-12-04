
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore
} from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBPDRZm2KrSfvGzptTiHzl1NXMp1M1lO1U",
  authDomain: "logos-ba67d.firebaseapp.com",
  projectId: "logos-ba67d",
  storageBucket: "logos-ba67d.firebasestorage.app",
  messagingSenderId: "847537896321",
  appId: "1:847537896321:web:cf7232cf1a9c814a560680"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Authenticate visitors anonymously
export async function initializeUser() {
  if (auth.currentUser) {
    return auth.currentUser;
  }

  const result = await signInAnonymously(auth);
  return result.user;
}

// Listen for authentication changes
export function listenToUser(callback) {
  return onAuthStateChanged(auth, callback);
}
