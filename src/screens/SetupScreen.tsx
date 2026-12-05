import React, {useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {WorkBook} from 'xlsx';
import AppButton from '../components/AppButton';
import Chips from '../components/Chips';
import {getHeaders, makeDeck, pickWorkbook, readSheet} from '../excel';
import {colors} from '../theme';
import {Deck} from '../types';

type Props = {
  onDone: (deck: Deck) => void;
  onCancel?: () => void; // shown only when there is already a loaded file
};

// Choose an Excel file, a sheet and which columns hold the words.
export default function SetupScreen({onDone, onCancel}: Props) {
  const [workbook, setWorkbook] = useState<WorkBook | null>(null);
  const [sheetIndex, setSheetIndex] = useState<number | null>(null);
  const [rows, setRows] = useState<string[][]>([]);
  const [mainCol, setMainCol] = useState<number | null>(null);
  const [transcriptionCol, setTranscriptionCol] = useState<number | null>(null);
  const [translationCol, setTranslationCol] = useState<number | null>(null);

  const headers = getHeaders(rows);

  const chooseSheet = (book: WorkBook, index: number | null) => {
    setSheetIndex(index);
    setRows(index === null ? [] : readSheet(book, book.SheetNames[index]));
    setMainCol(null);
    setTranscriptionCol(null);
    setTranslationCol(null);
  };

  const chooseFile = async () => {
    try {
      const book = await pickWorkbook();
      if (book) {
        setWorkbook(book);
        chooseSheet(book, 0); // the first sheet is selected by default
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
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppButton
          title={workbook ? 'Друг файл' : 'Изберете файл'}
          onPress={chooseFile}
          style={styles.fileButton}
        />

        {workbook ? (
          <>
            <Text style={styles.header}>Лист</Text>
            <Chips
              options={workbook.SheetNames}
              selected={sheetIndex}
              onSelect={index => chooseSheet(workbook, index)}
            />
          </>
        ) : null}

        {headers.length > 0 ? (
          <>
            <Text style={styles.header}>Главен език</Text>
            <Chips
              options={headers}
              selected={mainCol}
              onSelect={setMainCol}
              disabled={usedBy(transcriptionCol, translationCol)}
            />

            <Text style={styles.header}>Транскрипция (по избор)</Text>
            <Chips
              options={headers}
              selected={transcriptionCol}
              onSelect={setTranscriptionCol}
              disabled={usedBy(mainCol, translationCol)}
            />

            <Text style={styles.header}>Втори език</Text>
            <Chips
              options={headers}
              selected={translationCol}
              onSelect={setTranslationCol}
              disabled={usedBy(mainCol, transcriptionCol)}
            />
          </>
        ) : sheetIndex !== null ? (
          <Text style={styles.hint}>Листът е празен.</Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {onCancel ? (
          <AppButton title="Отказ" onPress={onCancel} color={colors.disabled} />
        ) : null}
        <AppButton
          title="Приложи"
          onPress={apply}
          disabled={mainCol === null || translationCol === null}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 10,
  },
  fileButton: {
    flex: 0,
  },
  header: {
    fontSize: 22,
    color: 'black',
    marginTop: 14,
  },
  hint: {
    fontSize: 16,
    color: colors.disabled,
    marginTop: 14,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
});
