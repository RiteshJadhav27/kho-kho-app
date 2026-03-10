import { useState } from 'react';

export function usePlayerQueue() {
  const [queuePlayers, setQueuePlayers] = useState([]);

  // 🔥 ADD PLAYER TO OUT QUEUE (from ActiveDefender)
  const addToQueue = (playerData) => {
    const newPlayer = {
      id: Date.now() + Math.random(), // Unique ID
      playerNum: playerData.playerNum,
      outTime: playerData.outTime || '00:00',
      batchIndex: playerData.batchIndex || 0,
      wicketType: playerData.wicketType || 'out',
      attacker: playerData.attacker || 'Active',
      submitted: false,
      createdAt: new Date().toISOString(),
      ...playerData,
    };

    setQueuePlayers((prev) => [...prev, newPlayer]);
    console.log(`✅ Player ${newPlayer.playerNum} OUT → Queue: ${prev.length + 1}`);
  };

  // 🔥 REMOVE PLAYER (by index)
  const removePlayer = (playerIndex) => {
    setQueuePlayers((prev) => {
      const newQueue = prev.filter((_, index) => index !== playerIndex);
      console.log(`🗑️ Removed player from queue. Remaining: ${newQueue.length}`);
      return newQueue;
    });
  };

  // 🔥 CLEAR ALL (end of turn)
  const clearQueue = () => {
    setQueuePlayers([]);
    console.log('🧹 Queue cleared for new turn');
  };

  // 🔥 GET SUBMITTED PLAYERS (for Firebase save)
  const getSubmittedPlayers = () => {
    return queuePlayers.filter((player) => player.submitted === true);
  };

  // 🔥 MARK ALL AS SUBMITTED (before save)
  const markAllSubmitted = () => {
    setQueuePlayers((prev) => prev.map((player) => ({ ...player, submitted: true })));
  };

  return {
    queuePlayers, // Full queue array
    queueLength: queuePlayers.length,
    submittedCount: queuePlayers.filter((p) => p.submitted).length,
    addToQueue, // From ActiveDefender.playerOut()
    removePlayer, // Manual remove (rare)
    clearQueue, // End of turn
    markAllSubmitted, // Before Firebase save
    getSubmittedPlayers, // For debugging
  };
}
