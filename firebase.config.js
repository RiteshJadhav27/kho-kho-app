// firebase.config.js — New Firebase Project: khokhoscorer
// Used by all Firestore services in src/services/

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: 'AIzaSyB2zRt2iT15Yz5SjPI651voi5WQKXg49RA',
    authDomain: 'khokhoscorer.firebaseapp.com',
    projectId: 'khokhoscorer',
    storageBucket: 'khokhoscorer.firebasestorage.app',
    messagingSenderId: '288183165949',
    appId: '1:288183165949:web:5943c8cc2aa049e6872f94',
    measurementId: 'G-Y23KNYRNDR',
};

const app = initializeApp(firebaseConfig, 'khokhoscorer');
export const db = getFirestore(app);
export default app;
