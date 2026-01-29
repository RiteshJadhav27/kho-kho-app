import { useState } from 'react';

export interface QueuePlayer {
  playerNum: number;
  outTime: string;
  batchIndex: number;
}

export function usePlayerQueue() {
  const [queuePlayers, setQueuePlayers] = useState<QueuePlayer[]>([]);

  const addToQueue = (playerData: { playerNum: number; outTime: string }) => {
    const newPlayer: QueuePlayer = {
      ...playerData,
      batchIndex: 0,
    };
    setQueuePlayers((prev) => [...prev, newPlayer]);
  };

  const removePlayer = (playerIndex: number) => {
    setQueuePlayers((prev) => prev.filter((_, index) => index !== playerIndex));
  };

  const clearQueue = () => {
    setQueuePlayers([]);
  };

  return {
    queuePlayers,
    queueLength: queuePlayers.length,
    addToQueue,
    removePlayer,
    clearQueue,
  };
}
