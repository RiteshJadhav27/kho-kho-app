import React, { createContext, useContext, useState, ReactNode } from 'react';

type BatchData = Array<{ batch: number; players: number[] }>;

interface DefenderContextType {
  completedBatches: BatchData;
  allPlayers: number[];
  substitutePlayers: number[];
  selectedPlayers: Set<number>;
  usedPlayers: Set<number>;
  togglePlayer: (playerId: number) => void;
  isPlayerSelected: (playerId: number) => boolean;
  isPlayerDisabled: (playerId: number) => boolean;
  confirmBatch: (batchNumber: number) => void;
  getBatchPlayers: (batchNum: number) => number[];
  resetAll: () => void;
  hasThreeSelected: boolean;
}

const DefenderContext = createContext<DefenderContextType | null>(null);

export function DefenderProvider({ children }: { children: ReactNode }) {
  const [completedBatches, setCompletedBatches] = useState<BatchData>([]);
  const [selectedPlayers, setSelectedPlayers] = useState<Set<number>>(new Set());
  const [usedPlayers, setUsedPlayers] = useState<Set<number>>(new Set());

  const allPlayers = [5, 6, 3, 8, 2, 9, 12, 14, 7];
  const substitutePlayers = [2, 3, 6, 7, 10, 11];

  const togglePlayer = (playerId: number) => {
    const newSelected = new Set(selectedPlayers);
    if (newSelected.has(playerId)) {
      newSelected.delete(playerId);
    } else {
      if (newSelected.size >= 3 || usedPlayers.has(playerId)) return;
      newSelected.add(playerId);
    }
    setSelectedPlayers(newSelected);
  };

  const isPlayerSelected = (playerId: number) => selectedPlayers.has(playerId);
  const isPlayerDisabled = (playerId: number) =>
    usedPlayers.has(playerId) || selectedPlayers.size >= 3;

  const confirmBatch = (batchNumber: number) => {
    if (selectedPlayers.size === 3) {
      const batchPlayers = Array.from(selectedPlayers);
      setCompletedBatches((prev) => [...prev, { batch: batchNumber, players: batchPlayers }]);

      const newUsed = new Set(usedPlayers);
      batchPlayers.forEach((p) => newUsed.add(p));
      setUsedPlayers(newUsed);
      setSelectedPlayers(new Set());
    }
  };

  const getBatchPlayers = (batchNum: number) =>
    completedBatches.find((b) => b.batch === batchNum)?.players || [];

  const resetAll = () => {
    setCompletedBatches([]);
    setUsedPlayers(new Set());
    setSelectedPlayers(new Set());
  };

  const hasThreeSelected = selectedPlayers.size === 3;

  return (
    <DefenderContext.Provider
      value={{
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
      }}>
      {children}
    </DefenderContext.Provider>
  );
}

export const useDefender = () => {
  const context = useContext(DefenderContext);
  if (!context) throw new Error('useDefender must be used within DefenderProvider');
  return context;
};
