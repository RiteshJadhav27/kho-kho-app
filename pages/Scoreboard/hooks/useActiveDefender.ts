import { useState, useEffect, useCallback, useRef } from 'react';
import { useDefender } from '../contexts/DefenderContext';
import { usePlayerQueue } from '../contexts/PlayerQueueContext';

export function useActiveDefender(matchIsRunning: boolean) {
  const { completedBatches } = useDefender();
  const { addToQueue } = usePlayerQueue();

  const activePlayersRef = useRef<number[]>([0, 0, 0]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // State
  const [activePlayers, setActivePlayers] = useState<number[]>([0, 0, 0]);
  const [playerTimers, setPlayerTimers] = useState<Record<number, number>>({});
  const [activePlayerIndex, setActivePlayerIndex] = useState<number | null>(null);
  const [currentBatchIndex, setCurrentBatchIndex] = useState(0);

  // Format seconds to MM:SS
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Reset everything to initial state
  const resetActiveDefense = useCallback(() => {
    setActivePlayers([0, 0, 0]);
    setPlayerTimers({});
    setActivePlayerIndex(null);
    setCurrentBatchIndex(0);

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    activePlayersRef.current = activePlayers;
  }, [activePlayers]);

  useEffect(() => {
    if (completedBatches.length === 0) {
      setActivePlayers([0, 0, 0]);
      setActivePlayerIndex(null);
      setPlayerTimers({});
      setCurrentBatchIndex(0);
      return;
    }

    const currentBatch = completedBatches[currentBatchIndex];
    const batchPlayers = currentBatch?.players || [];

    if (batchPlayers.length === 3) {
      setActivePlayers(batchPlayers as [number, number, number]);

      setPlayerTimers((prevTimers) => {
        const newTimers = { ...prevTimers };
        batchPlayers.forEach((playerId) => {
          if (newTimers[playerId] === undefined) {
            newTimers[playerId] = 0;
          }
        });
        return newTimers;
      });

      setActivePlayerIndex((prevIndex) => {
        if (prevIndex === null) return 0;

        const previousPlayerId = Math.abs(activePlayersRef.current[prevIndex]);
        const stillActive = batchPlayers.includes(previousPlayerId);
        return stillActive ? prevIndex : 0;
      });
    }
  }, [completedBatches, currentBatchIndex]);

  useEffect(() => {
    if (!matchIsRunning || activePlayerIndex === null) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      return;
    }

    const currentPlayerId = activePlayers[activePlayerIndex];
    if (currentPlayerId <= 0) return;

    timerIntervalRef.current = setInterval(() => {
      setPlayerTimers((prevTimers) => ({
        ...prevTimers,
        [currentPlayerId]: (prevTimers[currentPlayerId] || 0) + 1,
      }));
    }, 1000);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [matchIsRunning, activePlayerIndex, activePlayers]);

  const switchPlayer = useCallback(
    (index: number) => {
      if (activePlayers[index] > 0) {
        setActivePlayerIndex(index);
      }
    },
    [activePlayers]
  );

  const playerOut = useCallback(
    (index: number) => {
      const playerId = activePlayers[index];
      if (playerId <= 0) return;

      const outTime = formatTime(playerTimers[playerId] || 0);
      addToQueue({
        playerNum: playerId,
        outTime,
      });

      const newActivePlayers = [...activePlayers];
      newActivePlayers[index] = -playerId;
      setActivePlayers(newActivePlayers);

      const remainingActive = newActivePlayers.filter((p) => p > 0);
      if (remainingActive.length === 0) {
        if (currentBatchIndex + 1 < completedBatches.length) {
          setCurrentBatchIndex((prev) => prev + 1);
        } else {
          setActivePlayerIndex(null);
        }
      } else {
        const nextActiveIndex = newActivePlayers.findIndex((p) => p > 0);
        setActivePlayerIndex(nextActiveIndex !== -1 ? nextActiveIndex : null);
      }
    },
    [activePlayers, playerTimers, addToQueue, currentBatchIndex, completedBatches.length]
  );

  const getPlayerDisplay = (playerNum: number): number => Math.abs(playerNum);
  const getDisplayedTime = (playerNum: number): string => {
    const playerId = Math.abs(playerNum);
    return formatTime(playerTimers[playerId] || 0);
  };

  return {
    activePlayers,
    activePlayerIndex,
    playerTimers,
    switchPlayer,
    playerOut,
    getPlayerDisplay,
    getDisplayedTime,
    resetActiveDefense,
    formatTime,
  };
}
