import { View, Text, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDefender } from './contexts/DefenderContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

interface BatchesProps {
  value: number; // Batch number (1, 2, 3...)
}

function Batches({ value }: BatchesProps) {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const { getBatchPlayers } = useDefender();

  const batchPlayers = getBatchPlayers(value);
  const hasPlayers = batchPlayers.length === 3;
  const buttonText = hasPlayers ? 'EDIT' : 'ADD DEF';

  return (
    <View className="flex h-[14vh] w-full flex-col justify-evenly p-1">
      {/* Header with batch number + action button */}
      <View className="flex h-6 w-full flex-row items-center justify-between px-2">
        <Text className="" style={{ fontSize: 12 }}>
          Batch {value}
        </Text>
        <Pressable onPress={() => navigation.navigate('AddDefenser', { batchNumber: value })}>
          <Text className="text-[#425AE4]" style={{ fontSize: 12 }}>
            ({buttonText})
          </Text>
        </Pressable>
      </View>

      {/* Player slots */}
      <View className="flex h-4/6 w-full flex-row justify-evenly gap-3 px-7 py-1">
        {hasPlayers
          ? // Show 3 players
            batchPlayers.map((playerNum, index) => (
              <View
                key={`${value}-${playerNum}-${index}`} // Stable key
                className="flex flex-1 items-center justify-center rounded-2xl bg-blue-200">
                <Text className="text-sm font-bold">{playerNum}</Text>
              </View>
            ))
          : // Show 3 empty slots
            Array(3)
              .fill(0)
              .map((_, index) => (
                <View
                  key={`empty-${value}-${index}`}
                  className="flex flex-1 items-center justify-center rounded-2xl bg-[#E1E1E1]">
                  <Text style={{ fontSize: 12 }}>NULL</Text>
                </View>
              ))}
      </View>
    </View>
  );
}

export default Batches;
