// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDOHikL5VYwYeeWsYri1Ia5jT6vDrg9ayY",
  authDomain: "version-2-91802.firebaseapp.com",
  projectId: "version-2-91802",
  storageBucket: "version-2-91802.firebasestorage.app",
  messagingSenderId: "349261899440",
  appId: "1:349261899440:web:3dacbc65a97ba7792cbd75"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
