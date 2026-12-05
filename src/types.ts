export type Word = {
  id: number; // unique number of the row in the sheet
  main: string;
  transcription: string;
  translation: string;
};

export type Deck = {
  mainLabel: string;
  transcriptionLabel: string | null; // null when there is no transcription column
  translationLabel: string;
  words: Word[];
};
