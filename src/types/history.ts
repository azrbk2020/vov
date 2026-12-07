import { z } from 'zod';

export type WarPeriodId = 'period-1' | 'period-2' | 'period-3' | 'period-4';

export type AppSectionId =
  | 'home'
  | 'theory'
  | 'operations'
  | 'commanders'
  | 'heroes'
  | 'chronology'
  | 'practice'
  | 'thematic-tests'
  | 'leitner'
  | 'stats'
  | 'special-topics'
  | 'search';

export type SpecialTopicCategory =
  | 'partisans'
  | 'economy'
  | 'occupation'
  | 'culture'
  | 'international';

export interface SourceReference {
  id: string;
  title: string;
  author?: string;
  year?: string;
  type: 'codifier' | 'textbook' | 'monograph' | 'archive' | 'encyclopedia';
  url?: string;
}

export interface HistoricalImage {
  id: string;
  title: string;
  caption: string;
  src: string;
  isAiIllustration: boolean;
  sourceNote: string;
  relatedIds: string[];
  year: string;
}

export interface TheoryTopic {
  id: string;
  order: number;
  periodId: WarPeriodId;
  periodTitle: string;
  title: string;
  dateRange: string;
  summary: string;
  context: string;
  causes: string[];
  eventsAndChronology: { date: string; description: string }[];
  keyParticipants: string[];
  outcomes: string[];
  historicalSignificance: string;
  connections: string[];
  egeMustKnow: string[];
  debatablePoints?: string;
  sourceRefs: string[];
  relatedOperationIds?: string[];
  relatedCommanderIds?: string[];
  relatedHeroIds?: string[];
  relatedTermIds?: string[];
  imageId?: string;
}

export interface HistoricalEvent {
  id: string;
  date: string;
  sortDate: string; // YYYY-MM-DD
  year: 1941 | 1942 | 1943 | 1944 | 1945;
  category:
    | 'operation'
    | 'political'
    | 'conference'
    | 'liberation'
    | 'economy';
  title: string;
  description: string;
  significance: string;
  relatedOperationIds: string[];
  relatedCommanderIds: string[];
  relatedHeroIds: string[];
  relatedTopicIds: string[];
}

export interface MilitaryOperation {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  periodId: WarPeriodId;
  periodLabel: string;
  territory: string;
  opposingSides: {
    ussr: string;
    enemy: string;
  };
  objectives: string[];
  sovietFrontsAndCommanders: {
    front: string;
    commander: string;
    period?: string;
  }[];
  armyCommandersConfirmed: {
    name: string;
    army: string;
    period: string;
    note?: string;
  }[];
  stages: {
    name: string;
    dates: string;
    summary: string;
  }[];
  keyEvents: string[];
  result: string;
  historicalSignificance: string;
  relatedCommanderIds: string[];
  relatedOperationIds: string[];
  relatedTopicIds: string[];
  controlQuestions: {
    question: string;
    answer: string;
  }[];
  sourceRefs: string[];
  imageId?: string;
}

export interface MilitaryCommander {
  id: string;
  fullName: string;
  shortName: string;
  years: string;
  rankDuringMainEvents: string;
  isPoliticalLeader?: boolean;
  positions: string[];
  frontsAndArmies: {
    unit: string;
    role: string;
    period: string;
  }[];
  majorOperations: string[];
  historicalRole: string;
  relatedOperationIds: string[];
  relatedTopicIds: string[];
  controlQuestions: {
    question: string;
    answer: string;
  }[];
  sourceRefs: string[];
}

export interface ArmyCommander {
  id: string;
  fullName: string;
  shortName: string;
  years: string;
  rankDuringMainEvents: string;
  branch: 'общевойсковая' | 'танковая' | 'воздушная';
  positions: string[];
  armiesCommanded: {
    army: string;
    period: string;
    frontContext: string;
  }[];
  majorOperations: string[];
  historicalRole: string;
  relatedOperationIds: string[];
  controlQuestions: {
    question: string;
    answer: string;
  }[];
  sourceRefs: string[];
}

export interface WarHero {
  id: string;
  fullName: string;
  years: string;
  branchOrActivity: string;
  rank?: string;
  biography: string;
  feat: string;
  historicalContext: string;
  debatableNotes?: string;
  awards: string[];
  relatedEventIds: string[];
  relatedTopicIds: string[];
  controlQuestions: {
    question: string;
    answer: string;
  }[];
  sourceRefs: string[];
}

export interface HistoricalDate {
  id: string;
  date: string;
  title: string;
  periodId: WarPeriodId;
  category: string;
  importance: 'high' | 'medium';
}

export interface HistoricalTerm {
  id: string;
  term: string;
  definition: string;
  periodOrContext: string;
  egeTip: string;
  relatedTopicIds: string[];
}

export interface SpecialSectionArticle {
  id: string;
  category: SpecialTopicCategory;
  categoryTitle: string;
  title: string;
  subtitle: string;
  keyFacts: string[];
  bodyParagraphs: string[];
  keyFigures: { name: string; role: string }[];
  egeFocus: string[];
  sourceRefs: string[];
}

export type QuestionFormatType =
  | 'single_choice'
  | 'chronology'
  | 'matching_dates'
  | 'matching_commanders_ops'
  | 'matching_heroes_feats'
  | 'image_work'
  | 'source_text'
  | 'term_definition'
  | 'cause_effect'
  | 'error_detection'
  | 'comparison'
  | 'person_by_description'
  | 'army_commander_match'
  | 'ege_task_8'
  | 'ege_task_18';

export type AnalyticsCategory =
  | 'dates'
  | 'operations'
  | 'commanders'
  | 'army_commanders'
  | 'heroes'
  | 'sources'
  | 'causes_effects'
  | 'terms';

export interface AnswerOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  egeNumber?: number; // e.g. 2, 5, 8, 17, 18, 19, 20
  type: QuestionFormatType;
  category: AnalyticsCategory;
  periodId: WarPeriodId;
  topicId: string;
  prompt: string;
  contextText?: string; // historical document excerpt or open-ended prompt
  imageId?: string;
  options?: AnswerOption[]; // for choice, error_detection, image_work, source_text, person_by_description
  chronologyItems?: { id: string; text: string }[]; // for chronology ordering
  matchingLeft?: { id: string; label: string }[]; // for matching tasks
  matchingRight?: { id: string; label: string }[];
  correctAnswer: string | string[] | Record<string, string>; // single option id, ordered ids, text string, or left->right map
  acceptedTextKeywords?: string[]; // for ege_task_8 short text input
  fipiCriteria?: string[]; // for ege_task_18 / comparison self-check criteria
  modelAnswer?: string; // ideal answer for ege_task_18
  explanation: string;
  errorHints?: Record<string, string>; // explains why wrong choices are wrong
  difficulty: 'base' | 'advanced';
  sourceRef: string;
}

export interface LeitnerCard {
  id: string;
  category:
    | 'dates'
    | 'events'
    | 'operations'
    | 'commanders'
    | 'army_commanders'
    | 'heroes'
    | 'terms'
    | 'causes_effects';
  frontTitle: string;
  frontPrompt: string;
  backAnswer: string;
  backExplanation: string;
  relatedTopicId?: string;
}

export interface LeitnerCardProgress {
  cardId: string;
  box: 1 | 2 | 3 | 4 | 5;
  nextReviewAt: number;
  lastReviewedAt: number | null;
  correctStreak: number;
  totalReviews: number;
  lapses: number;
}

export interface UserAnswer {
  id?: number;
  questionId: string;
  topicId: string;
  periodId: WarPeriodId;
  category: AnalyticsCategory;
  isCorrect: boolean;
  userAnswerSerialized: string;
  timestamp: number;
  mode: PracticeMode;
}

export interface StudySessionRecord {
  id?: number;
  title: string;
  mode: PracticeMode | 'theory' | 'leitner';
  totalQuestions: number;
  correctCount: number;
  durationSeconds: number;
  timestamp: number;
}

export interface UserProgress {
  id: string; // 'default'
  studiedTopicIds: string[];
  studiedOperationIds: string[];
  studiedCommanderIds: string[];
  studiedHeroIds: string[];
  lastSection: AppSectionId;
  lastItemId?: string;
  updatedAt: number;
}

export type PracticeMode =
  | 'topic'
  | 'mixed'
  | 'exam'
  | 'mistakes'
  | 'hard_topics'
  | 'chronology_marathon'
  | 'commanders_heroes';

// Zod runtime validation schemas for structured historical records
export const TheoryTopicSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  periodId: z.enum(['period-1', 'period-2', 'period-3', 'period-4']),
  title: z.string().min(2),
  dateRange: z.string().min(4),
  causes: z.array(z.string()).min(1),
  eventsAndChronology: z.array(z.object({ date: z.string(), description: z.string() })).min(1),
  outcomes: z.array(z.string()).min(1),
  egeMustKnow: z.array(z.string()).min(1),
});

export const QuestionSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  periodId: z.enum(['period-1', 'period-2', 'period-3', 'period-4']),
  topicId: z.string().min(1),
  prompt: z.string().min(5),
  explanation: z.string().min(5),
});
