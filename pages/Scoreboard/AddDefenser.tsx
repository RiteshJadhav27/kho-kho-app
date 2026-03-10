import React, { memo, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, Modal } from 'react-native';
import { useDefender } from './contexts/DefenderContext';

type PlayerProps = {
  value: number;
  isSelected?: boolean;
  isDisabled?: boolean;
  onPress?: () => void;
};

const Player = memo(({ value, isSelected = false, isDisabled = false, onPress }: PlayerProps) => (
  <Pressable
    className={`m-2 h-20 w-20 items-center justify-center rounded-2xl shadow-sm active:opacity-90 ${
      isSelected
        ? 'border-3 border-blue-400 bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg'
        : isDisabled
          ? 'bg-gray-200 opacity-60'
          : 'border-2 border-gray-200 bg-white'
    }`}
    onPress={onPress}
    disabled={isDisabled}>
    <Text className={`text-2xl font-black ${isSelected ? 'text-white' : 'text-gray-900'}`}>
      {String(value).padStart(2, '0')}
    </Text>
  </Pressable>
));

const SubstitutePlayer = memo(({ value }: { value: number }) => (
  <View className="m-2 h-20 w-20 items-center justify-center rounded-2xl border-2 border-orange-300 bg-gradient-to-br from-orange-100 to-orange-200 shadow-md">
    <Text className="text-2xl font-black text-orange-700">S{value}</Text>
  </View>
));

// 🔥 MODAL VERSION
export function AddDefenserModal({ batchNumber, visible, onClose }) {
  const {
    allPlayers,
    substitutePlayers,
    togglePlayer,
    isPlayerSelected,
    isPlayerDisabled,
    confirmBatch,
    hasThreeSelected,
  } = useDefender();

  const handleTogglePlayer = useCallback(
    (value) => {
      togglePlayer(value);
    },
    [togglePlayer]
  );

  const handleConfirm = useCallback(() => {
    const success = confirmBatch(batchNumber);
    if (success) {
      onClose();
    }
  }, [batchNumber, confirmBatch, onClose]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View className="flex-1 bg-gradient-to-b from-gray-50 to-white">
        {/* Header */}
        <View className="h-20 items-center justify-center border-b-2 border-blue-100 bg-white shadow-lg">
          <Text className="text-3xl font-black tracking-tight text-gray-900">
            🏃 Batch {batchNumber}
          </Text>
          <Text className="mt-1 text-lg font-semibold text-blue-600">Defenders</Text>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 28, paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
          bounces={true}>
          {/* Instructions */}
          <View className="mb-10 items-center">
            <Text className="mb-3 text-center text-2xl font-black text-gray-800">
              Select EXACTLY 3 Players
            </Text>
            <View className="mb-6 flex-row items-center gap-6">
              <View className="items-center">
                <Text className="text-xl font-bold text-blue-600">Main Squad</Text>
                <Text className="text-lg text-gray-600">{allPlayers.length}</Text>
              </View>
              <View className="h-1 w-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
              <View className="items-center">
                <Text className="text-xl font-bold text-orange-600">Subs</Text>
                <Text className="text-lg text-gray-600">{substitutePlayers.length}</Text>
              </View>
            </View>
          </View>

          {/* MAIN SQUAD */}
          <View className="mb-12">
            <Text className="mb-6 text-2xl font-black text-gray-900">👥 MAIN SQUAD</Text>
            <View className="rounded-3xl border-4 border-blue-100 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-10 shadow-2xl">
              <View className="flex-row flex-wrap justify-between">
                {allPlayers.map((value) => (
                  <Player
                    key={`main-b${batchNumber}-p${value}`}
                    value={value}
                    isSelected={isPlayerSelected(value)}
                    isDisabled={isPlayerDisabled(value)}
                    onPress={() => handleTogglePlayer(value)}
                  />
                ))}
              </View>
            </View>
          </View>

          {/* CONFIRM BUTTON */}
          {hasThreeSelected && (
            <Pressable
              className="mx-8 mb-12 rounded-3xl bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 p-8 shadow-2xl active:opacity-90"
              onPress={handleConfirm}
              style={{
                elevation: 16,
                shadowColor: '#10B981',
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.5,
                shadowRadius: 24,
              }}>
              <Text className="text-center text-3xl font-black tracking-wider text-white">
                ✅ CONFIRM BATCH {batchNumber}
              </Text>
            </Pressable>
          )}

          {/* SUBSTITUTES */}
          <View>
            <Text className="mb-6 text-2xl font-black text-gray-900">🪑 SUBSTITUTES</Text>
            <View className="rounded-3xl border-4 border-orange-200 bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-10 shadow-2xl">
              <View className="flex-row flex-wrap justify-between">
                {substitutePlayers.map((value) => (
                  <SubstitutePlayer key={`sub-b${batchNumber}-s${value}`} value={value} />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default AddDefenserModal;
