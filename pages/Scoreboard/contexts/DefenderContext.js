import React, { createContext, useContext, useState } from 'react';

const DefenderContext = createContext(null);

export function DefenderProvider({ children }) {
  const [completedBatches, setCompletedBatches] = useState([]);
  const [selectedPlayers, setSelectedPlayers] = useState(new Set());
  const [usedPlayers, setUsedPlayers] = useState(new Set());

  // ✅ STANDARD KHO-KHO PLAYERS (1-9 main, 10-15 subs)
  const allPlayers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const substitutePlayers = [10, 11, 12, 13, 14, 15];

  // Toggle player (max 3, no reuse)
  const togglePlayer = (playerId) => {
    const newSelected = new Set(selectedPlayers);

    if (newSelected.has(playerId)) {
      newSelected.delete(playerId);
    } else {
      if (newSelected.size >= 3 || usedPlayers.has(playerId)) return;
      newSelected.add(playerId);
    }

    setSelectedPlayers(newSelected);
  };

  const isPlayerSelected = (playerId) => selectedPlayers.has(playerId);
  const isPlayerDisabled = (playerId) => usedPlayers.has(playerId) || selectedPlayers.size >= 3;

  // Confirm batch (returns success)
  const confirmBatch = (batchNumber) => {
    if (selectedPlayers.size === 3) {
      const batchPlayers = Array.from(selectedPlayers).sort((a, b) => a - b);

      setCompletedBatches((prev) => [...prev, { batch: batchNumber, players: batchPlayers }]);

      const newUsed = new Set(usedPlayers);
      batchPlayers.forEach((p) => newUsed.add(p));
      setUsedPlayers(newUsed);

      setSelectedPlayers(new Set());

      console.log(`✅ Batch ${batchNumber}:`, batchPlayers);
      return true;
    }
    return false;
  };

  const getBatchPlayers = (batchNum) =>
    completedBatches.find((b) => b.batch === batchNum)?.players || [];

  const resetAll = () => {
    setCompletedBatches([]);
    setUsedPlayers(new Set());
    setSelectedPlayers(new Set());
  };

  const hasThreeSelected = selectedPlayers.size === 3;

  const value = {
    completedBatches,
    allPlayers,
    substitutePlayers,
    selectedPlayers,
    usedPlayers,
    togglePlayer,
    isPlayerSelected,
    isPlayerDisabled,
    confirmBatch,
    getBatchPlayers,
    resetAll,
    hasThreeSelected,
  };

  return <DefenderContext.Provider value={value}>{children}</DefenderContext.Provider>;
}

export const useDefender = () => {
  const context = useContext(DefenderContext);
  if (!context) {
    throw new Error('useDefender must be used within DefenderProvider');
  }
  return context;
};
