<<<<<<< HEAD
// firebase.js (FINAL PRODUCTION VERSION)
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyB2zRt2iT15Yz5SjPI651voi5WQKXg49RA',
  authDomain: 'khokhoscorer.firebaseapp.com',
  projectId: 'khokhoscorer',
  storageBucket: 'khokhoscorer.firebasestorage.app',
  messagingSenderId: '288183165949',
  appId: '1:288183165949:web:5943c8cc2aa049e6872f94',
  measurementId: 'G-Y23KNYRNDR',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = initializeFirestore(app, {
  useFetchStreams: false,
  experimentalForceLongPolling: true,
});

=======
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
>>>>>>> f91b261c5f64c01f43e48a0dc539736b7fc36168
export default app;
