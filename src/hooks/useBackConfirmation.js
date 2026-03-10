// src/hooks/useBackConfirmation.js
// Intercepts Android hardware back button on Scorer screen.
// Shows "Leave Match?" modal with reason input.
// On confirm: marks match incomplete in Firestore + AsyncStorage, then calls onLeave().

import { useState, useEffect, useCallback } from 'react';
import { BackHandler } from 'react-native';
import { markMatchIncomplete } from '../services/firestoreService';
import { saveMatch, loadMatchById } from '../services/matchService';

export const useBackConfirmation = ({ matchId, onLeave, enabled = true }) => {
    const [visible, setVisible] = useState(false);
    const [reason, setReason] = useState('');
    const [saving, setSaving] = useState(false);

    // Intercept hardware back button (Android)
    useEffect(() => {
        if (!enabled) return;
        const sub = BackHandler.addEventListener('hardwareBackPress', () => {
            setVisible(true);
            return true; // prevent default back behavior
        });
        return () => sub.remove();
    }, [enabled]);

    const openModal = useCallback(() => { setVisible(true); }, []);
    const closeModal = useCallback(() => {
        setVisible(false);
        setReason('');
    }, []);

    /** User confirmed leaving — save incomplete status + navigate away */
    const confirmLeave = useCallback(async () => {
        if (!matchId) { onLeave(); return; }
        setSaving(true);
        try {
            // Mark incomplete in Firestore
            await markMatchIncomplete(matchId, reason.trim());

            // Mark incomplete in AsyncStorage
            const match = await loadMatchById(matchId);
            if (match) {
                await saveMatch({
                    ...match,
                    status: 'incomplete',
                    incompleteReason: reason.trim(),
                });
            }
        } catch (err) {
            console.error('[useBackConfirmation] confirmLeave error:', err);
        } finally {
            setSaving(false);
            setVisible(false);
            setReason('');
            onLeave();
        }
    }, [matchId, reason, onLeave]);

    return {
        backModalVisible: visible,
        backReason: reason,
        backSaving: saving,
        openBackModal: openModal,
        closeBackModal: closeModal,
        setBackReason: setReason,
        confirmLeave,
    };
};
