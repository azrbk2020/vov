import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ALL_THEORY_TOPICS, HISTORICAL_IMAGES, QUESTIONS, WAR_PERIODS } from '../data';
import { getMistakeQuestionIds, useAppStore } from '../store/useAppStore';
import type { PracticeMode, Question, WarPeriodId } from '../types/history';

const MODE_LABELS: { id: PracticeMode; title: string; subtitle: string }[] = [
  { id: 'topic', title: '1. По теме', subtitle: 'Выбор конкретной темы курса' },
  { id: 'mixed', title: '2. Смешанная тренировка', subtitle: 'Случайная подборка из всей базы' },
  { id: 'exam', title: '3. Экзаменационный режим', subtitle: 'Блок заданий ЕГЭ на время (15 мин)' },
  { id: 'mistakes', title: '4. Работа над ошибками', subtitle: 'Вопросы, решённые с ошибкой' },
  { id: 'hard_topics', title: '5. Сложные вопросы', subtitle: 'Повышенный уровень и слабые темы' },
  { id: 'chronology_marathon', title: '6. Хронологический марафон', subtitle: 'Последовательность и даты' },
  { id: 'commanders_heroes', title: '7. Военачальники и герои', subtitle: 'Фронты, армии, операции, подвиги' },
];

interface PracticeViewProps {
  initialView?: 'practice' | 'thematic-tests';
}

export const PracticeView: React.FC<PracticeViewProps> = ({ initialView = 'practice' }) => {
  const {
    answers,
    practicePreset,
    recordAnswer,
    recordSession,
    navigateTo,
  } = useAppStore();

  const [mode, setMode] = useState<PracticeMode>(
    practicePreset?.mode || (initialView === 'thematic-tests' ? 'topic' : 'mixed')
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    practicePreset?.topicId || ALL_THEORY_TOPICS[0].id
  );
  const [selectedPeriodId, setSelectedPeriodId] = useState<WarPeriodId | 'all'>(
    practicePreset?.periodId || 'all'
  );

  // Active session state
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isSessionFinished, setIsSessionFinished] = useState(false);
  const [sessionScore, setSessionScore] = useState({ correct: 0, total: 0 });
  const [sessionStartTs, setSessionStartTs] = useState(Date.now());
  const [examSecondsLeft, setExamSecondsLeft] = useState(900);

  // Per-question interaction state
  const [singleChoice, setSingleChoice] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [chronoOrder, setChronoOrder] = useState<{ id: string; text: string }[]>([]);
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});
  const [ege18Draft, setEge18Draft] = useState<string>('');
  const [showEge18Model, setShowEge18Model] = useState(false);

  const [submittedResult, setSubmittedResult] = useState<{
    isCorrect: boolean;
    errorHint?: string;
  } | null>(null);

  const mistakeIds = useMemo(() => getMistakeQuestionIds(answers), [answers]);

  // Build question pool based on mode
  const buildPool = (
    targetMode: PracticeMode,
    topicId: string,
    periodId: WarPeriodId | 'all'
  ): Question[] => {
    let pool: Question[] = [];
    if (targetMode === 'topic') {
      if (initialView === 'thematic-tests' && periodId !== 'all') {
        pool = QUESTIONS.filter((q) => q.periodId === periodId);
      } else {
        pool = QUESTIONS.filter((q) => q.topicId === topicId);
        if (pool.length === 0) {
          const t = ALL_THEORY_TOPICS.find((x) => x.id === topicId);
          if (t) pool = QUESTIONS.filter((q) => q.periodId === t.periodId);
        }
      }
    } else if (targetMode === 'mixed') {
      pool = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 10);
    } else if (targetMode === 'exam') {
      pool = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 12);
    } else if (targetMode === 'mistakes') {
      pool = QUESTIONS.filter((q) => mistakeIds.includes(q.id));
    } else if (targetMode === 'hard_topics') {
      const topicErrorCounts: Record<string, number> = {};
      for (const a of answers) {
        if (!a.isCorrect) topicErrorCounts[a.topicId] = (topicErrorCounts[a.topicId] || 0) + 1;
      }
      pool = QUESTIONS.filter(
        (q) => q.difficulty === 'advanced' || (topicErrorCounts[q.topicId] || 0) > 0
      );
    } else if (targetMode === 'chronology_marathon') {
      pool = QUESTIONS.filter(
        (q) => q.type === 'chronology' || q.type === 'matching_dates' || q.category === 'dates'
      );
    } else if (targetMode === 'commanders_heroes') {
      pool = QUESTIONS.filter(
        (q) =>
          q.category === 'commanders' ||
          q.category === 'army_commanders' ||
          q.category === 'heroes'
      );
    }
    return pool;
  };

  const resetQuestionInputs = (q: Question | undefined) => {
    setSingleChoice('');
    setTextInput('');
    setEge18Draft('');
    setShowEge18Model(false);
    setSubmittedResult(null);
    if (q?.chronologyItems) {
      // Shuffle chronology items so they aren't already in exact order
      const shuffled = [...q.chronologyItems].sort(() => Math.random() - 0.5);
      setChronoOrder(shuffled);
    } else {
      setChronoOrder([]);
    }
    setMatchSelections({});
  };

  const startSession = (
    overrideMode?: PracticeMode,
    overrideTopic?: string,
    overridePeriod?: WarPeriodId | 'all'
  ) => {
    const m = overrideMode ?? mode;
    const tId = overrideTopic ?? selectedTopicId;
    const pId = overridePeriod ?? selectedPeriodId;
    const pool = buildPool(m, tId, pId);
    if (pool.length === 0) return;
    setSessionQuestions(pool);
    setCurrentIndex(0);
    setSessionScore({ correct: 0, total: pool.length });
    setSessionStartTs(Date.now());
    setExamSecondsLeft(900);
    setIsSessionFinished(false);
    setIsSessionActive(true);
    resetQuestionInputs(pool[0]);
  };

  useEffect(() => {
    if (practicePreset) {
      const m = practicePreset.mode || 'topic';
      setMode(m);
      if (practicePreset.topicId) setSelectedTopicId(practicePreset.topicId);
      if (practicePreset.periodId) setSelectedPeriodId(practicePreset.periodId);
      startSession(m, practicePreset.topicId || selectedTopicId, practicePreset.periodId || 'all');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practicePreset]);

  // Exam timer
  useEffect(() => {
    if (!isSessionActive || mode !== 'exam' || isSessionFinished) return;
    const timer = setInterval(() => {
      setExamSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsSessionFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSessionActive, mode, isSessionFinished]);

  const currentQuestion = sessionQuestions[currentIndex];

  const handleSubmit = async (ege18Verdict?: boolean) => {
    if (!currentQuestion || submittedResult) return;

    let isCorrect = false;
    let serialized = '';
    let errorHint: string | undefined;

    if (currentQuestion.type === 'chronology') {
      const userIds = chronoOrder.map((c) => c.id);
      const expected = currentQuestion.correctAnswer as string[];
      isCorrect = userIds.length === expected.length && userIds.every((id, i) => id === expected[i]);
      serialized = JSON.stringify(userIds);
    } else if (
      currentQuestion.type === 'matching_dates' ||
      currentQuestion.type === 'matching_commanders_ops' ||
      currentQuestion.type === 'matching_heroes_feats' ||
      currentQuestion.type === 'army_commander_match'
    ) {
      const expected = currentQuestion.correctAnswer as Record<string, string>;
      isCorrect = Object.keys(expected).every((k) => matchSelections[k] === expected[k]);
      serialized = JSON.stringify(matchSelections);
    } else if (currentQuestion.type === 'ege_task_8') {
      const norm = textInput.trim().toLowerCase().replace(/[«»"']/g, '');
      const accepted = currentQuestion.acceptedTextKeywords || [];
      isCorrect = accepted.some((kw) => norm.includes(kw.toLowerCase()));
      serialized = textInput.trim();
    } else if (currentQuestion.type === 'ege_task_18') {
      isCorrect = !!ege18Verdict;
      serialized = ege18Draft.slice(0, 200);
    } else {
      isCorrect = singleChoice === currentQuestion.correctAnswer;
      serialized = singleChoice;
      if (!isCorrect && currentQuestion.errorHints && singleChoice) {
        errorHint = currentQuestion.errorHints[singleChoice];
      }
    }

    setSubmittedResult({ isCorrect, errorHint });
    setSessionScore((prev) => ({
      ...prev,
      correct: isCorrect ? prev.correct + 1 : prev.correct,
    }));

    await recordAnswer({
      questionId: currentQuestion.id,
      topicId: currentQuestion.topicId,
      periodId: currentQuestion.periodId,
      category: currentQuestion.category,
      isCorrect,
      userAnswerSerialized: serialized,
      mode,
    });
  };

  const handleNext = async () => {
    if (currentIndex + 1 < sessionQuestions.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      resetQuestionInputs(sessionQuestions[nextIdx]);
    } else {
      setIsSessionFinished(true);
      const durationSeconds = Math.max(1, Math.round((Date.now() - sessionStartTs) / 1000));
      const modeLabel = MODE_LABELS.find((m) => m.id === mode)?.title || 'Тренировка';
      await recordSession({
        title: modeLabel,
        mode,
        totalQuestions: sessionQuestions.length,
        correctCount: sessionScore.correct,
        durationSeconds,
      });
    }
  };

  const moveChrono = (idx: number, dir: -1 | 1) => {
    if (submittedResult) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= chronoOrder.length) return;
    const next = [...chronoOrder];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    setChronoOrder(next);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const canSubmit = () => {
    if (!currentQuestion) return false;
    if (currentQuestion.type === 'chronology') return chronoOrder.length > 0;
    if (
      currentQuestion.type === 'matching_dates' ||
      currentQuestion.type === 'matching_commanders_ops' ||
      currentQuestion.type === 'matching_heroes_feats' ||
      currentQuestion.type === 'army_commander_match'
    ) {
      return (
        currentQuestion.matchingLeft?.every((l) => Boolean(matchSelections[l.id])) ?? false
      );
    }
    if (currentQuestion.type === 'ege_task_8') return textInput.trim().length > 0;
    if (currentQuestion.type === 'ege_task_18') return false; // uses self-check buttons
    return Boolean(singleChoice);
  };

  const previewPool = buildPool(mode, selectedTopicId, selectedPeriodId);

  return (
    <div className="space-y-6 pb-10">
      <div className="border-b border-[#DED8CE] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
            {initialView === 'thematic-tests'
              ? 'Тематические тесты по периодам и темам'
              : 'Практические задания ЕГЭ 2027'}
          </h1>
          <p className="mt-1 text-sm text-[#5A6270]">
            Модели ФИПИ (включая задания № 2, 5, 8, 17, 18, 19, 20) с подробным разбором каждого ответа
          </p>
        </div>

        {isSessionActive && !isSessionFinished && mode === 'exam' && (
          <div className="flex items-center gap-2 rounded-lg border border-[#8C1D24] bg-white px-3.5 py-2 font-mono text-sm font-semibold text-[#8C1D24] tabular-nums">
            <Clock className="w-4 h-4" />
            <span>{formatTimer(examSecondsLeft)}</span>
          </div>
        )}
      </div>

      {/* Mode Selection Lobby */}
      {!isSessionActive && (
        <div className="space-y-6">
          {initialView === 'thematic-tests' ? (
            <section className="rounded-xl border border-[#DED8CE] bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
                Выберите период или тему для тестирования
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {WAR_PERIODS.map((p) => {
                  const qCount = QUESTIONS.filter((q) => q.periodId === p.id).length;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setMode('topic');
                        setSelectedPeriodId(p.id);
                        startSession('topic', selectedTopicId, p.id);
                      }}
                      className="text-left rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 hover:border-[#14213D] transition-colors flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#8C1D24]">{p.shortTitle}</div>
                        <div className="mt-1 font-semibold text-[#14213D]">{p.title}</div>
                        <div className="mt-1 text-xs text-[#5A6270]">{p.dateRange}</div>
                      </div>
                      <div className="text-xs font-medium text-[#14213D] flex items-center justify-between pt-2 border-t border-[#DED8CE]">
                        <span className="tabular-nums">{qCount} заданий</span>
                        <Play className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#EFECE5] space-y-3">
                <label className="block text-sm font-semibold text-[#14213D]">
                  Или выберите конкретную тему курса:
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <select
                    value={selectedTopicId}
                    onChange={(e) => {
                      setSelectedTopicId(e.target.value);
                      setSelectedPeriodId('all');
                    }}
                    className="flex-1 rounded-lg border border-[#DED8CE] bg-white px-3.5 py-2.5 text-sm text-[#1C2026] focus:border-[#14213D] focus:outline-none"
                  >
                    {ALL_THEORY_TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.order}. {t.title} ({t.dateRange})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('topic');
                      setSelectedPeriodId('all');
                      startSession('topic', selectedTopicId, 'all');
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#14213D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158] transition-colors whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4" />
                    <span>Начать тест по теме</span>
                  </button>
                </div>
              </div>
            </section>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {MODE_LABELS.map((item) => {
                  const selected = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMode(item.id);
                        if (item.id !== 'topic') setSelectedPeriodId('all');
                      }}
                      className={`text-left rounded-xl border p-5 transition-colors ${
                        selected
                          ? 'border-[#14213D] bg-[#14213D] text-white'
                          : 'border-[#DED8CE] bg-white text-[#1C2026] hover:border-[#14213D]'
                      }`}
                    >
                      <div className="text-base font-semibold">{item.title}</div>
                      <div
                        className={`mt-1 text-xs ${selected ? 'text-[#D9DFEA]' : 'text-[#5A6270]'}`}
                      >
                        {item.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              {mode === 'topic' && (
                <div className="rounded-xl border border-[#DED8CE] bg-white p-5 space-y-2">
                  <label className="block text-xs font-semibold text-[#5A6270]">
                    Тема тренировки
                  </label>
                  <select
                    value={selectedTopicId}
                    onChange={(e) => {
                      setSelectedTopicId(e.target.value);
                      setSelectedPeriodId('all');
                    }}
                    className="w-full rounded-lg border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#1C2026] focus:border-[#14213D] focus:outline-none"
                  >
                    {ALL_THEORY_TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.order}. {t.title} ({t.dateRange})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="rounded-xl border border-[#DED8CE] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#14213D]">
                    {MODE_LABELS.find((m) => m.id === mode)?.title}
                  </div>
                  <div className="mt-1 text-xs text-[#5A6270] tabular-nums">
                    {previewPool.length > 0
                      ? `Подготовлено заданий: ${previewPool.length}`
                      : mode === 'mistakes'
                      ? 'Ошибок для отработки пока нет — решите задания в смешанной тренировке.'
                      : 'Заданий для выбранного фильтра не найдено.'}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={previewPool.length === 0}
                  onClick={() => startSession()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#14213D] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158] disabled:opacity-40 transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span>Начать тренировку</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Active Question Session */}
      {isSessionActive && !isSessionFinished && currentQuestion && (
        <div className="max-w-3xl rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE5] pb-4 text-xs text-[#5A6270]">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#14213D] tabular-nums">
                Вопрос {currentIndex + 1} из {sessionQuestions.length}
              </span>
              {currentQuestion.egeNumber && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#8C1D24]">
                    Задание № {currentQuestion.egeNumber} ЕГЭ
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsSessionActive(false)}
              className="text-xs font-medium text-[#5A6270] hover:text-[#14213D]"
            >
              Завершить досрочно
            </button>
          </div>

          {/* Optional Image for Задание № 8 / image_work */}
          {currentQuestion.imageId && (() => {
            const img = HISTORICAL_IMAGES.find((i) => i.id === currentQuestion.imageId);
            if (!img) return null;
            return (
              <figure className="space-y-1.5">
                <div className="overflow-hidden rounded-lg border border-[#DED8CE]">
                  <img
                    src={img.src}
                    alt={img.title}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-64 object-cover"
                  />
                </div>
                <figcaption className="text-xs text-[#5A6270] italic">
                  Иллюстрация для задания по истории ВОВ
                </figcaption>
              </figure>
            );
          })()}

          <h2 className="text-lg font-semibold text-[#14213D] leading-snug">
            {currentQuestion.prompt}
          </h2>

          {currentQuestion.contextText && (
            <div className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 text-sm text-[#2B303A] leading-relaxed italic">
              {currentQuestion.contextText}
            </div>
          )}

          {/* Question Input Area by Type */}
          {currentQuestion.options && (
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = singleChoice === opt.id;
                const isRightOption =
                  submittedResult && currentQuestion.correctAnswer === opt.id;
                const isWrongSelected =
                  submittedResult && isSelected && currentQuestion.correctAnswer !== opt.id;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!!submittedResult}
                    onClick={() => setSingleChoice(opt.id)}
                    className={`w-full text-left rounded-lg border p-4 text-sm transition-colors flex items-start gap-3 ${
                      isRightOption
                        ? 'border-[#2B6E47] bg-[#E9F3EC] text-[#1E5631]'
                        : isWrongSelected
                        ? 'border-[#8C1D24] bg-[#FDF2F2] text-[#8C1D24]'
                        : isSelected
                        ? 'border-[#14213D] bg-[#EEF1F7] text-[#14213D] font-medium'
                        : 'border-[#DED8CE] bg-white hover:bg-[#F7F5F0] text-[#1C2026]'
                    }`}
                  >
                    <span className="font-mono text-xs font-semibold uppercase mt-0.5 shrink-0">
                      {opt.id})
                    </span>
                    <span className="leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.type === 'chronology' && (
            <div className="space-y-2">
              {chronoOrder.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-3.5"
                >
                  <div className="flex items-start gap-3 text-sm">
                    <span className="font-mono text-xs font-semibold text-[#8C1D24] mt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="text-[#14213D]">{item.text}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || !!submittedResult}
                      onClick={() => moveChrono(idx, -1)}
                      className="rounded border border-[#DED8CE] bg-white p-1.5 disabled:opacity-40"
                      aria-label="Выше"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === chronoOrder.length - 1 || !!submittedResult}
                      onClick={() => moveChrono(idx, 1)}
                      className="rounded border border-[#DED8CE] bg-white p-1.5 disabled:opacity-40"
                      aria-label="Ниже"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(currentQuestion.type === 'matching_dates' ||
            currentQuestion.type === 'matching_commanders_ops' ||
            currentQuestion.type === 'matching_heroes_feats' ||
            currentQuestion.type === 'army_commander_match') &&
            currentQuestion.matchingLeft &&
            currentQuestion.matchingRight && (
              <div className="space-y-3">
                {currentQuestion.matchingLeft.map((left) => {
                  const expectedMap = currentQuestion.correctAnswer as Record<string, string>;
                  const chosen = matchSelections[left.id] || '';
                  const isItemCorrect = submittedResult && chosen === expectedMap[left.id];
                  const isItemWrong = submittedResult && chosen !== expectedMap[left.id];

                  return (
                    <div
                      key={left.id}
                      className={`rounded-lg border p-3.5 space-y-2 ${
                        isItemCorrect
                          ? 'border-[#2B6E47] bg-[#E9F3EC]'
                          : isItemWrong
                          ? 'border-[#8C1D24] bg-[#FDF2F2]'
                          : 'border-[#DED8CE] bg-[#F7F5F0]'
                      }`}
                    >
                      <div className="text-sm font-medium text-[#14213D]">{left.label}</div>
                      <select
                        disabled={!!submittedResult}
                        value={chosen}
                        onChange={(e) =>
                          setMatchSelections((prev) => ({ ...prev, [left.id]: e.target.value }))
                        }
                        className="w-full rounded-md border border-[#DED8CE] bg-white px-3 py-2 text-sm text-[#1C2026] focus:border-[#14213D] focus:outline-none"
                      >
                        <option value="">Выберите соответствие...</option>
                        {currentQuestion.matchingRight?.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}

          {currentQuestion.type === 'ege_task_8' && (
            <div className="space-y-2">
              <input
                type="text"
                disabled={!!submittedResult}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Введите ответ..."
                className="w-full rounded-lg border border-[#DED8CE] bg-white px-4 py-2.5 text-sm text-[#1C2026] focus:border-[#14213D] focus:outline-none"
              />
            </div>
          )}

          {currentQuestion.type === 'ege_task_18' && (
            <div className="space-y-4">
              <textarea
                rows={5}
                disabled={!!submittedResult}
                value={ege18Draft}
                onChange={(e) => setEge18Draft(e.target.value)}
                placeholder="Запишите 3 положения ответа здесь для самопроверки..."
                className="w-full rounded-lg border border-[#DED8CE] bg-white p-3.5 text-sm text-[#1C2026] focus:border-[#14213D] focus:outline-none"
              />

              {!showEge18Model && !submittedResult && (
                <button
                  type="button"
                  onClick={() => setShowEge18Model(true)}
                  className="rounded-lg bg-[#14213D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158]"
                >
                  Сверить с эталоном и критериями ФИПИ
                </button>
              )}

              {showEge18Model && !submittedResult && (
                <div className="rounded-lg border border-[#D4AF63] bg-[#FBF8F1] p-5 space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-[#14213D]">
                      Эталонный ответ по базе курса:
                    </div>
                    <div className="mt-1.5 text-sm text-[#2B303A] whitespace-pre-line leading-relaxed">
                      {currentQuestion.modelAnswer}
                    </div>
                  </div>
                  {currentQuestion.fipiCriteria && (
                    <div>
                      <div className="text-xs font-semibold text-[#8C1D24]">
                        Критерии оценивания ФИПИ (самопроверка, не заменяет проверку экспертом):
                      </div>
                      <ul className="mt-1 space-y-1 text-xs text-[#2B303A] list-disc pl-5">
                        {currentQuestion.fipiCriteria.map((cr, idx) => (
                          <li key={idx}>{cr}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSubmit(true)}
                      className="rounded-lg bg-[#2B6E47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#225838]"
                    >
                      Самооценка: положения раскрыты верно
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmit(false)}
                      className="rounded-lg border border-[#8C1D24] bg-white px-4 py-2 text-xs font-semibold text-[#8C1D24] hover:bg-[#FDF2F2]"
                    >
                      Отправить в работу над ошибками
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action / Feedback */}
          {!submittedResult && currentQuestion.type !== 'ege_task_18' && (
            <button
              type="button"
              disabled={!canSubmit()}
              onClick={() => handleSubmit()}
              className="rounded-lg bg-[#14213D] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158] disabled:opacity-40 transition-colors"
            >
              Проверить ответ
            </button>
          )}

          {submittedResult && (
            <div
              className={`rounded-xl border p-5 space-y-3 ${
                submittedResult.isCorrect
                  ? 'border-[#B8D8C2] bg-[#E9F3EC]'
                  : 'border-[#E8BABA] bg-[#FDF2F2]'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                {submittedResult.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-[#1E5631]" />
                    <span className="text-[#1E5631]">Правильно!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-[#8C1D24]" />
                    <span className="text-[#8C1D24]">Неправильно</span>
                  </>
                )}
              </div>

              {!submittedResult.isCorrect && submittedResult.errorHint && (
                <p className="text-sm text-[#8C1D24]">
                  <strong>Почему это ошибка:</strong> {submittedResult.errorHint}
                </p>
              )}

              {!submittedResult.isCorrect && typeof currentQuestion.correctAnswer === 'string' && currentQuestion.correctAnswer !== 'self_check' && (
                <p className="text-sm text-[#14213D]">
                  <strong>Правильный ответ:</strong>{' '}
                  {currentQuestion.options?.find((o) => o.id === currentQuestion.correctAnswer)
                    ?.text || currentQuestion.correctAnswer}
                </p>
              )}

              <p className="text-sm text-[#2B303A] leading-relaxed">
                <strong>Исторический разбор:</strong> {currentQuestion.explanation}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('theory', currentQuestion.topicId)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D] hover:text-[#8C1D24]"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Повторить теоретическую тему</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#14213D] px-5 py-2 text-sm font-medium text-white hover:bg-[#1E3158]"
                >
                  <span>
                    {currentIndex + 1 < sessionQuestions.length
                      ? 'Следующий вопрос'
                      : 'Завершить и посмотреть итог'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Session Completed Summary */}
      {isSessionActive && isSessionFinished && (
        <div className="max-w-xl rounded-xl border border-[#DED8CE] bg-white p-8 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
            Тренировка завершена
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-[#F7F5F0] p-4 border border-[#DED8CE]">
              <div className="text-xs text-[#5A6270]">Верных ответов</div>
              <div className="mt-1 text-2xl font-bold text-[#14213D] tabular-nums">
                {sessionScore.correct} из {sessionScore.total}
              </div>
            </div>
            <div className="rounded-lg bg-[#F7F5F0] p-4 border border-[#DED8CE]">
              <div className="text-xs text-[#5A6270]">Результат</div>
              <div className="mt-1 text-2xl font-bold text-[#8C1D24] tabular-nums">
                {sessionScore.total > 0
                  ? Math.round((sessionScore.correct / sessionScore.total) * 100)
                  : 0}
                %
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => startSession()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14213D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Пройти заново</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSessionActive(false)}
              className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] px-4 py-2.5 text-sm font-medium text-[#14213D] hover:bg-[#EFECE5]"
            >
              К выбору режимов
            </button>
            <button
              type="button"
              onClick={() => navigateTo('stats')}
              className="rounded-lg border border-[#DED8CE] bg-white px-4 py-2.5 text-sm font-medium text-[#14213D] hover:bg-[#F7F5F0]"
            >
              Моя статистика
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
