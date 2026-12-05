import Header from '@/components/Header';
import WordMenu, { type MenuTarget } from '@/components/WordMenu';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { Deck, Word } from '@/types';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Ellipsis,
  Star,
} from 'lucide-react-native';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

const LONG_PRESS_MS = 300; // React Native's default is 500 ms

type CardProps = {
  word: Word;
  label: string;
  text: string;
  subText: string;
  hard: boolean;
  width: number;
  onMenu: (word: Word, text: string) => void;
};

// One side of a word card. Memoised, so opening the menu or moving to the
// next word doesn't re-render every card the list keeps mounted.
const WordCard = memo(function CardSide({
  word,
  label,
  text,
  subText,
  hard,
  width,
  onMenu,
}: CardProps) {
  return (
    <Pressable
      className="flex-1 px-4 py-2"
      style={{ width }}
      delayLongPress={LONG_PRESS_MS}
      onLongPress={() => onMenu(word, text)}>
      <Card className="flex-1 gap-0 px-5 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-muted-foreground text-sm font-medium uppercase tracking-wider">
            {label}
          </Text>
          <View className="flex-row items-center">
            {hard ? (
              <Icon
                as={Star}
                size={16}
                className="text-primary"
                fill="currentColor"
              />
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              className="-mr-2"
              onPress={() => onMenu(word, text)}>
              <Icon as={Ellipsis} size={18} className="text-muted-foreground" />
            </Button>
          </View>
        </View>

        <View className="flex-1 items-center justify-center gap-3">
          <Text className="text-center text-4xl font-semibold tracking-tight">
            {text}
          </Text>
          {subText ? (
            <Text className="text-muted-foreground text-center text-xl">
              {subText}
            </Text>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
});

type Props = {
  title: string;
  deck: Deck;
  words: Word[];
  index: number; // current word
  onIndexChange: (index: number) => void;
  isHard: (word: Word) => boolean;
  onToggleHard: (word: Word) => void;
  onBack: () => void;
};

// Word cards. Swipe up/down for the next word, left/right for the translation.
// Long press a card (or tap ⋯) for the menu.
export default function CardsScreen({
  title,
  deck,
  words,
  index,
  onIndexChange,
  isHard,
  onToggleHard,
  onBack,
}: Props) {
  const { width } = useWindowDimensions();
  const [pageHeight, setPageHeight] = useState(0);
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  const listRef = useRef<FlatList<Word>>(null);

  // e.g. the last hard word was removed
  useEffect(() => {
    if (words.length === 0) {
      onBack();
    }
  }, [words.length, onBack]);

  const goTo = (newIndex: number) => {
    listRef.current?.scrollToIndex({ index: newIndex, animated: false });
    onIndexChange(newIndex);
  };

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(event.nativeEvent.contentOffset.y / pageHeight);
    onIndexChange(Math.max(0, Math.min(newIndex, words.length - 1)));
  };

  const openMenu = useCallback(
    (word: Word, text: string) => setMenu({ word, text }),
    [],
  );

  const current = Math.min(index, words.length - 1) + 1;

  return (
    <View className="flex-1">
      <Header
        title={title}
        onBack={onBack}
        right={
          <Text variant="muted" className="font-medium">
            {current} / {words.length}
          </Text>
        }
      />

      <View
        className="flex-1"
        onLayout={e => setPageHeight(e.nativeEvent.layout.height)}>
        {pageHeight > 0 && words.length > 0 ? (
          // The outer list scrolls left/right between the two languages,
          // the inner one scrolls up/down between the words.
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}>
            <FlatList
              ref={listRef}
              style={{ width: width * 2 }}
              data={words}
              keyExtractor={word => String(word.id)}
              pagingEnabled
              showsVerticalScrollIndicator={false}
              initialScrollIndex={Math.min(index, words.length - 1)}
              getItemLayout={(_, i) => ({
                length: pageHeight,
                offset: pageHeight * i,
                index: i,
              })}
              onMomentumScrollEnd={onScrollEnd}
              renderItem={({ item }) => (
                <View className="flex-row" style={{ height: pageHeight }}>
                  <WordCard
                    word={item}
                    label={deck.mainLabel}
                    text={item.main}
                    subText={item.transcription}
                    hard={isHard(item)}
                    width={width}
                    onMenu={openMenu}
                  />
                  <WordCard
                    word={item}
                    label={deck.translationLabel}
                    text={item.translation}
                    subText=""
                    hard={isHard(item)}
                    width={width}
                    onMenu={openMenu}
                  />
                </View>
              )}
            />
          </ScrollView>
        ) : null}
      </View>

      <View className="flex-row gap-2 px-4 pb-3 pt-2">
        <Button className="flex-1" onPress={() => goTo(0)}>
          <Icon as={ArrowUpToLine} size={16} />
          <Text>Първа</Text>
        </Button>
        <Button className="flex-1" onPress={() => goTo(words.length - 1)}>
          <Icon as={ArrowDownToLine} size={16} />
          <Text>Последна</Text>
        </Button>
      </View>

      <WordMenu
        target={menu}
        isHard={menu ? isHard(menu.word) : false}
        onToggleHard={() => menu && onToggleHard(menu.word)}
        onClose={() => setMenu(null)}
      />
    </View>
  );
}
