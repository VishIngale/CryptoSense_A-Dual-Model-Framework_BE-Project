import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // ✅ added

const firebaseConfig = {
  apiKey: "AIzaSyDOWEvbbePV4Eo32Ghskb1AyI7PR1HR4B4",
  authDomain: "cryptosense-ab4ef.firebaseapp.com",
  projectId: "cryptosense-ab4ef",
  storageBucket: "cryptosense-ab4ef.firebasestorage.app",
  messagingSenderId: "58536767327",
  appId: "1:58536767327:web:d57207133a2eba086350ea",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app); // ✅ added
export default app;
