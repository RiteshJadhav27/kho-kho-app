import React from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';

export default function MatchSummaryScreen({ matchData, onBack, onStartMatch }) {
  // ✅ FIXED: Added onStartMatch
  // Real data from Firebase (passed via props)
  const teamA = matchData?.teamA || 'Team A';
  const teamB = matchData?.teamB || 'Team B';
  const ageGroup = matchData?.ageGroup || 'U19';
  const gender = matchData?.gender || 'Male';
  const venue = matchData?.venue || 'Ground A';
  const scheduledTime = matchData?.scheduledTime || 'N/A';
  const toss = matchData?.toss || {};
  const squads = matchData?.squads || {};

  const playingPlayersA = squads.teamA?.players || [];
  const subsA = squads.teamA?.subs || [];
  const playingPlayersB = squads.teamB?.players || [];
  const subsB = squads.teamB?.subs || [];

  const handleConfirmMatch = async () => {
    try {
      await updateDoc(doc(db, 'matches', matchData.matchId), {
        status: 'confirmed',
        confirmedAt: new Date().toISOString(),
      });

      console.log('✅ MATCH FULLY CONFIRMED:', matchData.matchId);

      // ✅ FIXED: Check if onStartMatch exists before calling
      Alert.alert('Success', 'Match confirmed! Ready for Scoreboard 🚀', [
        {
          text: 'Start Match',
          onPress: () => {
            if (onStartMatch) {
              onStartMatch(); // ✅ SAFE CALL
            } else {
              console.log('⚠️ onStartMatch not provided');
              onBack(); // Fallback to home
            }
          },
        },
        { text: 'Later', onPress: onBack },
      ]);
    } catch (error) {
      console.error('Confirm failed:', error);
      Alert.alert('Error', 'Failed to confirm match');
    }
  };

  const renderPlayerList = (players, subs, teamName, teamColor) => (
    <View style={[styles.teamBox, { borderLeftColor: teamColor }]}>
      <Text style={styles.teamTitle}>{teamName}</Text>

      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.cell}>Jersey</Text>
        <Text style={styles.cell}>Role</Text>
      </View>

      {/* Playing Players */}
      {players.map((jersey) => (
        <View style={styles.row} key={`playing-${jersey}`}>
          <Text style={[styles.cell, styles.playingCell]}>{jersey}</Text>
          <Text style={[styles.cell, styles.playingCell]}>Playing</Text>
        </View>
      ))}

      {/* Substitutes */}
      {subs.map((jersey) => (
        <View style={styles.row} key={`sub-${jersey}`}>
          <Text style={[styles.cell, styles.subCell]}>{jersey}</Text>
          <Text style={[styles.cell, styles.subCell]}>Sub</Text>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <Text style={styles.title}>✅ Match Summary</Text>
      <View style={styles.headerLine} />

      {/* Match Info Card */}
      <View style={styles.card}>
        <Text style={styles.heading}>📋 Match Details</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Team A:</Text>
          <Text style={styles.value}>{teamA}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Team B:</Text>
          <Text style={styles.value}>{teamB}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Age Group:</Text>
          <Text style={styles.value}>{ageGroup}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Gender:</Text>
          <Text style={styles.value}>{gender}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Venue:</Text>
          <Text style={styles.value}>{venue}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Scheduled:</Text>
          <Text style={styles.value}>{scheduledTime}</Text>
        </View>

        {/* Toss Info */}
        <View style={styles.tossSection}>
          <Text style={styles.tossTitle}>🎲 Toss Result</Text>
          <Text style={styles.tossInfo}>
            {toss.wonBy} won toss → {toss.choice} ({toss.confirmTime} min)
          </Text>
        </View>
      </View>

      {/* Playing Players */}
      <Text style={styles.section}>⚽ Playing 9 + Subs (15 Total)</Text>

      <View style={styles.teamRow}>
        {renderPlayerList(playingPlayersA, subsA, `${teamA} (Blue)`, '#3B82F6')}
        {renderPlayerList(playingPlayersB, subsB, `${teamB} (Purple)`, '#8B5CF6')}
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Edit Squads</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmMatch}>
          <Text style={styles.confirmBtnText}>🚀 Confirm & Start Match</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Styles unchanged - PERFECT
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 20,
  },

  /* Header */
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1E3A8A',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 6,
  },
  headerLine: {
    height: 4,
    width: 90,
    backgroundColor: '#10B981',
    borderRadius: 4,
    alignSelf: 'center',
    marginBottom: 26,
  },

  /* Match Details Card */
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 26,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },

  /* Toss Info */
  tossSection: {
    marginTop: 16,
    padding: 14,
    backgroundColor: '#ECFEFF',
    borderRadius: 12,
    borderLeftWidth: 5,
    borderLeftColor: '#10B981',
  },
  tossTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#047857',
    marginBottom: 4,
  },
  tossInfo: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },

  /* Squad Section */
  section: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 14,
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  teamBox: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 18,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  teamTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 10,
    textAlign: 'center',
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  cell: {
    fontSize: 14,
    fontWeight: '700',
  },
  playingCell: {
    color: '#10B981',
  },
  subCell: {
    color: '#F59E0B',
  },

  /* Buttons */
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  backBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#64748B',
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    marginRight: 12,
  },
  backBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  confirmBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});
