import { useState, useEffect } from 'react';

export function useDefenderSelection() {
  const [selectedPlayers, setSelectedPlayers] = useState(new Set());
  const [completedBatches, setCompletedBatches] = useState([]);
  const [usedPlayers, setUsedPlayers] = useState(new Set());

  // 🔥 Load saved data (AsyncStorage ready)
  useEffect(() => {
    const savedBatches = []; // TODO: AsyncStorage.getItem('defenderBatches')
    setCompletedBatches(savedBatches);

    const allUsedPlayers = new Set();
    savedBatches.forEach((batch) => {
      if (batch.players) {
        batch.players.forEach((player) => allUsedPlayers.add(player));
      }
    });
    setUsedPlayers(allUsedPlayers);
  }, []);

  // 🔥 Toggle player (Max 3 + No reuse)
  const togglePlayer = (playerId) => {
    const newSelection = new Set(selectedPlayers);

    if (newSelection.has(playerId)) {
      newSelection.delete(playerId); // Deselect
    } else {
      if (newSelection.size >= 3) return; // Max 3
      if (usedPlayers.has(playerId)) return; // Used player

      newSelection.add(playerId); // Select
    }

    setSelectedPlayers(newSelection);
  };

  // 🔥 Selection checks
  const isPlayerSelected = (playerId) => selectedPlayers.has(playerId);
  const isPlayerDisabled = (playerId) => usedPlayers.has(playerId) || selectedPlayers.size >= 3;

  // 🔥 Confirm batch (Returns success)
  const confirmBatch = (batchNumber) => {
    if (selectedPlayers.size !== 3) {
      console.log('❌ Must select exactly 3 players');
      return false;
    }

    const newBatch = {
      batch: batchNumber,
      players: Array.from(selectedPlayers).sort((a, b) => a - b), // Sorted!
    };

    // Add batch
    const updatedBatches = [...completedBatches, newBatch];
    setCompletedBatches(updatedBatches);

    // Mark used
    const newUsedPlayers = new Set(usedPlayers);
    selectedPlayers.forEach((player) => newUsedPlayers.add(player));
    setUsedPlayers(newUsedPlayers);

    // Clear selection
    setSelectedPlayers(new Set());

    console.log(`✅ Batch ${batchNumber}:`, newBatch.players);
    return true;
  };

  // 🔥 Get batch players
  const getBatchPlayers = (batchNum) => {
    const batch = completedBatches.find((batch) => batch.batch === batchNum);
    return batch ? batch.players : [];
  };

  // 🔥 Reset all
  const resetAll = () => {
    setCompletedBatches([]);
    setUsedPlayers(new Set());
    setSelectedPlayers(new Set());
    console.log('🔄 Defender reset');
  };

  // 🔥 Standard Kho-Kho players
  const allPlayers = [1, 2, 3, 4, 5, 6, 7, 8, 9]; // Main squad
  const substitutePlayers = [10, 11, 12, 13, 14, 15]; // Subs

  return {
    allPlayers,
    substitutePlayers,
    selectedPlayers,
    completedBatches,
    usedPlayers,
    togglePlayer,
    confirmBatch,
    resetAll,
    isPlayerSelected,
    isPlayerDisabled,
    getBatchPlayers,
    hasThreeSelected: selectedPlayers.size === 3,
  };
}
