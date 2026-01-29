import { View, Text, Pressable, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDefender } from './contexts/DefenderContext';

type PlayerProps = {
  value: number;
  isSelected?: boolean;
  isDisabled?: boolean;
  onPress?: () => void;
};

function Player({ value, isSelected = false, isDisabled = false, onPress }: PlayerProps) {
  return (
    <Pressable
      className={`flex h-20 w-20 items-center justify-center rounded-xl ${
        isSelected ? 'bg-blue-400' : isDisabled ? 'bg-gray-300' : 'bg-[#FFFFFF]'
      }`}
      onPress={onPress}
      disabled={isDisabled}>
      <Text className={`text-xl font-bold ${isSelected ? 'text-white' : 'text-black'}`}>
        {value}
      </Text>
    </Pressable>
  );
}

function SubsittutePlayer({ value }: { value: number }) {
  return (
    <View className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#FFFFFF]">
      <Text className="text-xl font-bold">{value}</Text>
    </View>
  );
}

function AddDefenser({ route }: any) {
  const navigation = useNavigation();
  const {
    allPlayers,
    substitutePlayers,
    togglePlayer,
    isPlayerSelected,
    isPlayerDisabled,
    confirmBatch,
    hasThreeSelected,
  } = useDefender();

  const batchNumber = route?.params?.batchNumber || 1;

  const handleConfirm = () => {
    confirmBatch(batchNumber);
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="h-12 items-center justify-center border-b border-gray-200">
        <Text className="text-xl font-bold">Add Defenser</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 100, // Extra space for Confirm button
        }}
        showsVerticalScrollIndicator={false}>
        {/* Main Players Section */}
        <View className="mb-6">
          <Text className="mb-4 text-lg font-semibold text-gray-800">
            Batch {batchNumber} - Select 3 Players only
          </Text>
          <View className="rounded-2xl bg-[#E6E6E6] p-6">
            <View className="flex flex-row flex-wrap justify-between gap-x-3 gap-y-3">
              {allPlayers.map((value) => (
                <Player
                  key={value}
                  value={value}
                  isSelected={isPlayerSelected(value)}
                  isDisabled={isPlayerDisabled(value)}
                  onPress={() => togglePlayer(value)}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Confirm Button - Show when 3 selected */}
        {hasThreeSelected && (
          <View className="mx-4 mb-6 rounded-xl bg-green-500 p-4">
            <Pressable className="w-full items-center justify-center" onPress={handleConfirm}>
              <Text className="text-lg font-bold text-white">✅ Confirm Batch {batchNumber}</Text>
            </Pressable>
          </View>
        )}

        {/* Substitute Players Section */}
        <View>
          <Text className="mb-4 text-lg font-semibold text-gray-800">Substitute Players</Text>
          <View className="rounded-2xl bg-[#E6E6E6] p-6">
            <View className="flex flex-row flex-wrap justify-between gap-x-3 gap-y-3">
              {substitutePlayers.map((value) => (
                <SubsittutePlayer key={value} value={value} />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export default AddDefenser;
