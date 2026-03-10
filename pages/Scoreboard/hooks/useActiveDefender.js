import { useState, useEffect, useCallback, useRef } from 'react';
import { useDefender } from '../contexts/DefenderContext';
import { usePlayerQueue } from '../contexts/PlayerQueueContext';
import { useScore } from '../contexts/PointsContext';

export function useActiveDefender(matchIsRunning) {
  const { completedBatches } = useDefender();
  const { addToQueue } = usePlayerQueue();
  const { addAttackerPoint } = useScore();

  const activePlayersRef = useRef([0, 0, 0]);
  const timerIntervalRef = useRef(null);

  const [activePlayers, setActivePlayers] = useState([0, 0, 0]);
  const [playerTimers, setPlayerTimers] = useState({});
  const [activePlayerIndex, setActivePlayerIndex] = useState(null);
  const [currentBatchIndex, setCurrentBatchIndex] = useState(0);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 🔥 PERFECT RESET - Clears everything!
  const resetActiveDefense = useCallback(() => {
    setActivePlayers([0, 0, 0]);
    setPlayerTimers({});
    setActivePlayerIndex(null);
    setCurrentBatchIndex(0);

    // 🔥 CLEANUP INTERVAL
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  // 🔥 SYNC ref with state
  useEffect(() => {
    activePlayersRef.current = activePlayers;
  }, [activePlayers]);

  // 🔥 LOAD BATCH (Looping logic - FIXED!)
  useEffect(() => {
    if (!completedBatches || completedBatches.length === 0) {
      setActivePlayers([0, 0, 0]);
      setActivePlayerIndex(null);
      setPlayerTimers({});
      setCurrentBatchIndex(0);
      return;
    }

    const safeIndex = currentBatchIndex % completedBatches.length;
    const batchPlayers = completedBatches[safeIndex]?.players || [];

    if (batchPlayers.length === 3) {
      setActivePlayers(batchPlayers);

      // 🔥 DON'T RESET running timers!
      setPlayerTimers((prev) => {
        const next = { ...prev };
        batchPlayers.forEach((id) => {
          if (next[id] === undefined) next[id] = 0;
        });
        return next;
      });

      setActivePlayerIndex(0);
    }
  }, [completedBatches, currentBatchIndex]);

  // 🔥 TIMER INTERVAL - PROPER CLEANUP!
  useEffect(() => {
    if (!matchIsRunning || activePlayerIndex === null) {
      // 🔥 CLEANUP when stopping
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      return;
    }

    const currentPlayerId = activePlayers[activePlayerIndex];
    if (currentPlayerId <= 0) return;

    // 🔥 START NEW INTERVAL
    timerIntervalRef.current = setInterval(() => {
      setPlayerTimers((prev) => ({
        ...prev,
        [currentPlayerId]: (prev[currentPlayerId] || 0) + 1,
      }));
    }, 1000);

    // 🔥 CLEANUP FUNCTION - Perfect!
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [matchIsRunning, activePlayerIndex, activePlayers]);

  // 🔥 SWITCH ACTIVE PLAYER
  const switchPlayer = useCallback(
    (index) => {
      if (!matchIsRunning || activePlayers[index] <= 0) return;
      setActivePlayerIndex(index);
    },
    [matchIsRunning, activePlayers]
  );

  // 🔥 PLAYER OUT - Perfect wicket logic!
  const playerOut = useCallback(
    (index) => {
      if (!matchIsRunning) return;

      const playerId = activePlayers[index];
      if (playerId <= 0) return;

      const outTime = formatTime(playerTimers[playerId] || 0);

      // 1️⃣ ADD TO QUEUE
      addToQueue({
        playerNum: playerId,
        outTime,
        wicketType: 'out', // ✅ Added
        attacker: 'Active Attacker', // ✅ Added
      });

      // 2️⃣ ATTACKER POINT!
      addAttackerPoint();

      // 3️⃣ MARK OUT & ROTATE
      const newActivePlayers = [...activePlayers];
      newActivePlayers[index] = -playerId; // Negative = OUT
      setActivePlayers(newActivePlayers);

      // 4️⃣ Find next active player
      const nextActiveIndex = newActivePlayers.findIndex((p) => p > 0);

      if (nextActiveIndex === -1) {
        // 🔥 BATCH COMPLETE → Next batch!
        setCurrentBatchIndex((prev) => prev + 1);
        setActivePlayerIndex(null);
      } else {
        setActivePlayerIndex(nextActiveIndex);
      }
    },
    [matchIsRunning, activePlayers, playerTimers, addToQueue, addAttackerPoint]
  );

  const getPlayerDisplay = (playerNum) => Math.abs(playerNum);

  const getDisplayedTime = (playerNum) => {
    const id = Math.abs(playerNum);
    return formatTime(playerTimers[id] || 0);
  };

  return {
    activePlayers,
    activePlayerIndex,
    playerTimers,
    currentBatchIndex,
    switchPlayer,
    playerOut,
    getPlayerDisplay,
    getDisplayedTime,
    resetActiveDefense,
    formatTime,
  };
}
