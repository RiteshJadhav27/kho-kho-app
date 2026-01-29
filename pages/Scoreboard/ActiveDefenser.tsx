import { View, Text, Pressable } from 'react-native';
import { useActiveDefender } from './hooks/useActiveDefender';

function ActiveDefenser({ isMatchRunning }: { isMatchRunning: boolean }) {
  const {
    activePlayers,
    activePlayerIndex,
    switchPlayer,
    playerOut,
    getPlayerDisplay,
    getDisplayedTime,
  } = useActiveDefender(isMatchRunning);

  return (
    <View className="mb-5 h-1/6 w-full border-gray-500 ">
      <Text>Active Defense</Text>
      <View className="my-2 flex w-full flex-row items-center justify-center gap-10">
        {[0, 1, 2].map((index) => {
          const playerNum = activePlayers[index] || 0;
          const isActive = activePlayerIndex === index;
          const isOut = playerNum < 0;

          return (
            <Pressable
              key={index}
              className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 p-1 ${
                isActive
                  ? 'border-green-500 bg-green-50'
                  : isOut
                    ? 'border-red-300 bg-red-50 opacity-70'
                    : 'border-gray-400 bg-white'
              }`}
              onPress={() => switchPlayer(index)}
              delayLongPress={500}
              onLongPress={() => playerOut(index)}>
              <Text className="text-base font-bold">{getPlayerDisplay(playerNum)}</Text>
              <View className=" h-4 ">
                <Text style={{ fontSize: 10 }}>{getDisplayedTime(playerNum)}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default ActiveDefenser;
