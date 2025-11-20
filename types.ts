export enum GameMode {
  DEFINITION = 'DEFINITION',
  FILL_BLANK = 'FILL_BLANK',
  LETTER_BLOCKS = 'LETTER_BLOCKS', // New: Word Scramble
  TRUE_FALSE = 'TRUE_FALSE',       // New: Rapid verification
  SYNONYM_ANTONYM = 'SYNONYM_ANTONYM',
}

export interface WordItem {
  word: string;
  definition?: string;
  contextSentence?: string;
}

export interface QuizQuestion {
  id: string;
  type: GameMode;
  questionText: string;
  correctAnswer: string;
  options: string[]; 
  explanation?: string;
  displayedWord?: string; // Specific for True/False mode to show the target word
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  condition: (stats: UserProfile) => boolean;
}

export interface Sticker {
  id: string;
  icon: string;
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface GameState {
  status: 'IDLE' | 'LOADING' | 'PLAYING' | 'RESULT' | 'SHOP'; // Added SHOP
  score: number;
  streak: number;
  totalQuestions: number;
  currentQuestionIndex: number;
  questions: QuizQuestion[];
  earnedBadges: string[];
  earnedCoins: number; // Track coins earned in session
}

export interface UserProfile {
  username: string;
  xp: number;
  level: number;
  gamesPlayed: number;
  badges: string[]; 
  starCoins: number; // New Currency
  unlockedStickers: string[]; // Inventory
}