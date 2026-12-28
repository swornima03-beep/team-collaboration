// Firebase setup for Douceur: Authentication (login) + Firestore (database).
// Every page that needs login/orders imports from this one file.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
         signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, addDoc, collection, getDocs, deleteDoc,
         updateDoc, onSnapshot, query, orderBy, limit,
         serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyC8i0Qvq_3f94rjUIeybZifxYFN5TGCRHw",
  authDomain: "douceur-c9902.firebaseapp.com",
  projectId: "douceur-c9902",
  storageBucket: "douceur-c9902.firebasestorage.app",
  messagingSenderId: "394302278794",
  appId: "1:394302278794:web:f6d60dd4ec6829ced67173",
  measurementId: "G-NY68SFSY1G"
});

export const auth = getAuth(app); // keeps the user logged in (saved per browser, but the ACCOUNT lives on Firebase)
export const db = getFirestore(app);

// ---------- Accounts ----------
export async function signUp(email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  // role is always "user" here. To make someone an admin, change their role by hand in the Firebase console.
  await setDoc(doc(db, "users", cred.user.uid), { email, role: "user", createdAt: serverTimestamp() });
  await logActivity("Signed up", email);
}

export async function logIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  // Repair: an account can exist in Authentication without a users document. Create it if it is missing.
  try {
    const ref = doc(db, "users", cred.user.uid);
    if (!(await getDoc(ref)).exists()) {
      await setDoc(ref, { email, role: "user", createdAt: new Date(cred.user.metadata.creationTime) });
    }
  } catch (e) {
    console.error("Could not save user record:", e.code || e);
  }
  await logActivity("Logged in", email);
}

export const logOut = () => signOut(auth);

export async function getRole(uid) {
  try {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data().role : "user";
  } catch (e) {
    return "user";
  }
}

// ---------- Activity log (never breaks the page if it fails) ----------
export async function logActivity(type, email) {
  try {
    await addDoc(collection(db, "activity"), { type, email, time: serverTimestamp() });
  } catch (e) {
    console.warn("Could not save activity:", e.code || e);
  }
}

// ---------- Cart (one document per user: carts/{uid}) ----------
// Returns the saved cart items, or null if this user has no saved cart yet.
export async function loadCloudCart() {
  if (!auth.currentUser) return null;
  const snap = await getDoc(doc(db, "carts", auth.currentUser.uid));
  return snap.exists() ? (snap.data().items || []) : null;
}

export async function saveCloudCart(items) {
  if (!auth.currentUser) return;
  await setDoc(doc(db, "carts", auth.currentUser.uid), { items, updatedAt: serverTimestamp() });
}

// ---------- Orders ----------
export async function placeOrder(order) {
  if (!auth.currentUser) throw new Error("Not logged in");
  const ref = await addDoc(collection(db, "orders"), {
    ...order,
    uid: auth.currentUser.uid,
    status: "Pending",
    time: serverTimestamp(),
  });
  return ref.id;
}

export {
  onAuthStateChanged,
  doc, collection, getDocs, deleteDoc, updateDoc, onSnapshot, query, orderBy, limit,
};
