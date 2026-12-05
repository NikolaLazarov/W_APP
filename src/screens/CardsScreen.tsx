import React, {useEffect, useRef, useState} from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import AppButton from '../components/AppButton';
import WordMenu from '../components/WordMenu';
import {colors} from '../theme';
import {Deck, Word} from '../types';

type Props = {
  deck: Deck;
  words: Word[];
  index: number; // current word
  color: string;
  onIndexChange: (index: number) => void;
  isHard: (word: Word) => boolean;
  onToggleHard: (word: Word) => void;
  onBack: () => void;
};

// Word cards. Swipe up/down for the next word, left/right for the translation.
// Long press on a card opens a menu.
export default function CardsScreen({
  deck,
  words,
  index,
  color,
  onIndexChange,
  isHard,
  onToggleHard,
  onBack,
}: Props) {
  const {width} = useWindowDimensions();
  const [pageHeight, setPageHeight] = useState(0);
  const [menu, setMenu] = useState<{word: Word; text: string} | null>(null);
  const listRef = useRef<FlatList<Word>>(null);

  // e.g. the last hard word was removed
  useEffect(() => {
    if (words.length === 0) {
      onBack();
    }
  }, [words.length, onBack]);

  const goTo = (newIndex: number) => {
    listRef.current?.scrollToIndex({index: newIndex, animated: false});
    onIndexChange(newIndex);
  };

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(event.nativeEvent.contentOffset.y / pageHeight);
    onIndexChange(Math.max(0, Math.min(newIndex, words.length - 1)));
  };

  const renderCard = (
    word: Word,
    number: number,
    label: string,
    text: string,
    subText: string,
  ) => (
    <Pressable style={styles.card} onLongPress={() => setMenu({word, text})}>
      <View style={styles.cardTop}>
        <Text style={styles.cardLabel}>{label}</Text>
        <Text style={styles.cardLabel}>{number}</Text>
      </View>
      <View style={styles.cardCenter}>
        <Text style={styles.word}>{text}</Text>
        {subText ? <Text style={styles.transcription}>{subText}</Text> : null}
      </View>
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <View
        style={styles.cards}
        onLayout={e => setPageHeight(e.nativeEvent.layout.height)}>
        {pageHeight > 0 && words.length > 0 ? (
          // Outer list scrolls left/right between the two languages,
          // the inner one scrolls up/down between the words.
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}>
            <FlatList
              ref={listRef}
              style={{width: width * 2}}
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
              renderItem={({item, index: i}) => (
                <View
                  style={[styles.page, {height: pageHeight, width: width * 2}]}>
                  <View style={{width}}>
                    {renderCard(
                      item,
                      i + 1,
                      deck.mainLabel,
                      item.main,
                      item.transcription,
                    )}
                  </View>
                  <View style={{width}}>
                    {renderCard(
                      item,
                      i + 1,
                      deck.translationLabel,
                      item.translation,
                      '',
                    )}
                  </View>
                </View>
              )}
            />
          </ScrollView>
        ) : null}
      </View>

      <View style={styles.footer}>
        <View style={styles.footerRow}>
          <AppButton title="↑" color={color} onPress={() => goTo(0)} />
          <Text style={styles.counter}>
            {Math.min(index, words.length - 1) + 1} / {words.length}
          </Text>
          <AppButton
            title="↓"
            color={color}
            onPress={() => goTo(words.length - 1)}
          />
        </View>
        <View style={styles.footerRow}>
          <AppButton title="Назад" color={color} onPress={onBack} />
        </View>
      </View>

      <WordMenu
        text={menu?.text ?? null}
        isHard={menu ? isHard(menu.word) : false}
        onToggleHard={() => menu && onToggleHard(menu.word)}
        onClose={() => setMenu(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  cards: {
    flex: 1,
  },
  page: {
    flexDirection: 'row',
  },
  card: {
    flex: 1,
    margin: 24,
    padding: 12,
    backgroundColor: colors.white,
    borderRadius: 8,
    elevation: 6,
    shadowColor: 'black',
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 18,
    color: colors.text,
  },
  cardCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  word: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'center',
  },
  transcription: {
    fontSize: 26,
    color: 'black',
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    padding: 8,
    gap: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  counter: {
    flex: 1,
    fontSize: 18,
    color: colors.text,
    textAlign: 'center',
  },
});
