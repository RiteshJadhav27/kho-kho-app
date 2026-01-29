import { useState, useEffect } from 'react';

export type BatchData = Array<{ batch: number; players: number[] }>;

export function useDefenderSelection() {
  const [selectedPlayers, setSelectedPlayers] = useState<Set<number>>(new Set());

  const [completedBatches, setCompletedBatches] = useState<BatchData>([]);

  const [usedPlayers, setUsedPlayers] = useState<Set<number>>(new Set());

  useEffect(() => {
    const savedBatches: BatchData = [];

    setCompletedBatches(savedBatches);

    const allUsedPlayers = new Set<number>();
    savedBatches.forEach((batch) => {
      batch.players.forEach((player) => allUsedPlayers.add(player));
    });
    setUsedPlayers(allUsedPlayers);
  }, []);

  const togglePlayer = (playerId: number) => {
    const newSelection = new Set(selectedPlayers);

    if (newSelection.has(playerId)) {
      newSelection.delete(playerId);
    } else {
      if (newSelection.size >= 3) return;
      if (usedPlayers.has(playerId)) return;

      newSelection.add(playerId);
    }

    setSelectedPlayers(newSelection);
  };

  const isPlayerSelected = (playerId: number): boolean => selectedPlayers.has(playerId);

  const isPlayerDisabled = (playerId: number): boolean =>
    usedPlayers.has(playerId) || selectedPlayers.size >= 3;

  const confirmBatch = (batchNumber: number): BatchData => {
    if (selectedPlayers.size !== 3) return completedBatches;

    const newBatch = {
      batch: batchNumber,
      players: Array.from(selectedPlayers),
    };

    const updatedBatches = [...completedBatches, newBatch];
    setCompletedBatches(updatedBatches);

    const newUsedPlayers = new Set(usedPlayers);
    selectedPlayers.forEach((player) => newUsedPlayers.add(player));
    setUsedPlayers(newUsedPlayers);

    setSelectedPlayers(new Set());

    return updatedBatches;
  };

  const getBatchPlayers = (batchNum: number): number[] =>
    completedBatches.find((batch) => batch.batch === batchNum)?.players || [];

  const resetAll = () => {
    setCompletedBatches([]);
    setUsedPlayers(new Set());
    setSelectedPlayers(new Set());
  };

  return {
    allPlayers: [5, 6, 3, 8, 2, 9, 12, 14, 7],
    substitutePlayers: [2, 3, 6, 7, 10, 11],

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
