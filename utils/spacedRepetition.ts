
import { Flashcard } from '../types';

/**
 * SuperMemo-2 Algorithm variant
 * score: 0-100 (mapped to 0-5 for SM2)
 */
export const updateCardSM2 = (card: Flashcard, score: number): Flashcard => {
  const q = Math.floor(score / 20); // Scale 0-100 to 0-5
  let { repetition, interval, easiness } = card;

  if (q >= 3) {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easiness);
    }
    repetition += 1;
  } else {
    repetition = 0;
    interval = 1;
  }

  easiness = easiness + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easiness < 1.3) easiness = 1.3;

  const nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;

  return {
    ...card,
    repetition,
    interval,
    easiness,
    nextReview,
    lastScore: score
  };
};

export const calculateScore = (userText: string, keywords: string[]): number => {
  if (keywords.length === 0) return 0;
  const lowerUserText = userText.toLowerCase();
  let matches = 0;
  keywords.forEach(kw => {
    if (lowerUserText.includes(kw.toLowerCase())) matches++;
  });
  return Math.round((matches / keywords.length) * 100);
};
