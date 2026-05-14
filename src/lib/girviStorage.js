import { STORAGE_KEY } from "./girviUtils";
import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export async function cloudLoad() {
  try {
    const docRef = doc(db, "ledger", "data");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data().items || [];
    }
  } catch (error) {
    console.error("Error loading from Firestore:", error);
  }

  // Fallback to localStorage
  try {
    const raw = window.localStorage?.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function cloudSave(data) {
  try {
    const docRef = doc(db, "ledger", "data");
    await setDoc(docRef, { items: data });
  } catch (error) {
    console.error("Error saving to Firestore:", error);
    // Fallback to localStorage
    const json = JSON.stringify(data);
    window.localStorage?.setItem(STORAGE_KEY, json);
  }
}
