// ─── src/services/excelExportService.js ───────────────────────────────────────
// Generates a structured .xlsx file from match + scorer data.
// Uses: xlsx (js-xlsx), expo-file-system, expo-sharing
// ─────────────────────────────────────────────────────────────────────────────

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';

/**
 * Export match scorer data as an Excel file and trigger share/download.
 *
 * @param {object} matchMeta     — from Firestore matches collection doc
 * @param {object} scorerData    — from Firestore scorers collection doc
 * @returns {Promise<void>}
 */
export const exportMatchToExcel = async (matchMeta, scorerData) => {
    try {
        const wb = XLSX.utils.book_new();

        // ── Sheet 1: Match Summary ───────────────────────────────────────────────
        const summaryRows = [
            ['MATCH SUMMARY'],
            [],
            ['Match ID', matchMeta.matchId ?? scorerData.matchId],
            ['Team A', matchMeta.teamA ?? scorerData.teamAName],
            ['Team B', matchMeta.teamB ?? scorerData.teamBName],
            ['Status', matchMeta.status],
            ['Toss Winner', matchMeta.tossWinner ?? ''],
            ['Toss Decision', matchMeta.tossDecision ?? ''],
            ['Match Timing', matchMeta.matchFormat?.timing ?? ''],
            ['Age Group', matchMeta.matchFormat?.ageGroup ?? ''],
            ['Gender', matchMeta.matchFormat?.gender ?? ''],
            ['Venue', matchMeta.matchFormat?.venue ?? ''],
            ['Created At', matchMeta.createdAt ?? ''],
            ['Completed At', matchMeta.completedAt ?? ''],
            [],
            ['FINAL SCORES'],
            [matchMeta.teamA ?? scorerData.teamAName, scorerData.totalScoreA],
            [matchMeta.teamB ?? scorerData.teamBName, scorerData.totalScoreB],
            ['WINNER', scorerData.winner ?? 'N/A'],
        ];
        const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
        XLSX.utils.book_append_sheet(wb, wsSummary, 'Match Summary');

        // ── Sheet 2: Turn Breakdown ──────────────────────────────────────────────
        const turnHeader = [
            'Inning', 'Turn', 'Attacking Team', `${scorerData.teamAName} Score`, `${scorerData.teamBName} Score`, 'Total Outs',
        ];
        const turnRows = (scorerData.fullTurnBreakdown ?? []).map(t => [
            t.inning,
            t.turn,
            t.attacker === 'A' ? scorerData.teamAName : scorerData.teamBName,
            t.scoreA,
            t.scoreB,
            t.outs,
        ]);
        const wsTurns = XLSX.utils.aoa_to_sheet([turnHeader, ...turnRows]);
        XLSX.utils.book_append_sheet(wb, wsTurns, 'Turn Breakdown');

        // ── Sheet 3: Wicket / Player Out Details ─────────────────────────────────
        const wicketHeader = [
            'Inning', 'Turn', 'Jersey', 'Out Time', 'Wicket Type', 'Out By (Attacker Jersey)',
        ];
        const wicketRows = (scorerData.fullWicketDetails ?? []).map(w => [
            w.inning,
            w.turn,
            w.jersey,
            formatSecs(w.outTimeSecs),
            w.wicketType ?? '-',
            w.outBy ?? '-',
        ]);
        const wsWickets = XLSX.utils.aoa_to_sheet([wicketHeader, ...wicketRows]);
        XLSX.utils.book_append_sheet(wb, wsWickets, 'Player Wicket Details');

        // ── Generate xlsx buffer ─────────────────────────────────────────────────
        const wbOut = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });

        // ── Save to cache dir ────────────────────────────────────────────────────
        const teamA = (matchMeta.teamA ?? scorerData.teamAName ?? 'TeamA').replace(/\s+/g, '_');
        const teamB = (matchMeta.teamB ?? scorerData.teamBName ?? 'TeamB').replace(/\s+/g, '_');
        const fileName = `KhoKho_${teamA}_vs_${teamB}.xlsx`;
        const fileUri = FileSystem.cacheDirectory + fileName;

        await FileSystem.writeAsStringAsync(fileUri, wbOut, {
            encoding: 'base64',
        });

        // ── Share ────────────────────────────────────────────────────────────────
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
            await Sharing.shareAsync(fileUri, {
                mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                dialogTitle: 'Export Scorer Sheet',
                UTI: 'com.microsoft.excel.xlsx',
            });
        } else {
            console.warn('[ExcelExport] Sharing not available on this device');
            throw new Error('Sharing not available on this device');
        }

        console.log('[ExcelExport] ✅ Exported:', fileUri);
    } catch (err) {
        console.error('[ExcelExport] ❌ Error:', err);
        throw err;
    }
};

/** Format seconds to MM:SS */
const formatSecs = (secs) => {
    if (secs == null) return '00:00';
    const v = Math.max(0, secs);
    return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};
