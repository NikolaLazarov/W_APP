import React from 'react';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';
import { Deck, Word } from '../types';
import WordMenu from '../components/WordMenu';

const ROW_HEIGHT = 50;

type Props = {
  title: string;
  deck: Deck;
  words: Word[];
  selectedIndex: number;
  color: string; // color of the selected row
  onOpen: (index: number) => void;
  isHard: (word: Word) => boolean;
  onToggleHard: (word: Word) => void;
  footer: React.ReactNode;
};

// Table with all words. Tapping a word opens it as a card.
export default function WordListScreen({
  title,
  deck,
  words,
  selectedIndex,
  color,
  onOpen,
  isHard,
  onToggleHard,
  footer,
}: Props) {
  const hasTranscription = deck.transcriptionLabel !== null;
  const [menu, setMenu] = useState<{ word: Word; text: string } | null>(null);


  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>

      <View style={[styles.row, styles.headerRow]}>
        <Text style={[styles.number, styles.headerText]}>#</Text>
        <Text style={[styles.cell, styles.headerText]}>{deck.mainLabel}</Text>
        {hasTranscription ? (
          <Text style={[styles.cell, styles.headerText]}>
            {deck.transcriptionLabel}
          </Text>
        ) : null}
        <Text style={[styles.cell, styles.headerText]}>
          {deck.translationLabel}
        </Text>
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
        ListEmptyComponent={<Text style={styles.empty}>Няма думи</Text>}
        renderItem={({ item, index }) => {
          const isSelected = index === selectedIndex;
          const textStyle = [styles.cell, isSelected && styles.selectedText];
          return (
            <TouchableOpacity
              style={[styles.row, isSelected && { backgroundColor: color }]}
              onPress={() => onOpen(index)}>
              <Text style={[styles.number, isSelected && styles.selectedText]}>
                {index + 1}
              </Text>
              <Text style={textStyle} numberOfLines={2}>
                {item.main}
              </Text>
              {hasTranscription ? (
                <Text style={textStyle} numberOfLines={2}>
                  {item.transcription}
                </Text>
              ) : null}
              <Text style={textStyle} numberOfLines={2}>
                {item.translation}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
      <WordMenu
        text={menu?.text ?? null}
        isHard={menu ? isHard(menu.word) : false}
        onToggleHard={() => menu && onToggleHard(menu.word)}
        onClose={() => setMenu(null)}
      />
      <View style={styles.footer}>{footer}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'black',
    padding: 12,
  },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.text,
  },
  headerRow: {
    height: 40,
  },
  headerText: {
    fontWeight: 'bold',
  },
  number: {
    width: 40,
    fontSize: 15,
    color: colors.text,
  },
  cell: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    textAlign: 'center',
  },
  selectedText: {
    color: colors.white,
    fontWeight: '500',
  },
  empty: {
    fontSize: 18,
    color: colors.disabled,
    textAlign: 'center',
    marginTop: 40,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
});
