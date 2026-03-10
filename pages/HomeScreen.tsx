import React, { useState } from 'react';
import { Alert } from 'react-native'; // ✅ ADD Alert import
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CreateMatchScreen from './Match/CreateMatchScreen';
import TossScreen from './Match/TossScreen';
import JerseySelectionScreen from './Match/JerseySelection';
import MatchSummaryScreen from './Match/MatchSummary';
import ScorerManagement from './Scoreboard/ScorerManagement';
import SubstituteSelectionScreen from './Match/SubstituteSelectionScreen';

export default function HomeScreen() {
  const [currentView, setCurrentView] = useState('home');
  const [matchData, setMatchData] = useState(null);
  const [gameState, setGameState] = useState({ inning: 1, turn: 1 });

  // 🔥 FIX: DEFINE currentTeams HERE - DYNAMIC per turn!
  const getCurrentTeams = () => {
    const teamAName = matchData?.teamA || 'Team A';
    const teamBName = matchData?.teamB || 'Team B';

    // ODD turns (1,3): TeamA ATTACKS, TeamB DEFENDS
    // EVEN turns (2,4): TeamB ATTACKS, TeamA DEFENDS
    const isOddTurn = gameState.turn % 2 === 1;
    return {
      attacker: isOddTurn ? teamAName : teamBName,
      defender: isOddTurn ? teamBName : teamAName,
    };
  };

  const currentTeams = getCurrentTeams(); // ✅ NOW DEFINED!

  const renderView = () => {
    // 🔥 1. SUMMARY SCREEN
    if (currentView === 'summary' && matchData) {
      return (
        <MatchSummaryScreen
          matchData={matchData}
          onBack={() => setCurrentView('home')}
          onStartMatch={() => setCurrentView('scorer')}
        />
      );
    }

    // 🔥 2. SCORER SCREEN - NOW WORKS!
    if (currentView === 'scorer' && matchData) {
      return (
        <ScorerManagement
          matchData={matchData}
          gameState={gameState}
          currentTeams={currentTeams} // ✅ FIXED - Now defined above!
          onTurnComplete={() => setCurrentView('substitutes')}
        />
      );
    }

    // 🔥 3. SUBSTITUTES SCREEN (Turn 2→3 only)
    if (currentView === 'substitutes' && matchData) {
      return (
        <SubstituteSelectionScreen
          matchData={matchData}
          gameState={gameState}
          currentTeams={currentTeams} // ✅ Same dynamic teams!
          onContinue={() => {
            setGameState((prev) => {
              if (prev.turn === 4) {
                Alert.alert('🏁 Match Complete!', 'All turns finished!');
                setCurrentView('summary');
                return prev;
              }
              if (prev.turn === 2) {
                return { inning: 2, turn: 1 }; // Inning change
              }
              return { ...prev, turn: prev.turn + 1 }; // Normal turn++
            });
            setCurrentView('scorer'); // ✅ Back to scorer
          }}
          onBack={() => setCurrentView('scorer')}
        />
      );
    }

    // 🔥 4. JERSEY SCREEN
    if (currentView === 'jersey' && matchData) {
      return (
        <JerseySelectionScreen
          matchData={matchData}
          onNext={(data) => {
            console.log('🎉 Squads ready for Summary:', data);
            setMatchData(data);
            setCurrentView('summary');
          }}
          onBack={() => setCurrentView('toss')}
        />
      );
    }

    // 🔥 5. TOSS SCREEN
    if (currentView === 'toss' && matchData) {
      return (
        <TossScreen
          matchData={matchData}
          onNext={(data) => {
            console.log('🎉 Toss confirmed:', data);
            setMatchData(data);
            setCurrentView('jersey');
          }}
          onBack={() => setCurrentView('createMatch')}
        />
      );
    }

    // 🔥 6. CREATE MATCH
    if (currentView === 'createMatch') {
      return (
        <CreateMatchScreen
          onTossReady={(data) => {
            console.log('🎉 Match ready for Toss:', data);
            setMatchData(data);
            setCurrentView('toss');
          }}
          onBack={() => setCurrentView('home')}
        />
      );
    }

    // 🔥 7. HOME SCREEN
    return (
      <View style={styles.container}>
        <Text style={styles.title}> Kho-Kho Scorer</Text>
        <TouchableOpacity style={styles.mainButton} onPress={() => setCurrentView('createMatch')}>
          <Text style={styles.mainButtonText}> Create New Match</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return renderView();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1E293B',
    marginBottom: 48,
    textAlign: 'center',
  },
  mainButton: {
    width: '100%',
    backgroundColor: '#3B82F6',
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  mainButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
