// ─── src/hooks/useConfirmation.js ────────────────────────────────────────────
import { useState, useEffect, useCallback } from 'react';
import { loadMatchById, confirmMatch, saveMatch } from '../services/matchService';
import { createMatchDocument, updateMatchStatus } from '../services/firestoreService';

export const useConfirmation = (matchId, navigation, resuming = false) => {
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState(null);

  // Popup / match-start config
  const [showPopup, setShowPopup] = useState(false);
  const [startInning, setStartInning] = useState(1);
  const [startTurn, setStartTurn] = useState(1);

  // ── Load match ─────────────────────────────────────────────────────────────
  const loadMatch = useCallback(async () => {
    setLoading(true);
    setError(null);
    const m = await loadMatchById(matchId);
    setMatch(m);
    setLoading(false);
  }, [matchId]);

  useEffect(() => {
    loadMatch();
  }, [loadMatch]);

  // ── Confirm + Navigate to Scorer ──────────────────────────────────────────
  const handleConfirm = useCallback(async () => {
    setConfirming(true);
    setError(null);

    try {
      // Step 1 — AsyncStorage: update match status to in_progress
      const confirmedMatch = await confirmMatch(matchId, {
        startInning,
        startTurn,
      });
      const updatedMatch = { ...confirmedMatch, status: 'in_progress' };
      await saveMatch(updatedMatch);

      // Step 2 — Firestore sync
      try {
        if (resuming) {
          // ✅ RESUME PATH: match doc already exists in Firestore.
          //    Just flip status back to in_progress — do NOT create a duplicate doc.
          await updateMatchStatus(matchId, 'in_progress');
        } else {
          // ✅ FRESH START PATH: create the match doc for the first time.
          await createMatchDocument(updatedMatch);
        }
      } catch (fbErr) {
        // Non-fatal — log and continue; local state is already correct
        console.warn('[useConfirmation] Firebase sync failed (continuing):', fbErr);
      }

      // Step 3 — Navigate to Scorer ✅
      navigation.navigate('Scorer', { match: updatedMatch });

    } catch (err) {
      console.error('[useConfirmation] handleConfirm error:', err);
      setError('Failed to start match. Please check your connection and try again.');
    } finally {
      setConfirming(false);
    }
  }, [matchId, startInning, startTurn, navigation, resuming]);

  return {
    match,
    loading,
    confirming,
    confirmed,
    error,
    showPopup,
    setShowPopup,
    startInning,
    setStartInning,
    startTurn,
    setStartTurn,
    handleConfirm,
    reloadMatch: loadMatch,
    resuming,   // expose so ConfirmationScreen can show "Resume Match" vs "Start Match"
  };
};
