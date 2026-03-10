import { doc, setDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

export default function CreateMatchScreen({ onTossReady }) {
  // 🔥 Direct Toss callback
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [venue, setVenue] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [gender, setGender] = useState('');
  const [timing, setTiming] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔥 AUTO ScheduledTime (current time)
  const getAutoScheduledTime = () => {
    const now = new Date();
    return now.toISOString().slice(0, 16).replace('T', ' '); // "2026-02-07 01:15"
  };

  const handleCreateMatch = async () => {
    // Validation (NO scheduledTime needed)
    if (!teamA || !teamB || !venue || !ageGroup || !gender || !timing) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const scheduledTime = getAutoScheduledTime(); // 🔥 AUTO TIME

      // 🔥 FIREBASE SAVE
      const matchRef = doc(collection(db, 'matches'));
      await setDoc(matchRef, {
        meta: {
          teamA,
          teamB,
          ageGroup,
          scheduledTime, // 🔥 Auto-generated
          venue,
          gender,
          timing: parseInt(timing),
          status: 'setup',
          createdAt: serverTimestamp(),
        },
        toss: null,
        squads: null,
        current: null,
      });

      console.log('✅ Match created:', matchRef.id, {
        teamA,
        teamB,
        venue,
        ageGroup,
        gender,
        scheduledTime,
        timing,
      });

      // 🔥 DIRECT TO TOSS - Pass ALL match data
      onTossReady({
        matchId: matchRef.id,
        teamA,
        teamB,
        venue,
        ageGroup,
        gender,
        timing,
        scheduledTime,
      });
    } catch (error) {
      console.error('Create match error:', error);
      Alert.alert('Error', 'Failed to create match: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 FORM UI - NO scheduledTime input
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Create Match</Text>

      {/* Team Inputs */}
      <Text style={styles.label}>Enter Team A Name</Text>
      <TextInput
        placeholder="Team A (e.g. ODJ)"
        style={styles.input}
        value={teamA}
        onChangeText={setTeamA}
      />

      <Text style={styles.label}>Enter Team B Name</Text>
      <TextInput
        placeholder="Team B (e.g. TLY)"
        style={styles.input}
        value={teamB}
        onChangeText={setTeamB}
      />

      {/* Age Group Selection */}
      <Text style={styles.label}>Age Group</Text>
      <View style={styles.row}>
        {['U14', 'U17', 'U19'].map((age) => (
          <TouchableOpacity
            key={age}
            style={[styles.selectButton, ageGroup === age && styles.selectedButton]}
            onPress={() => setAgeGroup(age)}>
            <Text style={[styles.selectText, ageGroup === age && styles.selectedText]}>{age}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Venue */}
      <Text style={styles.label}>Enter Venue</Text>
      <TextInput
        placeholder="Venue (e.g. Ground A)"
        style={styles.input}
        value={venue}
        onChangeText={setVenue}
      />

      {/* Timing */}
      <Text style={styles.label}>Enter match Timing</Text>
      <TextInput
        placeholder="Timing (e.g. 7)"
        style={styles.input}
        value={timing}
        onChangeText={setTiming}
        keyboardType="numeric"
      />

      {/* Gender Selection */}
      <Text style={styles.label}>Gender</Text>
      <View style={styles.row}>
        {['Male', 'Female'].map((g) => (
          <TouchableOpacity
            key={g}
            style={[styles.selectButton, gender === g && styles.selectedButton]}
            onPress={() => setGender(g)}>
            <Text style={[styles.selectText, gender === g && styles.selectedText]}>{g}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Create Button */}
      <TouchableOpacity
        style={[
          styles.button,
          (!teamA || !teamB || !venue || !ageGroup || !gender || !timing) && styles.buttonDisabled,
        ]}
        onPress={handleCreateMatch}
        disabled={loading || !teamA || !teamB || !venue || !ageGroup || !gender || !timing}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Create Match → Toss</Text>
        )}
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
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1E3A8A',
    textAlign: 'center',
    marginVertical: 20,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#334155',
    marginBottom: 4,
    marginTop: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  selectButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    marginHorizontal: 6,
    borderWidth: 1.5,
    borderColor: '#2563EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  selectedButton: {
    backgroundColor: '#2563EB',
  },
  selectText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563EB',
  },
  selectedText: {
    color: '#FFFFFF',
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: '#CBD5E1',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});
