import React, { createContext, useContext, useState, useCallback } from 'react';
import { doc, setDoc, updateDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../firebase';

const MatchContext = createContext();

export function MatchProvider({ children }) {
  const [screen, setScreen] = useState('home');
  const [matchId, setMatchId] = useState(null);
  const [matchData, setMatchData] = useState({});
  const [currentReferee, setCurrentReferee] = useState('referee1'); // referee1 or referee2

  // 1. CREATE MATCH → Save meta → Go to Toss
  const createMatch = useCallback(async (formData) => {
    try {
      const matchRef = doc(collection(db, 'matches'));
      await setDoc(matchRef, {
        meta: {
          teamA: formData.teamA,
          teamB: formData.teamB,
          ageGroup: formData.ageGroup,
          scheduledTime: formData.scheduledTime,
          venue: formData.venue,
          gender: formData.gender,
          timing: formData.timing,
          status: 'setup',
          createdAt: serverTimestamp(),
        },
        toss: null,
        squads: null,
        current: null,
      });

      setMatchId(matchRef.id);
      setScreen('toss');
      console.log('✅ Match created:', matchRef.id);
    } catch (error) {
      console.error('Create match error:', error);
      alert('Error: ' + error.message);
    }
  }, []);

  // 2. SAVE TOSS → Go to JerseySelection
  const saveToss = useCallback(
    async (tossData) => {
      if (!matchId) return;

      try {
        await updateDoc(doc(db, 'matches', matchId), {
          toss: {
            wonBy: tossData.wonBy,
            choice: tossData.choice,
            confirmed: true,
            confirmTime: tossData.confirmTime,
          },
        });

        setScreen('jerseySelection');
        console.log('✅ Toss saved');
      } catch (error) {
        console.error('Toss error:', error);
      }
    },
    [matchId]
  );

  // 3. SAVE SQUADS → Go to MatchSummary
  const saveSquads = useCallback(
    async (squadsData) => {
      if (!matchId) return;

      try {
        await updateDoc(doc(db, 'matches', matchId), {
          squads: squadsData,
        });

        setScreen('matchSummary');
        console.log('✅ Squads saved');
      } catch (error) {
        console.error('Squads error:', error);
      }
    },
    [matchId]
  );

  // 4. START SCORING → Create referee inning/turn
  const startScoring = useCallback(
    async (refereeId) => {
      if (!matchId) return;

      try {
        setCurrentReferee(refereeId);

        // Create referee1/inning1
        const inningRef = doc(db, 'matches', matchId, 'scorers', refereeId, 'inning1');
        await setDoc(inningRef, {
          players: {
            playingPlayers: [], // Will be filled from squads
            subs: [],
          },
        });

        // Create current match state
        await updateDoc(doc(db, 'matches', matchId), {
          current: {
            inning: 1,
            turn: 1,
            atkTeam: 'teamA', // Based on toss logic
            defTeam: 'teamB',
          },
        });

        setScreen('scorer');
        console.log(`✅ ${refereeId} scoring started`);
      } catch (error) {
        console.error('Start scoring error:', error);
      }
    },
    [matchId]
  );

  // 5. SAVE TURN EVENT (for current referee)
  const saveTurnEvent = useCallback(
    async (inning, turn, eventData) => {
      if (!matchId || !currentReferee) return;

      try {
        const eventRef = doc(
          collection(
            db,
            'matches',
            matchId,
            'scorers',
            currentReferee,
            'inning1',
            'turn',
            turn,
            'events'
          )
        );
        await setDoc(eventRef, {
          ...eventData,
          timestamp: serverTimestamp(),
        });

        console.log('✅ Event saved');
      } catch (error) {
        console.error('Event save error:', error);
      }
    },
    [matchId, currentReferee]
  );

  const value = {
    screen,
    matchId,
    matchData,
    currentReferee,
    createMatch,
    saveToss,
    saveSquads,
    startScoring,
    saveTurnEvent,
  };

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>;
}

export const useMatch = () => useContext(MatchContext);
