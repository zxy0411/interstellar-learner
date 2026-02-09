
export interface Hotspot {
  id: string;
  x: number; // percentage
  y: number; // percentage
  label: string;
}

export enum FlashcardMode {
  MODE_A = 'MODE_A', // 语义模式
  MODE_B = 'MODE_B'  // 视觉锚点
}

export interface Flashcard {
  id: string;
  subjectId: string;
  front: string;
  back: string;
  keywords: string[];
  imageUrl?: string;
  hotspots: Hotspot[];
  nextReview: number;
  interval: number;
  repetition: number;
  easiness: number;
  lastScore: number;
}

export interface Subject {
  id: string;
  name: string;
  parentId: string | null;
  level: 'category' | 'subject' | 'book' | 'chapter';
  documentUrl?: string; 
  documentType?: 'pdf' | 'text' | 'image' | 'word' | 'ppt';
  documentName?: string;
}

export interface ScheduleTask {
  id: string;
  day: number;
  timeSlot: number;
  subjectId: string;
  isCompleted: boolean;
}

export interface ProgressData {
  date: string;
  value: number; 
}

export type ThemeType = 'night' | 'day';
export type LanguageType = 'zh' | 'en';

export interface AppSettings {
  theme: ThemeType;
  language: LanguageType;
}
