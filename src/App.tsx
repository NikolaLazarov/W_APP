import React, {useEffect, useState} from 'react';
import {BackHandler, StatusBar, StyleSheet} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import AppButton from './components/AppButton';
import CardsScreen from './screens/CardsScreen';
import SetupScreen from './screens/SetupScreen';
import WordListScreen from './screens/WordListScreen';
import {colors} from './theme';
import {Deck, Word} from './types';

type Page = 'setup' | 'list' | 'cards';

export default function App() {
  const [deck, setDeck] = useState<Deck | null>(null);
  const [hardWords, setHardWords] = useState<Word[]>([]);
  const [page, setPage] = useState<Page>('setup');
  const [hardMode, setHardMode] = useState(false); // showing "Трудни думи" instead of all words
  const [selectedAll, setSelectedAll] = useState(0);
  const [selectedHard, setSelectedHard] = useState(0);

  // Returns true when there was somewhere to go back to.
  const goBack = () => {
    if (page === 'cards') {
      setPage('list');
      return true;
    }
    if (page === 'list' && hardMode) {
      setHardMode(false);
      return true;
    }
    if (page === 'setup' && deck) {
      setPage('list');
      return true;
    }
    return false;
  };

  // Android back button
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  });

  const openDeck = (newDeck: Deck) => {
    setDeck(newDeck);
    setHardWords([]);
    setSelectedAll(0);
    setSelectedHard(0);
    setHardMode(false);
    setPage('list');
  };

  const isHard = (word: Word) => hardWords.some(w => w.id === word.id);

  const toggleHard = (word: Word) => {
    if (isHard(word)) {
      const rest = hardWords.filter(w => w.id !== word.id);
      setHardWords(rest);
      setSelectedHard(i => Math.max(0, Math.min(i, rest.length - 1)));
    } else {
      setHardWords([...hardWords, word]);
    }
  };

  const renderPage = () => {
    if (page === 'setup' || !deck) {
      return (
        <SetupScreen onDone={openDeck} onCancel={deck ? goBack : undefined} />
      );
    }

    const words = hardMode ? hardWords : deck.words;
    const selected = hardMode ? selectedHard : selectedAll;
    const setSelected = hardMode ? setSelectedHard : setSelectedAll;
    const color = hardMode ? colors.hard : colors.primary;

    if (page === 'cards') {
      return (
        <CardsScreen
          deck={deck}
          words={words}
          index={selected}
          color={color}
          onIndexChange={setSelected}
          isHard={isHard}
          onToggleHard={toggleHard}
          onBack={goBack}
        />
      );
    }

    return (
      <WordListScreen
        title={
          hardMode
            ? `Трудни думи (${hardWords.length})`
            : `Всички думи (${deck.words.length})`
        }
        deck={deck}
        words={words}
        selectedIndex={selected}
        color={color}
        onOpen={index => {
          setSelected(index);
          setPage('cards');
        }}
        footer={
          hardMode ? (
            <AppButton title="Назад" color={colors.hard} onPress={goBack} />
          ) : (
            <>
              <AppButton
                title="Нов файл"
                color={colors.disabled}
                onPress={() => setPage('setup')}
              />
              <AppButton
                title={`Трудни думи (${hardWords.length})`}
                color={colors.hard}
                onPress={() => setHardMode(true)}
              />
            </>
          )
        }
      />
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.app}>
        <StatusBar barStyle="dark-content" />
        {renderPage()}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
