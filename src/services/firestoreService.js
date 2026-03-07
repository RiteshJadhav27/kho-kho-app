// ─── src/services/firestoreService.js ─────────────────────────────────────────
// Two-collection Firestore structure:
//   • matches   → match-level metadata (status, teams, toss, format)
//   • scorers   → full scorer data keyed by matchId
// ─────────────────────────────────────────────────────────────────────────────

import {
    doc, setDoc, getDoc, getDocs, updateDoc,
    collection, serverTimestamp, writeBatch, query, where,
} from 'firebase/firestore';
import { db } from '../../firebase.config';

const MATCHES_COL = 'matches';
const SCORERS_COL = 'scorers';

// ─────────────────────────────────────────────────────────────────────────────
// DOCUMENT ID HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build a human-readable Firestore document ID.
 * Format: match_TeamA_vs_TeamB_YYYY-MM-DD_HHmm_<shortId>
 * e.g.    match_Lions_vs_Tigers_2026-03-06_1430_a3f9
 */
const sanitize = (str) =>
  String(str ?? 'Team').replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '').slice(0, 20);

const buildMatchDocId = (match) => {
  const teamA   = sanitize(match?.form?.teamA ?? 'TeamA');
  const teamB   = sanitize(match?.form?.teamB ?? 'TeamB');
  const iso     = new Date(match?.createdAt ?? Date.now()).toISOString();
  const date    = iso.slice(0, 10);                       // YYYY-MM-DD
  const time    = iso.slice(11, 16).replace(':', '');     // HHmm
  const shortId = String(match?.id ?? '').slice(-4) || String(Date.now()).slice(-4);
  return `match_${teamA}_vs_${teamB}_${date}_${time}_${shortId}`;
};

/** Same format for scorer docs — prefix 'scorer_' instead of 'match_' */
const buildScorerDocId = (match) => buildMatchDocId(match).replace(/^match_/, 'scorer_');

/**
 * In-memory cache: originalMatchId (UUID) → Firestore document ID (readable).
 * Populated on createMatchDocument; used for all subsequent look-ups.
 * Falls back to matchId (UUID) if not cached — safe for pre-existing docs.
 */
const _docIdCache = new Map();

// ─────────────────────────────────────────────────────────────────────────────
// MATCHES — Metadata
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Create match metadata document in Firestore when match starts.
 * @param {import('../types/navigation.types').MatchData} match
 */
export const createMatchDocument = async (match) => {
    try {
        // ✅ FIX: use human-readable document ID; store original UUID as field
        const firestoreDocId = buildMatchDocId(match);
        _docIdCache.set(match.id, firestoreDocId);   // cache for later look-ups

        const matchRef = doc(db, MATCHES_COL, firestoreDocId);

        // Parse toss winner name — tossWonBy IS the actual team name string
        const tossWinner = match.toss?.tossWonBy ?? null;   // already a name, not 'teamA'

        const payload = {
            originalMatchId: match.id,          // UUID — for look-up / cross-reference
            firestoreDocId,                     // self-reference for convenience
            matchId: match.id,
            teamA: match.form.teamA,
            teamB: match.form.teamB,
            tossWinner: tossWinner,
            tossDecision: match.toss?.captainChoice ?? null,      // 'Attack' | 'Defense'
            matchFormat: {
                innings: 2,
                turns: 2,
                timing: match.form.matchTiming,
                ageGroup: match.form.ageGroup,
                gender: match.form.gender,
                venue: match.form.venue ?? '',
            },
            // ✅ store full team rosters for result/Excel screens
            players: {
                teamA: (match.substitutes?.teamA ?? []).map((p: any) => ({
                    jersey:       p.id,
                    name:         p.name  ?? '',
                    isSubstitute: p.isSubstitute ?? false,
                })),
                teamB: (match.substitutes?.teamB ?? []).map((p: any) => ({
                    jersey:       p.id,
                    name:         p.name  ?? '',
                    isSubstitute: p.isSubstitute ?? false,
                })),
            },
            status: 'in_progress',
            createdAt: match.createdAt,
            confirmedAt: match.confirmedAt ?? new Date().toISOString(),
            completedAt: null,
            incompleteReason: null,
            startInning: match.startInning ?? 1,
            startTurn: match.startTurn ?? 1,
        };

        await setDoc(matchRef, payload, { merge: true });
        console.log('[Firestore] ✅ Match document created:', firestoreDocId);
        return firestoreDocId;   // return so callers can store if needed
    } catch (err) {
        console.error('[Firestore] ❌ createMatchDocument error:', err);
        throw err;
    }
};

/**
 * Resolve the Firestore document ID from an original UUID match ID.
 * Checks cache first; falls back to querying Firestore by originalMatchId field.
 * @param {string} matchId - UUID
 * @returns {Promise<string>} Firestore document ID
 */
const resolveMatchDocId = async (matchId) => {
    if (_docIdCache.has(matchId)) return _docIdCache.get(matchId);
    // Query Firestore to find the doc with this originalMatchId
    try {
        const q    = query(collection(db, MATCHES_COL), where('originalMatchId', '==', matchId));
        const snap = await getDocs(q);
        if (!snap.empty) {
            const id = snap.docs[0].id;
            _docIdCache.set(matchId, id);
            return id;
        }
    } catch (_) { /* ignore — fallback below */ }
    // Fallback: try old UUID-based doc (backward-compat for pre-existing data)
    return matchId;
};

/**
 * Update only the status (and optional extra fields) of a match document.
 * @param {string} matchId
 * @param {string} status  'in_progress' | 'completed' | 'incomplete'
 * @param {object} [extra] optional additional fields
 */
export const updateMatchStatus = async (matchId, status, extra = {}) => {
    try {
        const docId    = await resolveMatchDocId(matchId);
        const matchRef = doc(db, MATCHES_COL, docId);
        const snap = await getDoc(matchRef);
        if (snap.exists() && snap.data().status === 'completed' && status !== 'completed') {
            console.warn(`[Firestore] ⚠️ Match ${docId} is permanently completed. Rejecting update to ${status}.`);
            return;
        }

        await updateDoc(matchRef, {
            status,
            _updatedAt: new Date().toISOString(),
            ...extra,
        });
        console.log(`[Firestore] ✅ Match status → ${status}:`, docId);
    } catch (err) {
        console.error('[Firestore] ❌ updateMatchStatus error:', err);
    }
};

/**
 * Mark match as incomplete with a reason (called when user leaves mid-match).
 * @param {string} matchId
 * @param {string} reason
 */
export const markMatchIncomplete = async (matchId, reason) => {
    try {
        const docId    = await resolveMatchDocId(matchId);
        const matchRef = doc(db, MATCHES_COL, docId);
        const snap = await getDoc(matchRef);
        if (snap.exists() && snap.data().status === 'completed') {
            console.warn(`[Firestore] ⚠️ Match ${docId} is permanently completed. Cannot mark incomplete.`);
            return;
        }

        await updateDoc(matchRef, {
            status: 'incomplete',
            incompleteReason: reason ?? '',
            _updatedAt: new Date().toISOString(),
        });
        console.log('[Firestore] ✅ Match marked incomplete:', docId);
    } catch (err) {
        console.error('[Firestore] ❌ markMatchIncomplete error:', err);
    }
};

/**
 * Mark match as completed and save final result summary.
 * @param {string} matchId
 * @param {object} finalResult  — from useScorerState.finalResult
 */
export const markMatchCompleted = async (matchId, finalResult) => {
    try {
        const docId    = await resolveMatchDocId(matchId);
        const matchRef = doc(db, MATCHES_COL, docId);
        const snap = await getDoc(matchRef);
        if (snap.exists() && snap.data().status === 'completed') {
            console.warn(`[Firestore] ⚠️ Match ${docId} is already completed. Ignoring duplicate completion lock.`);
            return;
        }

        const batch = writeBatch(db);

        // Update match status + full result summary
        batch.update(matchRef, {
            status: 'completed',
            completedAt: new Date().toISOString(),
            winner: finalResult?.winner ?? null,
            totalScoreA: finalResult?.totalA ?? 0,
            totalScoreB: finalResult?.totalB ?? 0,
            inning1Breakdown: finalResult?.inning1Breakdown ?? [],
            inning2Breakdown: finalResult?.inning2Breakdown ?? [],
            allTurns: finalResult?.allTurns ?? [],
            _updatedAt: new Date().toISOString(),
        });

        await batch.commit();
        console.log('[Firestore] ✅ Match completed:', docId);
    } catch (err) {
        console.error('[Firestore] ❌ markMatchCompleted error:', err);
    }
};

/**
 * Fetch all matches from Firestore for the Home screen.
 * Returns array sorted by createdAt desc.
 * @returns {Promise<object[]>}
 */
export const fetchAllMatches = async () => {
    try {
        const snap = await getDocs(collection(db, MATCHES_COL));
        const docs = snap.docs.map(d => ({ firestoreId: d.id, ...d.data() }));
        // Sort newest first
        docs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        console.log('[Firestore] ✅ Fetched', docs.length, 'matches');
        return docs;
    } catch (err) {
        console.error('[Firestore] ❌ fetchAllMatches error:', err);
        return [];
    }
};

/**
 * Fetch a single match document.
 * @param {string} matchId
 * @returns {Promise<object|null>}
 */
export const fetchMatchById = async (matchId) => {
    try {
        const docId = await resolveMatchDocId(matchId);
        const snap  = await getDoc(doc(db, MATCHES_COL, docId));
        return snap.exists() ? { firestoreId: snap.id, ...snap.data() } : null;
    } catch (err) {
        console.error('[Firestore] ❌ fetchMatchById error:', err);
        return null;
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// SCORERS — Full scorer data
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build the scorer Firestore payload from useScorerState data.
 * @param {string} matchId
 * @param {object} scorerData
 * @param {object[]} scorerData.matchLog   - all committed turn logs
 * @param {object[]} scorerData.queue      - current turn queue (out players)
 * @param {number}   scorerData.inning
 * @param {number}   scorerData.turn
 * @param {number}   scorerData.scoreA
 * @param {number}   scorerData.scoreB
 * @param {string}   scorerData.teamAName
 * @param {string}   scorerData.teamBName
 * @param {object|null} scorerData.finalResult
 */
export const saveOrUpdateScorerDocument = async (matchId, scorerData) => {
    if (!matchId) return;
    try {
        // Permanent Lock check ensuring scorers are not overwritten if Match is completed!
        const matchDocId = await resolveMatchDocId(matchId);
        const matchRef = doc(db, MATCHES_COL, matchDocId);
        const snap = await getDoc(matchRef);
        // We only allow Scorer Document updates if it's explicitly part of the match's completion payload
        // OR if the match is NOT completed yet.
        if (snap.exists() && snap.data().status === 'completed' && scorerData.finalResult === null) {
            console.warn(`[Firestore] ⚠️ Match ${matchDocId} is permanently locked. Rejecting mid-match scorer update.`);
            return;
        }

        // ✅ FIX: scorer doc uses same readable ID pattern (scorer_ prefix)
        const scorerDocId = matchDocId.replace(/^match_/, 'scorer_');
        // Cache scorer ID mapping too
        _docIdCache.set(`scorer_${matchId}`, scorerDocId);
        const scorerRef = doc(db, SCORERS_COL, scorerDocId);

        // Build full wicket details array from all turns
        const fullWicketDetails = [];
        const allLogs = [...(scorerData.matchLog ?? [])];

        allLogs.forEach(log => {
            (log.queue ?? []).forEach(q => {
                fullWicketDetails.push({
                    inning: log.inning,
                    turn: log.turn,
                    jersey: q.jersey,
                    outTimeSecs: q.outTime,
                    wicketType: q.wicket?.type ?? null,
                    wicketTypeLabel: q.wicket?.type ?? null,
                    outBy: q.wicket?.attackerJersey ?? null,
                    warningReason: q.wicket?.warningReason ?? null,   // ✅ FIX: persist warning reason
                });
            });
        });

        // Include current turn's queue too (in-progress)
        (scorerData.queue ?? []).forEach(q => {
            fullWicketDetails.push({
                inning: scorerData.inning,
                turn: scorerData.turn,
                jersey: q.jersey,
                outTimeSecs: q.outTime,
                wicketType: q.wicket?.type ?? null,
                outBy: q.wicket?.attackerJersey ?? null,
                warningReason: q.wicket?.warningReason ?? null,
                inProgress: true,
            });
        });

        // Full turn breakdown
        const fullTurnBreakdown = allLogs.map(log => ({
            inning: log.inning,
            turn: log.turn,
            attacker: log.attacker,
            scoreA: log.score?.A ?? 0,
            scoreB: log.score?.B ?? 0,
            outs: (log.queue ?? []).length,
        }));

        const payload = {
            originalMatchId: matchId,           // ✅ UUID cross-reference
            matchDocId,                          // ✅ corresponding match doc ID
            matchId,
            teamAName: scorerData.teamAName,
            teamBName: scorerData.teamBName,
            currentInning: scorerData.inning,
            currentTurn: scorerData.turn,
            totalScoreA: scorerData.scoreA,
            totalScoreB: scorerData.scoreB,
            winner: scorerData.finalResult?.winner ?? null,
            fullTurnBreakdown,
            fullWicketDetails,
            batchHistory: allLogs.map(l => ({ inning: l.inning, turn: l.turn, attacker: l.attacker, queue: l.queue ?? [] })),
            inning1Breakdown: scorerData.finalResult?.inning1Breakdown ?? null,
            inning2Breakdown: scorerData.finalResult?.inning2Breakdown ?? null,
            allTurns: scorerData.finalResult?.allTurns ?? null,
            // ✅ Full match log for Excel export
            matchLog: allLogs,
            updatedAt: new Date().toISOString(),
        };

        await setDoc(scorerRef, payload, { merge: true });
        console.log('[Firestore] ✅ Scorer document updated:', matchId);
    } catch (err) {
        console.error('[Firestore] ❌ saveOrUpdateScorerDocument error:', err);
    }
};

/**
 * Fetch scorer data for a completed match (for ResultScreen).
 * @param {string} matchId
 * @returns {Promise<object|null>}
 */
export const fetchScorerByMatchId = async (matchId) => {
    try {
        const matchDocId  = await resolveMatchDocId(matchId);
        const scorerDocId = matchDocId.replace(/^match_/, 'scorer_');
        const snap = await getDoc(doc(db, SCORERS_COL, scorerDocId));
        if (snap.exists()) return snap.data();
        // Fallback: try UUID-based doc for backward-compat
        const fallback = await getDoc(doc(db, SCORERS_COL, matchId));
        return fallback.exists() ? fallback.data() : null;
    } catch (err) {
        console.error('[Firestore] ❌ fetchScorerByMatchId error:', err);
        return null;
    }
};
