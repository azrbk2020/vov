import Dexie, { type Table } from 'dexie';
import type {
  LeitnerCardProgress,
  StudySessionRecord,
  UserAnswer,
  UserProgress,
} from '../types/history';

export class VovHistoryDatabase extends Dexie {
  userProgress!: Table<UserProgress, string>;
  userAnswers!: Table<UserAnswer, number>;
  leitnerProgress!: Table<LeitnerCardProgress, string>;
  studySessions!: Table<StudySessionRecord, number>;

  constructor() {
    super('VovEge2027Database');
    this.version(1).stores({
      userProgress: 'id, updatedAt',
      userAnswers: '++id, questionId, topicId, periodId, category, isCorrect, timestamp',
      leitnerProgress: 'cardId, box, nextReviewAt',
      studySessions: '++id, mode, timestamp',
    });
  }
}

export const db = new VovHistoryDatabase();

export const LEITNER_INTERVALS_DAYS: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1,
  2: 2,
  3: 4,
  4: 7,
  5: 14,
};

export const DAY_MS = 24 * 60 * 60 * 1000;
