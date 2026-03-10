// ─── src/services/matchService.js ────────────────────────────────────────────
// ALL AsyncStorage + data operations for Kho-Kho matches.
// Pure data logic — NO UI, NO styling, NO navigation.
//
// Functions exported:
//   generateMatchId()          → string
//   buildMatchDateTime()       → string  (Firestore doc name)
//   loadAllMatches()           → Promise<MatchData[]>
//   loadMatchById(id)          → Promise<MatchData | null>
//   saveMatch(match)           → Promise<void>
//   confirmMatch(id, config)   → Promise<MatchData>
//   deleteMatch(id)            → Promise<void>
//   buildFirebasePayload(match) → object
// ─────────────────────────────────────────────────────────────────────────────

import AsyncStorage from '@react-native-async-storage/async-storage';

/** AsyncStorage key for the matches array */
const STORAGE_KEY = '@khokho_v1:matches';

// ─────────────────────────────────────────────────────────────────────────────
// ID & DateTime helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Generate a unique match ID
 * @returns {string}  e.g. "match_1718452200000_ab3f"
 */
export const generateMatchId = () =>
  `match_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

/**
 * Build Firestore document name from team names + current datetime.
 * Format: YYYY-MM-DD_HH-MM_TeamA_vs_TeamB
 * Spaces → underscores, special chars stripped.
 *
 * @param {string} teamA
 * @param {string} teamB
 * @returns {string}  e.g. "2024-06-15_14-30_Lions_FC_vs_Tigers_XI"
 */
export const buildMatchDateTime = (teamA, teamB) => {
  const now      = new Date();
  const date     = now.toISOString().slice(0, 10);               // YYYY-MM-DD
  const hours    = String(now.getHours()).padStart(2, '0');
  const minutes  = String(now.getMinutes()).padStart(2, '0');
  const safeA    = teamA.replace(/[^a-zA-Z0-9 ]/g, '').replace(/\s+/g, '_');
  const safeB    = teamB.replace(/[^a-zA-Z0-9 ]/g, '').replace(/\s+/g, '_');
  return `${date}_${hours}-${minutes}_${safeA}_vs_${safeB}`;
};

// ─────────────────────────────────────────────────────────────────────────────
// AsyncStorage CRUD
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Load all saved matches from AsyncStorage.
 * Returns empty array on first launch or parse errors.
 * @returns {Promise<MatchData[]>}
 */
export const loadAllMatches = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('[matchService] loadAllMatches error:', err);
    return [];
  }
};

/**
 * Load a single match by its ID.
 * @param {string} id
 * @returns {Promise<MatchData | null>}
 */
export const loadMatchById = async (id) => {
  try {
    const all = await loadAllMatches();
    return all.find((m) => m.id === id) ?? null;
  } catch (err) {
    console.error('[matchService] loadMatchById error:', err);
    return null;
  }
};

/**
 * Upsert (insert or replace) a match by its ID.
 * @param {MatchData} match
 * @returns {Promise<void>}
 */
export const saveMatch = async (match) => {
  try {
    const all  = await loadAllMatches();
    const idx  = all.findIndex((m) => m.id === match.id);
    if (idx >= 0) all[idx] = match;
    else          all.push(match);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch (err) {
    console.error('[matchService] saveMatch error:', err);
    throw err;
  }
};

/**
 * Mark a match as Active and set start config.
 * Called when user taps "Start Match" on ConfirmationScreen.
 *
 * @param {string} id
 * @param {{ startInning: 1|2, startTurn: 1|2 }} config
 * @returns {Promise<MatchData>}  The updated match object
 */
export const confirmMatch = async (id, config) => {
  const match = await loadMatchById(id);
  if (!match) throw new Error(`[matchService] confirmMatch: match ${id} not found`);

  const confirmed = {
    ...match,
    status:       'Active',
    confirmedAt:  new Date().toISOString(),
    startInning:  config.startInning,
    startTurn:    config.startTurn,
  };

  await saveMatch(confirmed);
  return confirmed;
};

/**
 * Permanently delete a match from AsyncStorage.
 * @param {string} id
 * @returns {Promise<void>}
 */
export const deleteMatch = async (id) => {
  try {
    const all = await loadAllMatches();
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(all.filter((m) => m.id !== id))
    );
  } catch (err) {
    console.error('[matchService] deleteMatch error:', err);
    throw err;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Firebase payload builder
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build the canonical JSON structure used in Firestore.
 * The document is stored in collection "kho_kho_matches"
 * with document name = match.matchDateTime
 *
 * @param {MatchData} match
 * @returns {object}  Firebase-ready payload
 */
export const buildFirebasePayload = (match) => ({
  // ── Identifiers ────────────────────────────────────────────────────────────
  matchId:       match.id,
  matchDateTime: match.matchDateTime,   // Firestore document name
  createdAt:     match.createdAt,
  confirmedAt:   match.confirmedAt,
  status:        match.status,
  startInning:   match.startInning,
  startTurn:     match.startTurn,

  // ── Teams ──────────────────────────────────────────────────────────────────
  teams: {
    teamA: match.form.teamA,
    teamB: match.form.teamB,
  },

  // ── Match Details ──────────────────────────────────────────────────────────
  matchDetails: {
    ageGroup:     match.form.ageGroup,
    matchTiming:  match.form.matchTiming,
    gender:       match.form.gender,
    venue:        match.form.venue,
  },

  // ── Toss ───────────────────────────────────────────────────────────────────
  toss: match.toss
    ? {
        tossWonBy:     match.toss.tossWonBy,
        captainChoice: match.toss.captainChoice,
        confirmedAt:   match.toss.confirmedAt,
      }
    : null,

  // ── Substitutes ────────────────────────────────────────────────────────────
  substitutes: match.substitutes
    ? {
        teamA: match.substitutes.teamA.map((p) => ({
          playerId:     p.id,
          playerName:   p.name,
          isSubstitute: p.isSubstitute,
        })),
        teamB: match.substitutes.teamB.map((p) => ({
          playerId:     p.id,
          playerName:   p.name,
          isSubstitute: p.isSubstitute,
        })),
      }
    : null,
});
