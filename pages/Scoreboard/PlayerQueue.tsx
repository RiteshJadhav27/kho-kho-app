import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { usePlayerQueue, QueueItem } from '../Scoreboard/contexts/PlayerQueueContext';
import WicketDetailsModal from './WicketDetailsModal';

function chunk3<T>(arr: T[]) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += 3) out.push(arr.slice(i, i + 3));
  return out;
}

function PlayerBox({ item, onOpen }) {
  const isEmpty = !item;

  const isMarked = !!item && !!item.wicketType && !!item.attacker && item.submitted;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={isEmpty}
      onPress={onOpen}
      className={`flex h-20 w-20 items-center justify-center rounded border-2 ${
        isEmpty
          ? 'border-gray-400 bg-transparent'
          : isMarked
            ? 'border-red-600 bg-red-50'
            : 'border-gray-500'
      }`}>
      <Text className={`text-lg font-bold ${isMarked ? 'text-red-800' : 'text-black'}`}>
        {isEmpty ? '-' : item.playerNum}
      </Text>

      <View className="h-4">
        <Text className="font-mono" style={{ fontSize: 10 }}>
          {isEmpty ? '00:00' : item.outTime}
        </Text>
      </View>

      {!isEmpty && isMarked ? (
        <View className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-600" />
      ) : null}
    </TouchableOpacity>
  );
}

function QueueRow({
  items,
  onOpenItem,
  onSubmitRow,
  isDummy,
}: {
  items: Array<QueueItem | null>;
  onOpenItem: (id: string) => void;
  onSubmitRow: () => void;
  isDummy?: boolean;
}) {
  const realItems = items.filter(Boolean) as QueueItem[];
  const frozen = realItems.length > 0 && realItems.every((x) => x.submitted);

  return (
    <View className="my-2 flex w-full flex-row items-center justify-center gap-2 rounded-xl bg-[#D9D9D9] px-2 py-4">
      <PlayerBox item={items[0]} onOpen={() => items[0] && onOpenItem(items[0].id)} />
      <View>
        <PlayerBox item={items[1]} onOpen={() => items[1] && onOpenItem(items[1].id)} />
      </View>
      <PlayerBox item={items[2]} onOpen={() => items[2] && onOpenItem(items[2].id)} />

      <View className="w-15 flex h-20 items-center justify-center">
        <TouchableOpacity
          className={`rounded-sm px-1 py-1 ${frozen ? 'bg-orange-400' : 'bg-blue-400'}`}
          style={{ borderWidth: 0, opacity: isDummy ? 0.5 : 1 }}
          disabled={!!isDummy || realItems.length === 0}
          onPress={onSubmitRow}>
          <Text className="text-xs font-medium text-white">{frozen ? 'EDIT' : 'SUBMIT'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function PlayerQueue() {
  const { queue, updateWicketType, updateAttacker, submitItem, editItem } = usePlayerQueue();

  const [modalVisible, setModalVisible] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const activeItem = useMemo(() => queue.find((x) => x.id === activeId) || null, [queue, activeId]);

  const open = (id: string) => {
    setActiveId(id);
    setModalVisible(true);
  };

  const close = () => {
    setModalVisible(false);
    setActiveId(null);
  };

  const nextDefenders = useMemo(() => {
    const queueNums = new Set(queue.map((x) => x.playerNum));
    const available = [10, 12, 14, 16, 18];
    return available
      .filter((num) => !queueNums.has(num))
      .slice(0, 3)
      .map((num, idx) => ({
        num,
        time: `00:${(30 - idx * 10).toString().padStart(2, '0')}`,
      }));
  }, [queue]);

  const rows = useMemo(() => {
    if (queue.length === 0) return [[null, null, null]];
    return chunk3(queue).map((grp) => {
      const filled: Array<QueueItem | null> = grp.map((item) => item ?? null);
      while (filled.length < 3) filled.push(null);
      return filled;
    });
  }, [queue]);

  return (
    <View className="h-1/6 w-full px-10">
      <Text className="mb-2 text-base font-semibold">Player Queue</Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {rows.map((row, idx) => (
          <QueueRow
            key={`row-${idx}`}
            items={row}
            isDummy={queue.length === 0}
            onOpenItem={open}
            onSubmitRow={() => {
              const realItems = row.filter(Boolean) as QueueItem[];
              if (realItems.length === 0) return;
              const allSubmitted = realItems.every((x) => x.submitted);
              realItems.forEach((x) => (allSubmitted ? editItem(x.id) : submitItem(x.id)));
            }}
          />
        ))}
      </ScrollView>

      <WicketDetailsModal
        visible={modalVisible}
        item={activeItem}
        turnTimerText={activeItem?.outTime || '00:00'}
        nextDefenders={nextDefenders}
        editable={activeItem ? !activeItem.submitted : false}
        onSelectWicketType={(code) => activeItem && updateWicketType(activeItem.id, code)}
        onSelectAttacker={(a) => activeItem && updateAttacker(activeItem.id, a)}
        onClose={close}
        onSave={() => {
          if (activeItem) submitItem(activeItem.id);
          close();
        }}
      />
    </View>
  );
}

export default PlayerQueue;
