// ─── src/hooks/useMatches.js ──────────────────────────────────────────────────
// Business logic for HomeScreen.
// Loads all matches, handles creation of a new blank draft.
// NO UI — NO styling — NO navigation (navigation happens in screen).
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback } from 'react';
import {
  loadAllMatches,
  saveMatch,
  generateMatchId,
} from '../services/matchService';
import { fetchAllMatches } from '../services/firestoreService';

export const useMatches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Load all matches from AsyncStorage and sort newest-first.
   * Call this from useFocusEffect in HomeScreen.
   */
  const refreshMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Load all directly from Firestore now to ensure status syncing is perfect
      const all = await fetchAllMatches();
      const sorted = [...all].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      // We map firestore "teams" back to compatible "form" objects for our Home screen props
      const compatibleList = sorted.map(doc => ({
        id: doc.matchId,
        createdAt: doc.createdAt,
        status: doc.status,
        form: {
          teamA: doc.teamA ?? doc.teams?.teamA ?? '',
          teamB: doc.teamB ?? doc.teams?.teamB ?? '',
          ageGroup: doc.matchFormat?.ageGroup ?? '',
          matchTiming: doc.matchFormat?.timing ?? '',
          gender: doc.matchFormat?.gender ?? '',
          venue: doc.matchFormat?.venue ?? '',
        },
        toss: doc.tossWinner ? { tossWonBy: doc.tossWinner } : null,
        substitutes: true, // we assume if it's in Firestore it's far enough along, or we handle via incomplete
      }));

      setMatches(compatibleList);
    } catch {
      setError('Failed to load matches. Pull down to retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Create a brand-new blank match draft and persist it to AsyncStorage.
   * Returns the new matchId so the screen can navigate to CreateMatch.
   *
   * @returns {Promise<string>}  matchId
   */
  const createNewMatch = useCallback(async () => {
    const id = generateMatchId();
    const now = new Date().toISOString();

    /** @type {import('../types/navigation.types').MatchData} */
    const draft = {
      id,
      createdAt: now,
      matchDateTime: '',          // set in CreateMatchScreen when team names are known
      status: 'Draft',
      form: {
        teamA: '',
        teamB: '',
        ageGroup: '',
        matchTiming: '',
        gender: '',
        venue: '',
      },
      toss: null,
      substitutes: null,
      confirmedAt: null,
      startInning: null,
      startTurn: null,
    };

    await saveMatch(draft);
    return id;
  }, []);

  return {
    matches,
    loading,
    error,
    refreshMatches,
    createNewMatch,
  };
};
