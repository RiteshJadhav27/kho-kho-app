import React, { createContext, useContext, useMemo, useState, ReactNode } from 'react';

export type QueueItem = {
  id: string;
  playerNum: number;
  outTime: string;
  wicketType: string;
  attacker: string;
  submitted: boolean;
  createdAt: number;
};

type PlayerQueueContextType = {
  queue: QueueItem[];
  addToQueue: (data: { playerNum: number; outTime: string }) => void;
  updateWicketType: (id: string, value: string) => void;
  updateAttacker: (id: string, value: string) => void;
  submitItem: (id: string) => void;
  editItem: (id: string) => void;
  clearQueue: () => void;
};

const PlayerQueueContext = createContext<PlayerQueueContextType | null>(null);

// Constants for dropdowns
const HOW_OUT_OPTIONS = ['T', 'P', 'L', 'B', 'R'];
const ATTACKER_OPTIONS = ['1', '2', '3', '4', '5'];

export function PlayerQueueProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<QueueItem[]>([]);

  // Add player from ActiveDefender (only playerNum + outTime)
  const addToQueue = ({ playerNum, outTime }: { playerNum: number; outTime: string }) => {
    const newItem: QueueItem = {
      id: `${Date.now()}-${playerNum}`,
      createdAt: Date.now(),
      playerNum,
      outTime,
      wicketType: HOW_OUT_OPTIONS[0],
      attacker: ATTACKER_OPTIONS[0],
      submitted: false,
    };
    setQueue((prev) => [...prev, newItem]);
  };

  const updateWicketType = (id: string, value: string) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, wicketType: value } : item))
    );
  };

  const updateAttacker = (id: string, value: string) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, attacker: value } : item)));
  };

  const submitItem = (id: string) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, submitted: true } : item)));
  };

  const editItem = (id: string) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, submitted: false } : item)));
  };

  const clearQueue = () => {
    setQueue([]);
  };

  const value = useMemo(
    () => ({
      queue,
      addToQueue,
      updateWicketType,
      updateAttacker,
      submitItem,
      editItem,
      clearQueue,
    }),
    [queue]
  );

  return <PlayerQueueContext.Provider value={value}>{children}</PlayerQueueContext.Provider>;
}

export function usePlayerQueue() {
  const context = useContext(PlayerQueueContext);
  if (!context) {
    throw new Error('usePlayerQueue must be used within PlayerQueueProvider');
  }
  return context;
}
