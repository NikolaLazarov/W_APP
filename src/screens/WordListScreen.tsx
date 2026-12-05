import WordMenu, { type MenuTarget } from '@/components/WordMenu';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Deck, Word } from '@/types';
import { ChevronLeft, List, Star } from 'lucide-react-native';
import * as React from 'react';
import { memo, useCallback, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

const ROW_HEIGHT = 52;
const LONG_PRESS_MS = 300; // React Native's default is 500 ms

type RowProps = {
  word: Word;
  index: number;
  selected: boolean;
  hard: boolean;
  hasTranscription: boolean;
  showStars: boolean;
  onOpen: (index: number) => void;
  onMenu: (word: Word) => void;
};

// One table row. Memoised, so opening the menu doesn't re-render every row.
const WordRow = memo(function Row({
  word,
  index,
  selected,
  hard,
  hasTranscription,
  showStars,
  onOpen,
  onMenu,
}: RowProps) {
  return (
    <Pressable
      style={{ height: ROW_HEIGHT }}
      className={cn(
        'border-border active:bg-accent flex-row items-center border-b px-4',
        selected && 'bg-muted',
      )}
      delayLongPress={LONG_PRESS_MS}
      onPress={() => onOpen(index)}
      onLongPress={() => onMenu(word)}>
      <Text variant="muted" className="w-10">
        {index + 1}
      </Text>
      <Text className="flex-1 font-medium" numberOfLines={2}>
        {word.main}
      </Text>
      {hasTranscription ? (
        <Text variant="muted" className="flex-1" numberOfLines={2}>
          {word.transcription}
        </Text>
      ) : null}
      <Text className="flex-1" numberOfLines={2}>
        {word.translation}
      </Text>
      {showStars ? (
        <View className="w-5 items-end">
          {hard ? (
            <Icon
              as={Star}
              size={14}
              className="text-primary"
              fill="currentColor"
            />
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
});

type Props = {
  header: React.ReactNode;
  footer?: React.ReactNode;
  deck: Deck;
  words: Word[];
  selectedIndex: number;
  emptyText: string;
  showStars: boolean; // mark hard words with a star
  onOpen: (index: number) => void;
  isHard: (word: Word) => boolean;
  onToggleHard: (word: Word) => void;
  onShowAll?: () => void; // shows a "Всички думи" button when the list is empty
};

// Table with the words. Tap a word to open it as a card,
// long press it for the menu.
export default function WordListScreen({
  header,
  footer,
  deck,
  words,
  selectedIndex,
  emptyText,
  showStars,
  onOpen,
  isHard,
  onToggleHard,
  onShowAll,
}: Props) {
  const hasTranscription = deck.transcriptionLabel !== null;
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  const openMenu = useCallback(
    (word: Word) => setMenu({ word, text: word.main }),
    [],
  );

  return (
    <View className="flex-1">
      {header}

      <View className="border-border h-10 flex-row items-center border-b px-4">
        <Text variant="muted" className="w-10 font-medium">
          #
        </Text>
        <Text variant="muted" className="flex-1 font-medium" numberOfLines={1}>
          {deck.mainLabel}
        </Text>
        {hasTranscription ? (
          <Text variant="muted" className="flex-1 font-medium" numberOfLines={1}>
            {deck.transcriptionLabel}
          </Text>
        ) : null}
        <Text variant="muted" className="flex-1 font-medium" numberOfLines={1}>
          {deck.translationLabel}
        </Text>
        {showStars ? <View className="w-5" /> : null}
      </View>

      <FlatList
        data={words}
        keyExtractor={word => String(word.id)}
        initialScrollIndex={
          words.length > 0
            ? Math.max(0, Math.min(selectedIndex - 3, words.length - 1))
            : undefined
        }
        getItemLayout={(_, index) => ({
          length: ROW_HEIGHT,
          offset: ROW_HEIGHT * index,
          index,
        })}
        ListEmptyComponent={
          <View className="items-center gap-3 px-8 pt-24">
            <View className="bg-muted rounded-full p-4">
              <Icon as={Star} size={24} className="text-muted-foreground" />
            </View>
            <Text variant="muted" className="text-center">
              {emptyText}
            </Text>
            {onShowAll ? (
              <Button className="mt-2" onPress={onShowAll}>
                <Icon as={List} size={16} ></Icon>
                <Text>Всички думи</Text>
              </Button>
            ) : null}
          </View>
        }
        renderItem={({ item, index }) => (
          <WordRow
            word={item}
            index={index}
            selected={index === selectedIndex}
            hard={showStars && isHard(item)}
            hasTranscription={hasTranscription}
            showStars={showStars}
            onOpen={onOpen}
            onMenu={openMenu}
          />
        )}
      />

      {footer ? (
        <View className="border-border flex-row gap-2 border-t px-4 py-3">
          {footer}
        </View>
      ) : null}

      <WordMenu
        target={menu}
        isHard={menu ? isHard(menu.word) : false}
        onToggleHard={() => menu && onToggleHard(menu.word)}
        onClose={() => setMenu(null)}
      />
    </View>
  );
}
