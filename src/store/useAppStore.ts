import { create } from 'zustand';
import { DAY_MS, db, LEITNER_INTERVALS_DAYS } from '../db/dexieDb';
import type {
  AnalyticsCategory,
  AppSectionId,
  LeitnerCardProgress,
  PracticeMode,
  StudySessionRecord,
  UserAnswer,
  UserProgress,
  WarPeriodId,
} from '../types/history';

interface AppState {
  isHydrated: boolean;
  activeSection: AppSectionId;
  selectedItemId: string | null;
  globalSearchQuery: string;
  studiedTopicIds: string[];
  studiedOperationIds: string[];
  studiedCommanderIds: string[];
  studiedHeroIds: string[];
  answers: UserAnswer[];
  leitnerMap: Record<string, LeitnerCardProgress>;
  sessions: StudySessionRecord[];
  practicePreset: { mode?: PracticeMode; topicId?: string; periodId?: WarPeriodId } | null;

  hydrate: (allCardIds: string[]) => Promise<void>;
  navigateTo: (section: AppSectionId, itemId?: string | null) => void;
  startPracticeWithPreset: (preset: { mode?: PracticeMode; topicId?: string; periodId?: WarPeriodId }) => void;
  setGlobalSearchQuery: (query: string) => void;
  toggleTopicStudied: (topicId: string) => Promise<void>;
  markOperationStudied: (opId: string) => Promise<void>;
  markCommanderStudied: (cmdId: string) => Promise<void>;
  markHeroStudied: (heroId: string) => Promise<void>;
  recordAnswer: (answer: Omit<UserAnswer, 'id' | 'timestamp'>) => Promise<void>;
  recordSession: (session: Omit<StudySessionRecord, 'id' | 'timestamp'>) => Promise<void>;
  reviewLeitnerCard: (cardId: string, isCorrect: boolean) => Promise<void>;
  resetAllProgress: (allCardIds: string[]) => Promise<void>;
}

const DEFAULT_PROGRESS: UserProgress = {
  id: 'default',
  studiedTopicIds: [],
  studiedOperationIds: [],
  studiedCommanderIds: [],
  studiedHeroIds: [],
  lastSection: 'home',
  lastItemId: undefined,
  updatedAt: Date.now(),
};

export const useAppStore = create<AppState>((set, get) => ({
  isHydrated: false,
  activeSection: 'home',
  selectedItemId: null,
  globalSearchQuery: '',
  studiedTopicIds: [],
  studiedOperationIds: [],
  studiedCommanderIds: [],
  studiedHeroIds: [],
  answers: [],
  leitnerMap: {},
  sessions: [],
  practicePreset: null,

  hydrate: async (allCardIds: string[]) => {
    try {
      let progress = await db.userProgress.get('default');
      if (!progress) {
        progress = { ...DEFAULT_PROGRESS, updatedAt: Date.now() };
        await db.userProgress.put(progress);
      }

      const [answers, existingLeitner, sessions] = await Promise.all([
        db.userAnswers.orderBy('timestamp').toArray(),
        db.leitnerProgress.toArray(),
        db.studySessions.orderBy('timestamp').reverse().toArray(),
      ]);

      const leitnerMap: Record<string, LeitnerCardProgress> = {};
      for (const lp of existingLeitner) {
        leitnerMap[lp.cardId] = lp;
      }

      const now = Date.now();
      const missingCards: LeitnerCardProgress[] = [];
      for (const cardId of allCardIds) {
        if (!leitnerMap[cardId]) {
          const initialCard: LeitnerCardProgress = {
            cardId,
            box: 1,
            nextReviewAt: now,
            lastReviewedAt: null,
            correctStreak: 0,
            totalReviews: 0,
            lapses: 0,
          };
          leitnerMap[cardId] = initialCard;
          missingCards.push(initialCard);
        }
      }
      if (missingCards.length > 0) {
        await db.leitnerProgress.bulkPut(missingCards);
      }

      set({
        isHydrated: true,
        activeSection: progress.lastSection || 'home',
        selectedItemId: progress.lastItemId ?? null,
        studiedTopicIds: progress.studiedTopicIds || [],
        studiedOperationIds: progress.studiedOperationIds || [],
        studiedCommanderIds: progress.studiedCommanderIds || [],
        studiedHeroIds: progress.studiedHeroIds || [],
        answers,
        leitnerMap,
        sessions,
      });
    } catch {
      const fallbackMap: Record<string, LeitnerCardProgress> = {};
      const now = Date.now();
      for (const cardId of allCardIds) {
        fallbackMap[cardId] = {
          cardId,
          box: 1,
          nextReviewAt: now,
          lastReviewedAt: null,
          correctStreak: 0,
          totalReviews: 0,
          lapses: 0,
        };
      }
      set({ isHydrated: true, leitnerMap: fallbackMap });
    }
  },

  navigateTo: (section, itemId = null) => {
    set({ activeSection: section, selectedItemId: itemId, practicePreset: null });
    const state = get();
    db.userProgress
      .put({
        id: 'default',
        studiedTopicIds: state.studiedTopicIds,
        studiedOperationIds: state.studiedOperationIds,
        studiedCommanderIds: state.studiedCommanderIds,
        studiedHeroIds: state.studiedHeroIds,
        lastSection: section,
        lastItemId: itemId ?? undefined,
        updatedAt: Date.now(),
      })
      .catch(() => {});
  },

  startPracticeWithPreset: (preset) => {
    set({
      practicePreset: preset,
      activeSection: preset.periodId ? 'thematic-tests' : 'practice',
      selectedItemId: null,
    });
  },

  setGlobalSearchQuery: (query) => set({ globalSearchQuery: query }),

  toggleTopicStudied: async (topicId) => {
    const state = get();
    const exists = state.studiedTopicIds.includes(topicId);
    const updated = exists
      ? state.studiedTopicIds.filter((id) => id !== topicId)
      : [...state.studiedTopicIds, topicId];
    set({ studiedTopicIds: updated });
    await db.userProgress.put({
      id: 'default',
      studiedTopicIds: updated,
      studiedOperationIds: state.studiedOperationIds,
      studiedCommanderIds: state.studiedCommanderIds,
      studiedHeroIds: state.studiedHeroIds,
      lastSection: state.activeSection,
      lastItemId: state.selectedItemId ?? undefined,
      updatedAt: Date.now(),
    });
  },

  markOperationStudied: async (opId) => {
    const state = get();
    if (state.studiedOperationIds.includes(opId)) return;
    const updated = [...state.studiedOperationIds, opId];
    set({ studiedOperationIds: updated });
    await db.userProgress.put({
      id: 'default',
      studiedTopicIds: state.studiedTopicIds,
      studiedOperationIds: updated,
      studiedCommanderIds: state.studiedCommanderIds,
      studiedHeroIds: state.studiedHeroIds,
      lastSection: state.activeSection,
      lastItemId: state.selectedItemId ?? undefined,
      updatedAt: Date.now(),
    });
  },

  markCommanderStudied: async (cmdId) => {
    const state = get();
    if (state.studiedCommanderIds.includes(cmdId)) return;
    const updated = [...state.studiedCommanderIds, cmdId];
    set({ studiedCommanderIds: updated });
    await db.userProgress.put({
      id: 'default',
      studiedTopicIds: state.studiedTopicIds,
      studiedOperationIds: state.studiedOperationIds,
      studiedCommanderIds: updated,
      studiedHeroIds: state.studiedHeroIds,
      lastSection: state.activeSection,
      lastItemId: state.selectedItemId ?? undefined,
      updatedAt: Date.now(),
    });
  },

  markHeroStudied: async (heroId) => {
    const state = get();
    if (state.studiedHeroIds.includes(heroId)) return;
    const updated = [...state.studiedHeroIds, heroId];
    set({ studiedHeroIds: updated });
    await db.userProgress.put({
      id: 'default',
      studiedTopicIds: state.studiedTopicIds,
      studiedOperationIds: state.studiedOperationIds,
      studiedCommanderIds: state.studiedCommanderIds,
      studiedHeroIds: updated,
      lastSection: state.activeSection,
      lastItemId: state.selectedItemId ?? undefined,
      updatedAt: Date.now(),
    });
  },

  recordAnswer: async (answerInput) => {
    const record: UserAnswer = {
      ...answerInput,
      timestamp: Date.now(),
    };
    const id = await db.userAnswers.add(record);
    set((state) => ({
      answers: [...state.answers, { ...record, id }],
    }));
  },

  recordSession: async (sessionInput) => {
    const record: StudySessionRecord = {
      ...sessionInput,
      timestamp: Date.now(),
    };
    const id = await db.studySessions.add(record);
    set((state) => ({
      sessions: [{ ...record, id }, ...state.sessions],
    }));
  },

  reviewLeitnerCard: async (cardId, isCorrect) => {
    const state = get();
    const current = state.leitnerMap[cardId] || {
      cardId,
      box: 1 as const,
      nextReviewAt: Date.now(),
      lastReviewedAt: null,
      correctStreak: 0,
      totalReviews: 0,
      lapses: 0,
    };

    const nextBox = (isCorrect ? Math.min(5, current.box + 1) : 1) as 1 | 2 | 3 | 4 | 5;
    const intervalDays = LEITNER_INTERVALS_DAYS[nextBox];
    const now = Date.now();

    const updated: LeitnerCardProgress = {
      cardId,
      box: nextBox,
      nextReviewAt: now + intervalDays * DAY_MS,
      lastReviewedAt: now,
      correctStreak: isCorrect ? current.correctStreak + 1 : 0,
      totalReviews: current.totalReviews + 1,
      lapses: isCorrect ? current.lapses : current.lapses + 1,
    };

    await db.leitnerProgress.put(updated);
    set((s) => ({
      leitnerMap: { ...s.leitnerMap, [cardId]: updated },
    }));
  },

  resetAllProgress: async (allCardIds) => {
    await Promise.all([
      db.userProgress.clear(),
      db.userAnswers.clear(),
      db.leitnerProgress.clear(),
      db.studySessions.clear(),
    ]);
    const now = Date.now();
    const freshLeitner: Record<string, LeitnerCardProgress> = {};
    const list: LeitnerCardProgress[] = [];
    for (const cardId of allCardIds) {
      const c: LeitnerCardProgress = {
        cardId,
        box: 1,
        nextReviewAt: now,
        lastReviewedAt: null,
        correctStreak: 0,
        totalReviews: 0,
        lapses: 0,
      };
      freshLeitner[cardId] = c;
      list.push(c);
    }
    await db.leitnerProgress.bulkPut(list);
    await db.userProgress.put({ ...DEFAULT_PROGRESS, updatedAt: now });
    set({
      studiedTopicIds: [],
      studiedOperationIds: [],
      studiedCommanderIds: [],
      studiedHeroIds: [],
      answers: [],
      leitnerMap: freshLeitner,
      sessions: [],
    });
  },
}));

export function getMistakeQuestionIds(answers: UserAnswer[]): string[] {
  const latestByQ = new Map<string, UserAnswer>();
  for (const ans of answers) {
    latestByQ.set(ans.questionId, ans);
  }
  const mistakes: string[] = [];
  for (const [qId, ans] of latestByQ.entries()) {
    if (!ans.isCorrect) {
      mistakes.push(qId);
    }
  }
  return mistakes;
}

export function getCategoryStats(answers: UserAnswer[]): Record<AnalyticsCategory, { total: number; correct: number }> {
  const stats: Record<AnalyticsCategory, { total: number; correct: number }> = {
    dates: { total: 0, correct: 0 },
    operations: { total: 0, correct: 0 },
    commanders: { total: 0, correct: 0 },
    army_commanders: { total: 0, correct: 0 },
    heroes: { total: 0, correct: 0 },
    sources: { total: 0, correct: 0 },
    causes_effects: { total: 0, correct: 0 },
    terms: { total: 0, correct: 0 },
  };
  for (const a of answers) {
    if (stats[a.category]) {
      stats[a.category].total += 1;
      if (a.isCorrect) stats[a.category].correct += 1;
    }
  }
  return stats;
}
