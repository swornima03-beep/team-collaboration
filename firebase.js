import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
         signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, addDoc, collection,
         serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "PASTE_HERE",
  authDomain: "PASTE_HERE",
  projectId: "PASTE_HERE",
  appId: "PASTE_HERE"
});

export const auth = getAuth(app);
export const db = getFirestore(app);

export async function signUp(email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, "users", cred.user.uid), { email, role: "user" });
  await logActivity("Signed up", email);
}

export async function logIn(email, password) {
  await signInWithEmailAndPassword(auth, email, password);
  await logActivity("Logged in", email);
}

export const logOut = () => signOut(auth);

export async function logActivity(type, email) {
  await addDoc(collection(db, "activity"), { type, email, time: serverTimestamp() });
}

export async function getRole(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data().role : "user";
}

export { onAuthStateChanged };
