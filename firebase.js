// firebase.js - EXPO COMPATIBLE VERSION
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDHu215pbZypTCRs2KGWivTgKgghoLBJxs',
  authDomain: 'kho-kho-app.firebaseapp.com',
  projectId: 'kho-kho-app',
  storageBucket: 'kho-kho-app.firebasestorage.app',
  messagingSenderId: '209177833447',
  appId: '1:209177833447:web:a2797f13571329c35ad742',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// 🔥 EXPORTS FOR EASY USE
export { collection, doc, setDoc, onSnapshot, updateDoc };
export default app;
