import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDop_KvjX6DdN1QMrt0rHc1PK1FJAxm1h4",
  authDomain: "shieldsight-34510.firebaseapp.com",
  projectId: "shieldsight-34510",
  storageBucket: "shieldsight-34510.firebasestorage.app",
  messagingSenderId: "615122690130",
  appId: "1:615122690130:web:547baeca8bad83b383ff8b",
  measurementId: "G-9R4E31M7BL"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);