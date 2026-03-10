import React, { useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { View, Text, TouchableOpacity, Alert, Modal, ScrollView } from 'react-native';
import { ScoreProvider, useScore } from './contexts/PointsContext';
import Batches from './Batches';
import ActiveDefenser from './ActiveDefenser';
import PlayerQueue from './PlayerQueue';
import { useKhoKhoTimer } from './hooks/useKhoKhoTimer.js';
import { useActiveDefender } from './hooks/useActiveDefender.js';
import { useDefender } from './contexts/DefenderContext';
import { usePlayerQueue } from './hooks/usePlayerQueues.js';

// 🔥 PERFECT ADDFENSER MODAL (UNCHANGED - WORKING!)
function AddDefenserModal({ batchNumber, visible, onClose }) {
  const {
    allPlayers,
    substitutePlayers,
    togglePlayer,
    isPlayerSelected,
    isPlayerDisabled,
    confirmBatch,
    hasThreeSelected,
  } = useDefender();

  const handleConfirm = () => {
    const success = confirmBatch(batchNumber);
    if (success) onClose();
  };

  const Player = ({ value, isSelected = false, isDisabled = false, onPress }) => (
    <TouchableOpacity
      className={`m-2 h-20 w-20 items-center justify-center rounded-xl ${
        isSelected
          ? 'border-4 border-blue-300 bg-blue-500'
          : isDisabled
            ? 'bg-gray-300 opacity-60'
            : 'border-2 border-gray-200 bg-white'
      }`}
      onPress={onPress}
      disabled={isDisabled}>
      <Text className={`text-xl font-bold ${isSelected ? 'text-white' : 'text-gray-900'}`}>
        {value}
      </Text>
    </TouchableOpacity>
  );

  const SubstitutePlayer = ({ value }) => (
    <View className="m-2 h-20 w-20 items-center justify-center rounded-xl border-2 border-orange-200 bg-orange-100">
      <Text className="text-xl font-bold text-orange-700">S{value}</Text>
    </View>
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent={true}>
      <View className="flex-1 bg-white">
        <View className="h-16 items-center justify-center border-b border-gray-200 bg-white shadow-lg">
          <Text className="text-2xl font-bold text-gray-900">🏃 Batch {batchNumber}</Text>
        </View>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}>
          <View className="mb-8 items-center">
            <Text className="mb-4 text-center text-xl font-bold text-gray-800">
              Select EXACTLY 3 Players
            </Text>
            <Text className="text-lg font-semibold text-blue-600">
              {hasThreeSelected
                ? '✅ Ready to Confirm!'
                : `${3 - allPlayers.filter(isPlayerSelected).length} more needed`}
            </Text>
          </View>

          <View className="mb-8">
            <Text className="mb-4 text-xl font-bold text-gray-900">👥 MAIN SQUAD</Text>
            <View className="rounded-3xl border-4 border-blue-100 bg-blue-50 p-6">
              <View className="flex-row flex-wrap justify-center gap-3">
                {allPlayers.map((value) => (
                  <Player
                    key={`main-${batchNumber}-${value}`}
                    value={value}
                    isSelected={isPlayerSelected(value)}
                    isDisabled={isPlayerDisabled(value)}
                    onPress={() => togglePlayer(value)}
                  />
                ))}
              </View>
            </View>
          </View>

          {hasThreeSelected && (
            <TouchableOpacity
              className="mx-8 mb-8 rounded-3xl bg-gradient-to-r from-green-500 to-emerald-600 p-6 shadow-2xl active:opacity-90"
              onPress={handleConfirm}
              activeOpacity={0.9}>
              <Text className="text-center text-2xl font-black text-white">
                ✅ CONFIRM BATCH {batchNumber}
              </Text>
            </TouchableOpacity>
          )}

          <View>
            <Text className="mb-4 text-xl font-bold text-gray-900">🪑 SUBSTITUTES</Text>
            <View className="rounded-3xl border-4 border-orange-100 bg-orange-50 p-6">
              <View className="flex-row flex-wrap justify-center gap-3">
                {substitutePlayers.map((value) => (
                  <SubstitutePlayer key={`sub-${value}`} value={value - 9} />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function ScorerContent({ matchData, gameState, onTurnComplete }) {
  const [showAddDefenser, setShowAddDefenser] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(1);

  // 🔥 SAFE GAME STATE
  const currentTurn = gameState?.turn || 1;
  const currentInning = gameState?.inning || 1;
  const teamAName = matchData?.teamA || 'Team A';
  const teamBName = matchData?.teamB || 'Team B';

  const isOddTurn = currentTurn % 2 === 1;
  const attackerTeam = isOddTurn ? teamAName : teamBName;
  const defenderTeam = isOddTurn ? teamBName : teamAName;

  // 🔥 SAFE HOOKS WITH FALLBACKS
  const scoreData = useScore();
  const defenderData = useDefender();
  const playerQueueData = usePlayerQueue();

  const { attackerScore = 0, defenderScore = 0, resetScores } = scoreData || {};
  const { completedBatches = [], resetAll: resetDefenderBatches } = defenderData || {};
  const {
    queuePlayers = [],
    clearQueue = () => {},
    markAllSubmitted = () => {},
  } = playerQueueData || {};

  const queue = queuePlayers; // ✅ SAFE queue!
  const hasBatches = completedBatches.length > 0;
  const matchTiming = parseInt(matchData?.timing || '3') * 60;

  const {
    mmss = '00:00',
    status = 'idle',
    start,
    pause,
    reset: timerReset,
    end,
    isRunning = false,
    canStart = false,
    matchDurationSec = 180,
    timeElapsed = 0,
  } = useKhoKhoTimer(matchTiming, hasBatches) || {};

  const { resetActiveDefense } = useActiveDefender(isRunning) || {};

  const remainingSec = matchDurationSec - timeElapsed;
  const remainingMmss = `${Math.floor(remainingSec / 60)
    .toString()
    .padStart(2, '0')}:${(remainingSec % 60).toString().padStart(2, '0')}`;

  // 🔥 PERFECT SAVE TURN (SAFE!)
  const handleSaveTurn = async () => {
    try {
      if (!matchData?.matchId) {
        Alert.alert('Error', 'No match ID found');
        return;
      }

      markAllSubmitted();

      const playerQueueData = queue.map((item) => ({
        id: item?.id || '',
        playerNum: item?.playerNum || 0,
        outTime: item?.outTime || '00:00',
        wicketType: item?.wicketType || 'T',
        attacker: item?.attacker || '1',
        submitted: true,
        createdAt: item?.createdAt || Date.now(),
      }));

      await updateDoc(doc(db, 'matches', matchData.matchId), {
        [`turns.turn${currentTurn}`]: {
          inning: currentInning,
          turn: currentTurn,
          attackerTeam,
          defenderTeam,
          attackerScore,
          defenderScore,
          duration: mmss,
          endedAt: new Date().toISOString(),
          completedBatches,
          playerQueue: playerQueueData,
          totalOut: queue.length,
        },
        [`current.turn`]: currentTurn,
        [`current.inning`]: currentInning,
        currentStatus: `turn${currentTurn}_complete`,
      });

      Alert.alert(
        '✅ Turn Saved!',
        `Turn ${currentTurn} (${currentInning}/2)\n${attackerTeam}: ${attackerScore} | ${defenderTeam}: ${defenderScore}\n${queue.length} OUTs`,
        [{ text: 'OK', onPress: onTurnComplete }]
      );

      handleReset();
    } catch (error) {
      console.error('❌ Save failed:', error);
      Alert.alert('Error', `Failed to save: ${error.message}`);
    }
  };

  const handleStartPause = () => {
    if (status !== 'running' && !canStart) {
      Alert.alert('⚠️', 'Please add defender batch first!');
      return;
    }
    if (status === 'running') pause?.();
    else start?.();
  };

  const handleReset = () => {
    timerReset?.();
    resetActiveDefense?.();
    resetDefenderBatches?.();
    clearQueue();
    resetScores?.();
    setShowAddDefenser(false);
  };

  const handleEnd = async () => {
    end?.();
    await handleSaveTurn();
  };

  const handleAddDefenser = (batchNumber) => {
    setSelectedBatch(batchNumber);
    setShowAddDefenser(true);
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* HEADER */}
      <View className="h-28 w-full flex-row bg-gradient-to-r from-blue-500 to-purple-600 p-4">
        <View className="flex-1 items-center justify-center">
          <Text className="text-3xl font-black text-white">
            {String(attackerScore || 0).padStart(2, '0')}
          </Text>
          <Text className="font-semibold text-white">{attackerTeam}</Text>
          <Text className="text-xs text-blue-100">ATK</Text>
        </View>

        <View className="flex-1 items-center justify-center">
          <Text className="mb-1 text-lg font-bold text-white">
            Inning {currentInning}/2 | Turn {currentTurn}/2
          </Text>
          <Text className="mb-2 text-2xl font-black text-white">{mmss}</Text>
          <Text className="mb-2 text-sm font-bold text-yellow-300">{remainingMmss} LEFT</Text>
          <Text className="text-sm font-bold text-yellow-200">OUT: {queue.length}</Text>

          <View className="mt-2 flex-row gap-1">
            <TouchableOpacity
              className={`rounded-xl px-3 py-2 ${
                status === 'running' ? 'bg-red-500' : 'bg-emerald-500'
              }`}
              onPress={handleStartPause}
              disabled={status === 'ended'}>
              <Text className="text-sm font-bold text-white">
                {status === 'running' ? '⏸️ PAUSE' : '▶️ START'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="rounded-xl bg-blue-500 px-3 py-2"
              onPress={handleReset}
              disabled={status === 'running'}>
              <Text className="text-sm font-bold text-white">🔄 RESET</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="rounded-xl bg-green-500 px-3 py-2"
              onPress={handleEnd}
              disabled={status === 'running'}>
              <Text className="text-sm font-bold text-white">💾 SAVE</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-1 items-center justify-center">
          <Text className="text-3xl font-black text-white">
            {String(defenderScore || 0).padStart(2, '0')}
          </Text>
          <Text className="font-semibold text-white">{defenderTeam}</Text>
          <Text className="text-xs text-blue-100">DEF</Text>
        </View>
      </View>

      <View className="flex-1 p-4">
        <View className="mb-4 h-12 items-center justify-center rounded-2xl border-2 border-gray-200 bg-white shadow-lg">
          <Text className="text-lg font-bold text-gray-800">{defenderTeam} DEFENDERS</Text>
        </View>

        <View className="mb-6">
          <ActiveDefenser isMatchRunning={isRunning} />
        </View>

        <View className="mb-6 space-y-2">
          <Batches value={1} onAddDefenser={() => handleAddDefenser(1)} />
          <Batches value={2} onAddDefenser={() => handleAddDefenser(2)} />
          <Batches value={3} onAddDefenser={() => handleAddDefenser(3)} />
        </View>

        <PlayerQueue />
      </View>

      <AddDefenserModal
        batchNumber={selectedBatch}
        visible={showAddDefenser}
        onClose={() => setShowAddDefenser(false)}
      />
    </View>
  );
}

export default function ScorerManagement({ matchData, gameState, onTurnComplete }) {
  return (
    <ScoreProvider>
      <ScorerContent matchData={matchData} gameState={gameState} onTurnComplete={onTurnComplete} />
    </ScoreProvider>
  );
}
