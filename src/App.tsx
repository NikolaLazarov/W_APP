import Header from '@/components/Header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import CardsScreen from '@/screens/CardsScreen';
import SetupScreen from '@/screens/SetupScreen';
import WordListScreen from '@/screens/WordListScreen';
import type { Deck, Word } from '@/types';
import { PortalHost } from '@rn-primitives/portal';
import { FileUp, Moon, Star, Sun } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useEffect, useState } from 'react';
import { BackHandler, StatusBar, StyleSheet, View } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

type Page = 'setup' | 'list' | 'cards';

const countWords = (n: number) => `${n} ${n === 1 ? 'дума' : 'думи'}`;

export default function App() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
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
    const title = hardMode ? 'Трудни думи' : 'Всички думи';

    if (page === 'cards') {
      return (
        <CardsScreen
          title={title}
          deck={deck}
          words={words}
          index={selected}
          onIndexChange={setSelected}
          isHard={isHard}
          onToggleHard={toggleHard}
          onBack={goBack}
        />
      );
    }

    return (
      <WordListScreen
        header={
          <Header
            title={title}
            subtitle={countWords(words.length)}
            onBack={hardMode ? goBack : undefined}
            right={
              hardMode ? null : (
                <Button variant="ghost" size="icon" onPress={toggleColorScheme}>
                  <Icon as={colorScheme === 'dark' ? Sun : Moon} size={18} />
                </Button>
              )
            }
          />
        }
        footer={
          hardMode ? null : (
            <>
              <Button
                variant="outline"
                className="flex-1"
                onPress={() => setPage('setup')}>
                <Icon as={FileUp} size={16} />
                <Text>Нов файл</Text>
              </Button>
              <Button className="flex-1" onPress={() => setHardMode(true)}>
                <Icon as={Star} size={16} />
                <Text>Трудни</Text>
                <Badge variant="secondary" className="px-1.5 py-0">
                  <Text>{hardWords.length}</Text>
                </Badge>
              </Button>
            </>
          )
        }
        deck={deck}
        words={words}
        selectedIndex={selected}
        emptyText="Няма трудни думи. Задръжте върху дума, за да я добавите."
        onShowAll={hardMode ? () => setHardMode(false) : undefined}
        showStars={!hardMode}
        onOpen={index => {
          setSelected(index);
          setPage('cards');
        }}
        isHard={isHard}
        onToggleHard={toggleHard}
      />
    );
  };

  return (
    <SafeAreaProvider>
      <View className="bg-background flex-1">
        <StatusBar
          barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        />
        <SafeAreaView style={styles.fill}>{renderPage()}</SafeAreaView>
        <PortalHost />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
