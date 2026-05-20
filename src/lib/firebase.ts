import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCaIa7VO7xFUuNwNxJm29bPA25A9MNWgPE",
  authDomain: "resume-d9d7b.firebaseapp.com",
  projectId: "resume-d9d7b",
  storageBucket: "resume-d9d7b.firebasestorage.app",
  messagingSenderId: "174643050674",
  appId: "1:174643050674:web:23f799c781a908315731ab",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);