import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';

export default function TossScreen({ matchData, onNext, onBack }) {
  const [tossData, setTossData] = useState({
    wonBy: '',
    choice: '',
    confirmTime: '',
  });

  // Get team names from matchData (passed from CreateMatch)
  const teamA = matchData?.teamA || '';
  const teamB = matchData?.teamB || '';

  const handleSelection = (field, value) => {
    setTossData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = async () => {
    // Validate all fields
    if (!tossData.wonBy || !tossData.choice || !tossData.confirmTime) {
      Alert.alert('Error', 'Please select all toss details');
      return;
    }

    try {
      // 🔥 DIRECT FIREBASE SAVE - Update same match document
      await updateDoc(doc(db, 'matches', matchData.matchId), {
        toss: {
          wonBy: tossData.wonBy, // "A" or "B"
          choice: tossData.choice, // "Attack" or "Defend"
          confirmTime: tossData.confirmTime, // "3", "5", "7", "9"
          confirmed: true,
          timestamp: new Date().toISOString(),
        },
      });

      console.log('✅ Toss saved:', matchData.matchId, tossData);

      // 🔥 GO TO NEXT SCREEN (JerseySelection)
      onNext({
        ...matchData,
        toss: tossData,
      });
    } catch (error) {
      console.error('Toss save failed:', error);
      Alert.alert('Error', 'Failed to save toss. Please try again.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Toss Result</Text>
        <View style={styles.headerLine} />
      </View>

      {/* Teams Display */}
      <View style={styles.teamsCard}>
        <Text style={styles.cardTitle}>Match Teams</Text>
        <View style={styles.teamsRow}>
          <View style={[styles.teamCard, styles.teamA]}>
            <Text style={styles.teamName}>{teamA}</Text>
          </View>
          <Text style={styles.vsText}>VS</Text>
          <View style={[styles.teamCard, styles.teamB]}>
            <Text style={styles.teamName}>{teamB}</Text>
          </View>
        </View>
      </View>

      {/* Toss Winner */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Toss Won By</Text>
        <View style={styles.optionsRow}>
          {[teamA, teamB].map((team) => (
            <TouchableOpacity
              key={team}
              style={[
                styles.optionButton,
                styles.tossButton,
                tossData.wonBy === team && styles.selectedToss,
              ]}
              onPress={() => handleSelection('wonBy', team)}>
              <Text style={[styles.optionText, tossData.wonBy === team && styles.selectedText]}>
                {team}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Toss Decision */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Captain's Choice</Text>
        <View style={styles.optionsRow}>
          {['Attack', 'Defend'].map((choice) => (
            <TouchableOpacity
              key={choice}
              style={[
                styles.optionButton,
                styles.choiceButton,
                tossData.choice === choice && styles.selectedChoice,
              ]}
              onPress={() => handleSelection('choice', choice)}>
              <Text style={[styles.optionText, tossData.choice === choice && styles.selectedText]}>
                {choice}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Confirm Time */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Confirm Time</Text>
        <View style={styles.optionsRow}>
          {['3', '5', '7', '9'].map((time) => (
            <TouchableOpacity
              key={time}
              style={[
                styles.optionButton,
                styles.timeButton,
                tossData.confirmTime === time && styles.selectedTime,
              ]}
              onPress={() => handleSelection('confirmTime', time)}>
              <Text
                style={[styles.optionText, tossData.confirmTime === time && styles.selectedText]}>
                {time} Min
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Next Button */}
      <TouchableOpacity
        style={[
          styles.nextButton,
          tossData.wonBy && tossData.choice && tossData.confirmTime
            ? styles.nextButtonActive
            : styles.nextButtonDisabled,
        ]}
        onPress={handleNext}
        disabled={!tossData.wonBy || !tossData.choice || !tossData.confirmTime}>
        <Text style={styles.nextButtonText}>Confirm Toss & Next</Text>
      </TouchableOpacity>

      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backButtonText}>← Back to Match Setup</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 20,
  },

  /* Header */
  header: {
    alignItems: 'center',
    marginVertical: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1E3A8A',
    letterSpacing: 0.5,
  },
  headerLine: {
    height: 4,
    width: 80,
    borderRadius: 4,
    backgroundColor: '#2563EB',
    marginTop: 8,
  },

  /* Teams Card */
  teamsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#334155',
    textAlign: 'center',
    marginBottom: 16,
  },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teamCard: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
  },
  teamA: {
    backgroundColor: '#EFF6FF',
  },
  teamB: {
    backgroundColor: '#F5F3FF',
  },
  teamName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  vsText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#64748B',
    marginHorizontal: 14,
  },

  /* Sections */
  section: {
    marginBottom: 26,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 14,
    textAlign: 'center',
  },

  /* Options */
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  optionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginHorizontal: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },

  /* Toss */
  tossButton: {
    borderColor: '#2563EB',
  },
  selectedToss: {
    backgroundColor: '#2563EB',
  },

  /* Choice */
  choiceButton: {
    borderColor: '#10B981',
  },
  selectedChoice: {
    backgroundColor: '#10B981',
  },

  /* Time */
  timeButton: {
    borderColor: '#8B5CF6',
  },
  selectedTime: {
    backgroundColor: '#8B5CF6',
  },

  optionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  selectedText: {
    color: '#FFFFFF',
  },

  /* Next Button */
  nextButton: {
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 8,
  },
  nextButtonActive: {
    backgroundColor: '#2563EB',
  },
  nextButtonDisabled: {
    backgroundColor: '#CBD5E1',
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  /* Back */
  backButton: {
    alignItems: 'center',
    marginBottom: 30,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
});
