// ─── src/services/firebaseService.js ─────────────────────────────────────────
// Firebase Firestore integration for Kho-Kho Scorer.
//
// Collection : "kho_kho_matches"
// Document   : match.matchDateTime  (e.g. "2024-06-15_14-30_Lions_vs_Tigers")
//
// Data structure follows matchSchema.json exactly.
//
// Exported functions:
//   pushMatchToFirebase(match)              → saves full match JSON
//   updateMatchStatusInFirebase(dt, status) → updates status field only
//   fetchMatchFromFirebase(matchDateTime)   → get single document
//   fetchAllMatchesFromFirebase()           → get all documents
//   deleteMatchFromFirebase(matchDateTime)  → delete document
// ─────────────────────────────────────────────────────────────────────────────

import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebase.config';
import { buildFirebasePayload } from './matchService';

/** Firestore collection name */
const COLLECTION = 'kho_kho_matches';

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Push (create or overwrite) a confirmed match to Firestore.
 * Document name  = match.matchDateTime
 * Document data  = buildFirebasePayload(match) — full JSON structure
 *
 * Called automatically from useConfirmation hook after user taps "Start Match".
 *
 * @param {import('../types/navigation.types').MatchData} match
 * @returns {Promise<void>}
 */
export const pushMatchToFirebase = async (match) => {
  try {
    const payload = {
      ...buildFirebasePayload(match),
      _savedAt: new Date().toISOString(),   // extra audit field
    };

    const docRef = doc(db, COLLECTION, match.matchDateTime);
    await setDoc(docRef, payload, { merge: true });

    console.log(
      `[Firebase] ✅ Match saved successfully\n` +
      `  Collection : ${COLLECTION}\n` +
      `  Document   : ${match.matchDateTime}\n` +
      `  Teams      : ${match.form.teamA} vs ${match.form.teamB}`
    );
  } catch (err) {
    console.error('[Firebase] ❌ pushMatchToFirebase error:', err);
    throw err;
  }
};

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Update only the `status` field of an existing Firestore document.
 * Used to transition Draft → Active → Finished without re-writing full doc.
 *
 * @param {string} matchDateTime  - Document name/ID
 * @param {'Draft'|'Active'|'Finished'} status
 * @returns {Promise<void>}
 */
export const updateMatchStatusInFirebase = async (matchDateTime, status) => {
  try {
    const docRef = doc(db, COLLECTION, matchDateTime);
    await updateDoc(docRef, {
      status,
      _updatedAt: new Date().toISOString(),
    });
    console.log(`[Firebase] ✅ Status updated: ${matchDateTime} → ${status}`);
  } catch (err) {
    console.error('[Firebase] ❌ updateMatchStatusInFirebase error:', err);
    throw err;
  }
};

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch a single match document from Firestore.
 *
 * @param {string} matchDateTime  - Document name/ID
 * @returns {Promise<object | null>}
 */
export const fetchMatchFromFirebase = async (matchDateTime) => {
  try {
    const docRef  = doc(db, COLLECTION, matchDateTime);
    const snap    = await getDoc(docRef);
    if (snap.exists()) {
      console.log(`[Firebase] ✅ Fetched: ${matchDateTime}`);
      return snap.data();
    }
    console.warn(`[Firebase] ⚠️  Document not found: ${matchDateTime}`);
    return null;
  } catch (err) {
    console.error('[Firebase] ❌ fetchMatchFromFirebase error:', err);
    return null;
  }
};

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch all match documents from Firestore.
 * Returns array of { id: documentName, ...data } objects.
 *
 * @returns {Promise<object[]>}
 */
export const fetchAllMatchesFromFirebase = async () => {
  try {
    const colRef = collection(db, COLLECTION);
    const snap   = await getDocs(colRef);
    const docs   = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    console.log(`[Firebase] ✅ Fetched ${docs.length} matches`);
    return docs;
  } catch (err) {
    console.error('[Firebase] ❌ fetchAllMatchesFromFirebase error:', err);
    return [];
  }
};

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Delete a match document from Firestore.
 *
 * @param {string} matchDateTime  - Document name/ID
 * @returns {Promise<void>}
 */
export const deleteMatchFromFirebase = async (matchDateTime) => {
  try {
    await deleteDoc(doc(db, COLLECTION, matchDateTime));
    console.log(`[Firebase] ✅ Deleted: ${matchDateTime}`);
  } catch (err) {
    console.error('[Firebase] ❌ deleteMatchFromFirebase error:', err);
    throw err;
  }
};
