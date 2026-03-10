import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';

export default function JerseySelectionScreen({ matchData, onNext, onBack }) {
  const [subsA, setSubsA] = useState([]);
  const [subsB, setSubsB] = useState([]);

  const teamA = matchData?.teamA || '';
  const teamB = matchData?.teamB || '';

  const toggleSubstitute = (num, team) => {
    if (team === 'A') {
      if (subsA.includes(num)) {
        setSubsA(subsA.filter((n) => n !== num));
      } else if (subsA.length < 6) {
        setSubsA([...subsA, num]);
      }
    }

    if (team === 'B') {
      if (subsB.includes(num)) {
        setSubsB(subsB.filter((n) => n !== num));
      } else if (subsB.length < 6) {
        setSubsB([...subsB, num]);
      }
    }
  };

  const getPlayingPlayers = (subs) => {
    return Array.from({ length: 15 }, (_, i) => i + 1).filter((num) => !subs.includes(num));
  };

  const handleNext = async () => {
    if (subsA.length !== 6 || subsB.length !== 6) {
      Alert.alert('Error', 'Please select exactly 6 substitutes for each team');
      return;
    }

    const squadsData = {
      teamA: {
        players: getPlayingPlayers(subsA), // 9 playing players
        subs: subsA, // 6 substitutes
      },
      teamB: {
        players: getPlayingPlayers(subsB),
        subs: subsB,
      },
    };

    try {
      // 🔥 FIREBASE SAVE - Update same match document
      await updateDoc(doc(db, 'matches', matchData.matchId), {
        squads: squadsData,
      });

      console.log('✅ Squads saved:', matchData.matchId, squadsData);

      // 🔥 GO TO SUMMARY
      onNext({
        ...matchData,
        squads: squadsData,
      });
    } catch (error) {
      console.error('Squads save failed:', error);
      Alert.alert('Error', 'Failed to save squads. Please try again.');
    }
  };

  const renderGrid = (team) => {
    const subs = team === 'A' ? subsA : subsB;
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
              Subs: {subs.length}/6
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
                onPress={() => toggleSubstitute(num, team)}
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
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select Substitutes</Text>
        <Text style={styles.headerSubtitle}>Choose exactly 6 substitutes per team</Text>
        <View style={styles.headerLine} />
      </View>

      {renderGrid('A')}
      {renderGrid('B')}

      <TouchableOpacity
        style={[
          styles.nextButton,
          subsA.length === 6 && subsB.length === 6
            ? styles.nextButtonActive
            : styles.nextButtonDisabled,
        ]}
        onPress={handleNext}
        disabled={subsA.length !== 6 || subsB.length !== 6}>
        <Text style={styles.nextButtonText}>
          {subsA.length === 6 && subsB.length === 6
            ? '✅ Squads Ready! Next'
            : `Select ${6 - subsA.length} more for A, ${6 - subsB.length} for B`}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backButtonText}>← Back to Toss</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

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
    marginBottom: 12,
  },
  headerLine: {
    height: 4,
    width: 96,
    borderRadius: 2,
    backgroundColor: '#3B82F6',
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
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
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
    color: 'white',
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
