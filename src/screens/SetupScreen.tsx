import Header from '@/components/Header';
import Options from '@/components/Options';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import {
  getHeaders,
  makeDeck,
  pickWorkbook,
  readSheet,
  type PickedFile,
} from '@/excel';
import type { Deck } from '@/types';
import { FileSpreadsheet } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

type Props = {
  onDone: (deck: Deck) => void;
  onCancel?: () => void; // set only when there is already a loaded file
};

// Choose an Excel file, a sheet and which columns hold the words.
export default function SetupScreen({ onDone, onCancel }: Props) {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [sheetIndex, setSheetIndex] = useState<number | null>(null);
  const [rows, setRows] = useState<string[][]>([]);
  const [mainCol, setMainCol] = useState<number | null>(null);
  const [transcriptionCol, setTranscriptionCol] = useState<number | null>(
    null,
  );
  const [translationCol, setTranslationCol] = useState<number | null>(null);

  const headers = getHeaders(rows);

  const chooseSheet = (picked: PickedFile, index: number | null) => {
    setSheetIndex(index);
    setRows(
      index === null
        ? []
        : readSheet(picked.workbook, picked.workbook.SheetNames[index]),
    );
    setMainCol(null);
    setTranscriptionCol(null);
    setTranslationCol(null);
  };

  const chooseFile = async () => {
    try {
      const picked = await pickWorkbook();
      if (picked) {
        setFile(picked);
        chooseSheet(picked, 0); // the first sheet is selected by default
      }
    } catch (err) {
      console.log('Error reading file:', err);
      Alert.alert('Грешка', 'Файлът не може да бъде прочетен.');
    }
  };

  const apply = () => {
    if (mainCol === null || translationCol === null) {
      return;
    }
    const deck = makeDeck(rows, {
      main: mainCol,
      transcription: transcriptionCol,
      translation: translationCol,
    });
    if (deck.words.length === 0) {
      Alert.alert('Няма думи', 'В избраните колони няма думи.');
      return;
    }
    onDone(deck);
  };

  // A column can be used only for one thing.
  const usedBy = (...cols: (number | null)[]) =>
    cols.filter((c): c is number => c !== null);

  return (
    <View className="flex-1">
      <Header
        title="Нов речник"
        subtitle="Заредете думи от Excel файл"
        onBack={onCancel}
      />

      <ScrollView contentContainerClassName="gap-4 px-4 pb-4">
        <Card>
          <CardHeader>
            <CardTitle>Файл</CardTitle>
            <CardDescription>
              Първият ред трябва да съдържа имената на колоните.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onPress={chooseFile}>
              <Icon as={FileSpreadsheet} size={16} />
              <Text numberOfLines={1}>{file ? file.name : 'Изберете файл'}</Text>
            </Button>
          </CardContent>
        </Card>

        {file ? (
          <Card>
            <CardHeader>
              <CardTitle>Лист</CardTitle>
            </CardHeader>
            <CardContent>
              <Options
                options={file.workbook.SheetNames}
                selected={sheetIndex}
                onSelect={index => chooseSheet(file, index)}
              />
            </CardContent>
          </Card>
        ) : null}

        {headers.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Колони</CardTitle>
              <CardDescription>
                Изберете коя колона какво съдържа.
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-5">
              <View className="gap-2">
                <Text variant="small">Главен език</Text>
                <Options
                  options={headers}
                  selected={mainCol}
                  onSelect={setMainCol}
                  disabled={usedBy(transcriptionCol, translationCol)}
                />
              </View>
              <View className="gap-2">
                <Text variant="small">
                  Транскрипция{' '}
                  <Text className="text-muted-foreground font-normal">
                    (по избор)
                  </Text>
                </Text>
                <Options
                  options={headers}
                  selected={transcriptionCol}
                  onSelect={setTranscriptionCol}
                  disabled={usedBy(mainCol, translationCol)}
                />
              </View>
              <View className="gap-2">
                <Text variant="small">Втори език</Text>
                <Options
                  options={headers}
                  selected={translationCol}
                  onSelect={setTranslationCol}
                  disabled={usedBy(mainCol, transcriptionCol)}
                />
              </View>
            </CardContent>
          </Card>
        ) : sheetIndex !== null ? (
          <Text variant="muted" className="text-center">
            Листът е празен.
          </Text>
        ) : null}
      </ScrollView>

      <View className="border-border border-t px-4 py-3">
        <Button
          size="lg"
          onPress={apply}
          disabled={mainCol === null || translationCol === null}>
          <Text>Приложи</Text>
        </Button>
      </View>
    </View>
  );
}
