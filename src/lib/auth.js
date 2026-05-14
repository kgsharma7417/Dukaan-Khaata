import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { app } from "./firebase";

// Ensures a single Auth instance
const auth = getAuth(app);

// Usage: authListen((user) => { ... })
// Returns an unsubscribe function.
export function authListen(cb) {
  return onAuthStateChanged(auth, (u) => {
    // Normalize null/undefined for UI layer
    cb(u || null);
  });
}

export async function loginWithEmail(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function registerWithEmail(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}
