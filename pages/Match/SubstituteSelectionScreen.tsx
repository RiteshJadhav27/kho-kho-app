import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';

export default function SubstituteSelectionScreen({
  matchData,
  gameState,
  currentTeams,
  onContinue,
  onBack,
}) {
  const [turnSubsA, setTurnSubsA] = useState([]);
  const [turnSubsB, setTurnSubsB] = useState([]);

  // Get original squads from match data
  const originalSquadsA = matchData.squads?.teamA?.subs || [];
  const originalSquadsB = matchData.squads?.teamB?.subs || [];

  const teamA = matchData.teamA || 'A';
  const teamB = matchData.teamB || 'B';

  const toggleTurnSubstitute = (num, team) => {
    if (team === 'A') {
      if (turnSubsA.includes(num)) {
        setTurnSubsA(turnSubsA.filter((n) => n !== num));
      } else if (turnSubsA.length < 6) {
        setTurnSubsA([...turnSubsA, num]);
      }
    }

    if (team === 'B') {
      if (turnSubsB.includes(num)) {
        setTurnSubsB(turnSubsB.filter((n) => n !== num));
      } else if (turnSubsB.length < 6) {
        setTurnSubsB([...turnSubsB, num]);
      }
    }
  };

  const handleContinue = async () => {
    if (turnSubsA.length !== 6 || turnSubsB.length !== 6) {
      Alert.alert('Error', 'Please select exactly 6 substitutes for each team');
      return;
    }

    try {
      // 🔥 SAVE TURN SUBSTITUTES TO FIREBASE
      await updateDoc(doc(db, 'matches', matchData.matchId), {
        [`turns.${gameState.turn}.subs`]: {
          teamA: turnSubsA,
          teamB: turnSubsB,
          selectedAt: new Date().toISOString(),
        },
      });

      console.log(`✅ Turn ${gameState.turn} Subs saved:`, { teamA: turnSubsA, teamB: turnSubsB });

      // Continue to next turn
      onContinue();
    } catch (error) {
      console.error('Turn subs save failed:', error);
      Alert.alert('Error', 'Failed to save substitutes');
    }
  };

  const renderTurnGrid = (team) => {
    const subs = team === 'A' ? turnSubsA : turnSubsB;
    const teamColor = team === 'A' ? styles.teamAColor : styles.teamBColor;

    return (
      <View style={styles.gridContainer}>
        <View style={styles.gridHeader}>
          <Text style={styles.teamTitle}>{team === 'A' ? teamA : teamB}</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                subs.length === 6 && { backgroundColor: team === 'A' ? '#3B82F6' : '#8B5CF6' },
              ]}
            />
            <Text
              style={[
                styles.subsCount,
                subs.length === 6 && { color: team === 'A' ? '#3B82F6' : '#8B5CF6' },
              ]}>
              Turn {gameState.turn} Subs: {subs.length}/6
            </Text>
          </View>
        </View>

        <View style={styles.playerGrid}>
          {Array.from({ length: 15 }, (_, i) => i + 1).map((num) => {
            const isSub = subs.includes(num);
            return (
              <TouchableOpacity
                key={num}
                style={[
                  styles.playerButton,
                  isSub && [styles.selectedPlayer, teamColor],
                  subs.length >= 6 && !isSub && styles.disabledPlayer,
                ]}
                onPress={() => toggleTurnSubstitute(num, team)}
                disabled={subs.length >= 6 && !isSub}>
                <Text style={[styles.playerNumber, isSub && styles.selectedPlayerText]}>{num}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔄 Turn {gameState.turn} Substitutes</Text>
        <Text style={styles.headerSubtitle}>
          Select 6 new substitutes for Inning {gameState.inning}
        </Text>
        <Text style={styles.turnInfo}>
          {currentTeams.defender} just finished defending. Select subs before{' '}
          <Text style={styles.highlight}>{currentTeams.attacker}</Text> attacks.
        </Text>
        <View style={styles.headerLine} />
      </View>

      {renderTurnGrid('A')}
      {renderTurnGrid('B')}

      <TouchableOpacity
        style={[
          styles.nextButton,
          turnSubsA.length === 6 && turnSubsB.length === 6
            ? styles.nextButtonActive
            : styles.nextButtonDisabled,
        ]}
        onPress={handleContinue}
        disabled={turnSubsA.length !== 6 || turnSubsB.length !== 6}>
        <Text style={styles.nextButtonText}>
          {turnSubsA.length === 6 && turnSubsB.length === 6
            ? `✅ Continue to Turn ${gameState.turn}`
            : `Select ${6 - turnSubsA.length} more for ${teamA}, ${6 - turnSubsB.length} for ${teamB}`}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backButtonText}>← Back to Summary</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// SAME STYLES as JerseySelectionScreen
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FBFF',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  turnInfo: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
  highlight: {
    fontWeight: 'bold',
    color: '#10B981',
  },
  headerLine: {
    height: 4,
    width: 96,
    borderRadius: 2,
    backgroundColor: '#F59E0B',
  },
  gridContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  gridHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  teamTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D1D5DB',
    marginRight: 8,
  },
  subsCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  playerButton: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  selectedPlayer: {
    borderColor: '#F59E0B',
    backgroundColor: '#FEF3C7',
    transform: [{ scale: 1.1 }],
  },
  teamAColor: {
    backgroundColor: '#3B82F6',
    borderColor: '#1D4ED8',
  },
  teamBColor: {
    backgroundColor: '#8B5CF6',
    borderColor: '#7C3AED',
  },
  disabledPlayer: {
    opacity: 0.5,
  },
  playerNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
  },
  selectedPlayerText: {
    color: '#92400E',
  },
  nextButton: {
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  nextButtonActive: {
    backgroundColor: '#10B981',
  },
  nextButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
});
