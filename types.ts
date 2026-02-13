
export interface Flashcard {
  id: string;
  word: string;
  translation: string;
  sentence: string;
  sentenceTranslation: string;
  imageUrl: string | null;
  audioBase64: string | null;
  isMarked: boolean;
  createdAt: number;
}

export type ViewState = 'dashboard' | 'create' | 'player' | 'settings';
