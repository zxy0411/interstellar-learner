
export interface Hotspot {
  id: string;
  x: number; // percentage
  y: number; // percentage
  label: string;
}

export enum FlashcardMode {
  MODE_A = 'MODE_A', // Full vs Keywords
  MODE_B = 'MODE_B'  // Q&A with Hotspots
}

export interface Flashcard {
  id: string;
  subjectId: string;
  front: string;
  back: string;
  keywords: string[];
  imageUrl?: string;
  hotspots?: Hotspot[];
  nextReview: number; // timestamp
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
}

export interface ScheduleTask {
  id: string;
  day: number; // 0-6 (Mon-Sun)
  timeSlot: number; // 8, 10, 12...
  subjectId: string;
  isCompleted: boolean;
}
