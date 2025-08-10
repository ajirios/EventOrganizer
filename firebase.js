import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB0fbFByAdPpmkCgzo--oiSS4irUdjnxTo",
  authDomain: "booklibrary-e3491.firebaseapp.com",
  projectId: "booklibrary-e3491",
  storageBucket: "booklibrary-e3491.firebasestorage.app",
  messagingSenderId: "195815167477",
  appId: "1:195815167477:web:a6fb7522a9f03338153cbc",
  measurementId: "G-7KJMZFQQVG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
