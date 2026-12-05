import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
  types,
} from '@react-native-documents/picker';
import { readFile } from '@dr.pogodin/react-native-fs';
import * as XLSX from 'xlsx';
import { Deck } from './types';

export type Columns = {
  main: number;
  transcription: number | null;
  translation: number;
};

export type PickedFile = {
  name: string;
  workbook: XLSX.WorkBook;
};

// Opens the file picker and reads the chosen Excel file.
// Returns null when the user cancels.
export async function pickWorkbook(): Promise<PickedFile | null> {
  try {
    // Show only Excel files (.xlsx and the older .xls)
    const [file] = await pick({ type: [types.xlsx, types.xls] });
    const name = file.name ?? 'words.xlsx';
    // Copy the picked file into the app's cache, so it can be read.
    const [copy] = await keepLocalCopy({
      files: [{ uri: file.uri, fileName: name }],
      destination: 'cachesDirectory',
    });
    if (copy.status !== 'success') {
      throw new Error(copy.copyError);
    }
    const path = decodeURIComponent(copy.localUri.replace('file://', ''));
    const base64 = await readFile(path, 'base64');
    return { name, workbook: XLSX.read(base64, { type: 'base64' }) };
  } catch (err) {
    if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
      return null;
    }
    throw err;
  }
}

// Returns all rows of a sheet as text. The first row is the header row.
export function readSheet(
  workbook: XLSX.WorkBook,
  sheetName: string,
): string[][] {
  const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[sheetName], {
    header: 1,
    defval: '',
    blankrows: false,
  });
  return rows.map(row =>
    row.map(cell => (cell == null ? '' : String(cell).trim())),
  );
}

// Column names from the header row. Empty names become "Колона N".
export function getHeaders(rows: string[][]): string[] {
  const count = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const first = rows[0] ?? [];
  return Array.from({ length: count }, (_, i) => first[i] || `Колона ${i + 1}`);
}

export function makeDeck(rows: string[][], columns: Columns): Deck {
  const headers = getHeaders(rows);
  const words = rows
    .slice(1)
    .map((row, i) => ({
      id: i + 1,
      main: row[columns.main] ?? '',
      transcription:
        columns.transcription === null ? '' : row[columns.transcription] ?? '',
      translation: row[columns.translation] ?? '',
    }))
    .filter(word => word.main !== '' || word.translation !== '');

  return {
    mainLabel: headers[columns.main],
    transcriptionLabel:
      columns.transcription === null ? null : headers[columns.transcription],
    translationLabel: headers[columns.translation],
    words,
  };
}
