import React from 'react';
import { Modal, Pressable, Text, View, TouchableOpacity } from 'react-native';
import type { QueueItem } from '../Scoreboard/contexts/PlayerQueueContext';

const WICKET_TYPES = [
  { code: 'S', label: 'SIMPLE TOUCH' },
  { code: 'SA', label: 'SUDDEN ATTACK' },
  { code: 'D', label: 'DIVE' },
  { code: 'T', label: 'TAP' },
  { code: 'P', label: 'POLE DIVE' },
  { code: 'O', label: 'OUT OF FIELD' },
  { code: 'L', label: 'LATE ENTRY' },
  { code: 'R', label: 'RETIRED' },
  { code: 'W', label: 'WARNING' },
  { code: 'Y', label: 'YELLOW CARD' },
  { code: 'JC', label: 'TURN CLOSE' },
  { code: 'F', label: 'RED CARD' },
];

const ATTACKERS = ['02', '03', '04', '06', '07', '09', '10', '11', '14'];

function Tile({
  title,
  subTitle,
  selected,
  disabled,
  onPress,
}: {
  title: string;
  subTitle?: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      className={`h-16 w-[22%] items-center justify-center rounded-xl ${
        selected ? 'bg-black' : 'bg-gray-200'
      }`}
      style={{ opacity: disabled ? 0.6 : 1 }}>
      <Text className={`${selected ? 'text-white' : 'text-black'} text-lg font-bold`}>{title}</Text>
      {subTitle ? (
        <Text className={`${selected ? 'text-white/80' : 'text-black/70'}`} style={{ fontSize: 9 }}>
          {subTitle}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

export default function WicketDetailsModal({
  visible,
  item,
  turnTimerText,
  nextDefenders, // array like [{num:10,time:'00:30'}, ...]
  editable,
  onSelectWicketType,
  onSelectAttacker,
  onClose,
  onSave,
}: {
  visible: boolean;
  item: QueueItem | null;

  turnTimerText: string; // ex: "02:37"
  nextDefenders: Array<{ num: number | string; time: string }>;

  editable: boolean; // if false => view only (disabled tiles)
  onSelectWicketType: (code: string) => void;
  onSelectAttacker: (attacker: string) => void;

  onClose: () => void;
  onSave: () => void;
}) {
  if (!item) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-center bg-black/50 px-4" onPress={onClose}>
        <Pressable className="rounded-2xl bg-white p-4" onPress={() => {}}>
          {/* Title */}
          <Text className="mb-3 text-center text-xl font-bold">Add Wicket Details</Text>

          {/* OUT PLAYER - Current player whose wicket details we're editing */}
          <Text className="mb-2 text-sm font-semibold text-gray-700">OUT PLAYER</Text>
          <View className="mb-4 flex-row items-center justify-center gap-3">
            <View className="items-center">
              <View className="h-14 w-14 items-center justify-center rounded-full border-4 border-black bg-black">
                <Text className="text-lg font-bold text-white">{item.playerNum}</Text>
              </View>
              <Text style={{ fontSize: 10 }} className="mt-1 font-semibold text-gray-700">
                {item.outTime}
              </Text>
            </View>
          </View>

          {/* Turn Timer */}
          <Text className="mb-2 text-sm font-semibold text-gray-700">Turn Timer</Text>
          <View className="mb-4 h-14 items-center justify-center rounded-xl bg-gray-200">
            <Text className="text-2xl font-bold">{turnTimerText}</Text>
          </View>

          {/* Next Defender */}
          {/* <Text className="mb-2 text-sm font-semibold text-gray-700">Next Defender</Text>
          <View className="mb-4 flex-row items-center gap-3">
            {nextDefenders.slice(0, 3).map((d, idx) => {
              const selected = String(d.num) === String(item.playerNum);
              return (
                <View key={idx} className="items-center">
                  <View
                    className={`h-14 w-14 items-center justify-center rounded-full border ${
                      selected ? 'border-black bg-black' : 'border-gray-300 bg-white'
                    }`}>
                    <Text className={`${selected ? 'text-white' : 'text-black'} font-bold`}>
                      {d.num}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 10 }} className="mt-1 text-gray-700">
                    {d.time}
                  </Text>
                </View>
              );
            })}
          </View> */}

          {/* Wicket type */}
          <Text className="mb-2 text-sm font-semibold text-gray-700">Select Wicket Type</Text>
          <View className="mb-4 rounded-2xl bg-gray-100 p-3">
            <View className="flex-row flex-wrap justify-between gap-y-3">
              {WICKET_TYPES.map((w) => (
                <Tile
                  key={w.code}
                  title={w.code}
                  subTitle={w.label}
                  selected={item.wicketType === w.code}
                  disabled={!editable}
                  onPress={() => onSelectWicketType(w.code)}
                />
              ))}
            </View>
          </View>

          {/* Attacker */}
          <Text className="mb-2 text-sm font-semibold text-gray-700">Select Attacker</Text>
          <View className="mb-4 rounded-2xl bg-gray-100 p-3">
            <View className="flex-row flex-wrap justify-between gap-y-3">
              {ATTACKERS.map((a) => (
                <Tile
                  key={a}
                  title={a}
                  selected={item.attacker === a}
                  disabled={!editable}
                  onPress={() => onSelectAttacker(a)}
                />
              ))}
            </View>
          </View>

          {/* Footer buttons */}
          <View className="flex-row justify-end gap-2">
            <TouchableOpacity className="rounded-lg bg-gray-200 px-4 py-2" onPress={onClose}>
              <Text>Close</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`rounded-lg px-4 py-2 ${editable ? 'bg-green-500' : 'bg-gray-400'}`}
              disabled={!editable}
              onPress={onSave}
              style={{ opacity: editable ? 1 : 0.6 }}>
              <Text className="font-bold text-white">{editable ? 'Save' : 'Saved'}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
