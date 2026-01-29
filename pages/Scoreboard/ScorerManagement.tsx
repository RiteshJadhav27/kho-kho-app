import { View, Text, TouchableOpacity } from 'react-native';
import Batches from './Batches';
import ActiveDefenser from './ActiveDefenser';
import PlayerQueue from './PlayerQueue';
import { useKhoKhoTimer } from './hooks/useKhoKhoTimer';
import { useActiveDefender } from './hooks/useActiveDefender';
import { useDefender } from './contexts/DefenderContext';
import { usePlayerQueue } from '../Scoreboard/contexts/PlayerQueueContext';

function ScorerManagement() {
  const { mmss, status, start, pause, reset, end, isRunning } = useKhoKhoTimer();
  const { resetAll: resetDefenderBatches } = useDefender();
  const { resetActiveDefense } = useActiveDefender(isRunning);
  const { clearQueue } = usePlayerQueue();

  // Reset ALL (timer + defense + batches + queue)
  const handleReset = () => {
    reset();
    resetActiveDefense();
    resetDefenderBatches();
    clearQueue();
  };

  // End match (timer ends + clear everything)
  const handleEnd = () => {
    end();
    resetActiveDefense();
    clearQueue();
  };

  return (
    <View className="flex h-full w-full flex-col items-center">
      {/* HEADER - Team Scores + Timer */}
      <View className="flex h-24 w-full flex-row">
        {/* ODJ Team Score */}
        <View className="flex flex-1 flex-col rounded-l-[5px] border-r-[1px] bg-[#DFDCDC]">
          <View className="flex w-full flex-1 items-center justify-center">
            <Text className="text-2xl">00</Text>
          </View>
          <View className="flex w-full flex-1 flex-row items-center justify-evenly">
            <Text>ODJ</Text>
            <View className="rounded-xl bg-white px-2 py-1">
              <Text className="" style={{ fontSize: 10 }}>
                ATK
              </Text>
            </View>
          </View>
        </View>

        {/* TIMER + Controls */}
        <View className="mx-5 flex flex-1 flex-col items-center justify-evenly">
          <Text className="text-xs font-bold text-gray-700/70">Team# 1</Text>
          <Text className="text-2xl font-bold">{mmss}</Text>

          {/* Timer Controls */}
          <View className="flex w-full flex-row justify-center gap-1">
            {/* Start/Pause Toggle */}
            <TouchableOpacity
              className={`rounded-sm px-2 py-1 ${
                status === 'running' ? 'bg-red-400' : 'bg-blue-400'
              }`}
              onPress={status === 'running' ? pause : start}
              disabled={status === 'ended'}>
              <Text className="font-medium text-white" style={{ fontSize: 10 }}>
                {status === 'running' ? 'PAUSE' : 'START'}
              </Text>
            </TouchableOpacity>

            {/* Reset */}
            <TouchableOpacity
              className="rounded-sm bg-blue-400 px-2 py-1"
              onPress={handleReset}
              disabled={status === 'running'}>
              <Text className="font-medium text-white" style={{ fontSize: 10 }}>
                RESET
              </Text>
            </TouchableOpacity>

            {/* End */}
            <TouchableOpacity
              className="rounded-sm bg-blue-400 px-2 py-1"
              onPress={handleEnd}
              disabled={status === 'running'}>
              <Text className="font-medium text-white" style={{ fontSize: 10 }}>
                END
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* TLY Team Score */}
        <View className="flex flex-1 flex-col rounded-r-[5px] border-l-[1px] bg-[#DFDCDC]">
          <View className="flex w-full flex-1 items-center justify-center">
            <Text className="text-2xl">00</Text>
          </View>
          <View className="flex w-full flex-1 flex-row items-center justify-evenly">
            <Text>TLY</Text>
            <View className="rounded-xl bg-white px-2 py-1">
              <Text className="" style={{ fontSize: 10 }}>
                DEF
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* DEFENSE SECTION */}
      <View className="mt-4 h-4/6 w-full">
        <View className="mx-10 flex h-10 items-center justify-center border-y-2 border-gray-400">
          <Text>Odisha Juggernauts (DEF)</Text>
        </View>

        {/* Active Defense */}
        <View className="mx-10 my-3 border-b-[2px] border-gray-400">
          <ActiveDefenser isMatchRunning={isRunning} />
        </View>

        {/* Batches */}
        <View className="mx-10 my-1">
          <Batches value={1} />
          <Batches value={2} />
          <Batches value={3} />
        </View>
      </View>

      {/* Player Queue (bottom) */}
      <PlayerQueue />
    </View>
  );
}

export default ScorerManagement;
