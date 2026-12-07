import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import { LEITNER_CARDS, QUESTIONS } from '../data';
import { LEITNER_INTERVALS_DAYS } from '../db/dexieDb';
import { getMistakeQuestionIds, useAppStore } from '../store/useAppStore';
import type { LeitnerCard } from '../types/history';

type LeitnerCategoryFilter = 'all' | LeitnerCard['category'];

const CATEGORY_LABELS: Record<LeitnerCard['category'], string> = {
  dates: 'Даты',
  events: 'События',
  operations: 'Операции',
  commanders: 'Полководцы',
  army_commanders: 'Командармы',
  heroes: 'Герои',
  terms: 'Понятия',
  causes_effects: 'Причины и следствия',
};

export const LeitnerView: React.FC = () => {
  const { leitnerMap, answers, reviewLeitnerCard, navigateTo, startPracticeWithPreset } =
    useAppStore();

  const [catFilter, setCatFilter] = useState<LeitnerCategoryFilter>('all');
  const [showBack, setShowBack] = useState(false);
  const [sessionReviewedCount, setSessionReviewedCount] = useState(0);

  const now = Date.now();

  const dueCards = useMemo(() => {
    return LEITNER_CARDS.filter((card) => {
      const matchCat = catFilter === 'all' || card.category === catFilter;
      if (!matchCat) return false;
      const prog = leitnerMap[card.id];
      return !prog || prog.nextReviewAt <= now;
    }).sort((a, b) => {
      const pa = leitnerMap[a.id];
      const pb = leitnerMap[b.id];
      return (pa?.box || 1) - (pb?.box || 1) || (pa?.nextReviewAt || 0) - (pb?.nextReviewAt || 0);
    });
  }, [leitnerMap, catFilter, now]);

  const boxCounts = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const c of LEITNER_CARDS) {
      const b = leitnerMap[c.id]?.box || 1;
      counts[b] += 1;
    }
    return counts;
  }, [leitnerMap]);

  const masteryPct = useMemo(() => {
    // Cards in boxes 3, 4, 5 weighted toward mastery
    const weighted = LEITNER_CARDS.reduce((sum, c) => {
      const box = leitnerMap[c.id]?.box || 1;
      return sum + (box - 1) / 4;
    }, 0);
    return Math.round((weighted / LEITNER_CARDS.length) * 100);
  }, [leitnerMap]);

  const mistakeIds = getMistakeQuestionIds(answers);
  const mistakeQuestions = QUESTIONS.filter((q) => mistakeIds.includes(q.id));

  const activeCard = dueCards[0];
  const activeProgress = activeCard ? leitnerMap[activeCard.id] : undefined;

  const handleVerdict = async (isCorrect: boolean) => {
    if (!activeCard) return;
    await reviewLeitnerCard(activeCard.id, isCorrect);
    setShowBack(false);
    setSessionReviewedCount((n) => n + 1);
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="border-b border-[#DED8CE] pb-4">
        <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
          Интервальное повторение (система Лейтнера) и работа над ошибками
        </h1>
        <p className="mt-1 text-sm text-[#5A6270]">
          5 коробок повторения (1, 2, 4, 7 и 14 дней) · Карточки на сегодня: {dueCards.length} ·
          Усвоение базы: {masteryPct}%
        </p>
      </div>

      {/* 5 Leitner Boxes Overview */}
      <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {([1, 2, 3, 4, 5] as const).map((box) => (
          <div
            key={box}
            className="rounded-xl border border-[#DED8CE] bg-white p-4 flex flex-col justify-between"
          >
            <div className="text-xs font-semibold text-[#5A6270]">
              Коробка {box} · {LEITNER_INTERVALS_DAYS[box]}{' '}
              {LEITNER_INTERVALS_DAYS[box] === 1 ? 'день' : 'дней'}
            </div>
            <div className="mt-2 text-2xl font-bold text-[#14213D] tabular-nums">
              {boxCounts[box]}
            </div>
          </div>
        ))}
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1 w-fit">
        <button
          type="button"
          onClick={() => {
            setCatFilter('all');
            setShowBack(false);
          }}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            catFilter === 'all' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
          }`}
        >
          Все категории
        </button>
        {(Object.keys(CATEGORY_LABELS) as LeitnerCard['category'][]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCatFilter(cat);
              setShowBack(false);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              catFilter === cat ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Flashcard Stage */}
      <section className="max-w-3xl rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-6">
        {activeCard ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6270] border-b border-[#EFECE5] pb-3">
              <span>
                {CATEGORY_LABELS[activeCard.category]} · Коробка {activeProgress?.box || 1} из 5
              </span>
              <span className="tabular-nums">
                Осталось на сегодня: {dueCards.length} · Повторено за сеанс: {sessionReviewedCount}
              </span>
            </div>

            <div className="space-y-3 py-2">
              <div className="text-xs font-medium text-[#8C1D24]">{activeCard.frontTitle}</div>
              <h2 className="font-serif text-2xl font-semibold text-[#14213D] leading-snug">
                {activeCard.frontPrompt}
              </h2>
            </div>

            {!showBack ? (
              <button
                type="button"
                onClick={() => setShowBack(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#14213D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158] transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>Показать ответ</span>
              </button>
            ) : (
              <div className="space-y-5 pt-2 border-t border-[#EFECE5]">
                <div className="rounded-lg border border-[#D4AF63]/60 bg-[#FBF8F1] p-5 space-y-2">
                  <div className="text-xs font-semibold text-[#14213D]">Ответ</div>
                  <div className="text-base font-semibold text-[#14213D]">
                    {activeCard.backAnswer}
                  </div>
                  <p className="text-sm text-[#2B303A] leading-relaxed">
                    {activeCard.backExplanation}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleVerdict(true)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2B6E47] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#225838] transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        Помню (в коробку {Math.min(5, (activeProgress?.box || 1) + 1)})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerdict(false)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#8C1D24] bg-white px-4 py-2.5 text-sm font-medium text-[#8C1D24] hover:bg-[#FDF2F2] transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Затрудняюсь (вернуть в коробку 1)</span>
                    </button>
                  </div>

                  {activeCard.relatedTopicId && (
                    <button
                      type="button"
                      onClick={() => navigateTo('theory', activeCard.relatedTopicId!)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D] hover:text-[#8C1D24]"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Открыть тему</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#2B6E47] mx-auto" />
            <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
              Все карточки на сегодня повторены
            </h2>
            <p className="text-sm text-[#5A6270] max-w-md mx-auto">
              Вы отработали все запланированные карточки в выбранной категории. Они вернутся к
              вам автоматически согласно интервалам Лейтнера (1, 2, 4, 7 и 14 дней).
            </p>
          </div>
        )}
      </section>

      {/* Work on Mistakes Block */}
      <section className="rounded-xl border border-[#DED8CE] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
              Работа над ошибками из тестов
            </h2>
            <p className="text-sm text-[#5A6270]">
              Задания, в которых были допущены ошибки ({mistakeQuestions.length})
            </p>
          </div>

          {mistakeQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => startPracticeWithPreset({ mode: 'mistakes' })}
              className="inline-flex items-center gap-2 rounded-lg bg-[#8C1D24] px-4 py-2 text-sm font-medium text-white hover:bg-[#73161C] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Отработать все ошибки в тренажёре</span>
            </button>
          )}
        </div>

        {mistakeQuestions.length === 0 ? (
          <p className="text-sm text-[#5A6270]">
            Ошибок пока не зафиксировано. При неверном ответе в тренажёре ЕГЭ вопрос
            автоматически попадёт сюда для повторной отработки.
          </p>
        ) : (
          <div className="divide-y divide-[#EFECE5] border-t border-[#EFECE5]">
            {mistakeQuestions.map((mq) => (
              <div key={mq.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-2xl">
                  <div className="text-sm font-medium text-[#14213D]">{mq.prompt}</div>
                  <div className="mt-1 text-xs text-[#5A6270]">{mq.explanation}</div>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('theory', mq.topicId)}
                  className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D] shrink-0"
                >
                  Повторить тему
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
