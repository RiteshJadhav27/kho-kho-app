import React, { createContext, useContext, useState, useMemo } from 'react';


const ScoreContext = createContext(null);

export function ScoreProvider({ children }) {
  const [attackerScore, setAttackerScore] = useState(0);
  const [defenderScore, setDefenderScore] = useState(0);

  const addAttackerPoint = () => setAttackerScore(prev => prev + 1);
  const addDefenderPoint = () => setDefenderScore(prev => prev + 1);
  const resetScores = () => {
    setAttackerScore(0);
    setDefenderScore(0);
  };

  const value = useMemo(() => ({
    attackerScore,
    defenderScore,
    addAttackerPoint,
    addDefenderPoint,
    resetScores,
  }), [attackerScore, defenderScore]);

  return <ScoreContext.Provider value={value}>{children}</ScoreContext.Provider>;
}

export function useScore() {
  const context = useContext(ScoreContext);
  if (!context) throw new Error('useScore must be used within ScoreProvider');
  return context;
}
