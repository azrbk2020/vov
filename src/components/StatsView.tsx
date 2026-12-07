import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ALL_THEORY_TOPICS, LEITNER_CARDS, WAR_PERIODS } from '../data';
import { getCategoryStats, getMistakeQuestionIds, useAppStore } from '../store/useAppStore';
import type { AnalyticsCategory } from '../types/history';

const ANALYTICS_LABELS: Record<AnalyticsCategory, string> = {
  dates: 'Даты',
  operations: 'Битвы и операции',
  commanders: 'Полководцы',
  army_commanders: 'Командующие армиями',
  heroes: 'Герои',
  sources: 'Исторические источники',
  causes_effects: 'Причины и последствия',
  terms: 'Исторические понятия',
};

export const StatsView: React.FC = () => {
  const {
    studiedTopicIds,
    answers,
    leitnerMap,
    sessions,
    navigateTo,
    resetAllProgress,
  } = useAppStore();

  const [confirmReset, setConfirmReset] = useState(false);

  const totalTopics = ALL_THEORY_TOPICS.length;
  const remainingTopics = Math.max(0, totalTopics - studiedTopicIds.length);
  const totalAnswers = answers.length;
  const correctAnswers = answers.filter((a) => a.isCorrect).length;
  const accuracy = totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0;
  const mistakesCount = getMistakeQuestionIds(answers).length;

  const now = Date.now();
  const dueCardsCount = LEITNER_CARDS.filter((c) => {
    const p = leitnerMap[c.id];
    return !p || p.nextReviewAt <= now;
  }).length;

  const categoryStats = useMemo(() => getCategoryStats(answers), [answers]);

  // Strongest and weakest topics based on answers
  const topicPerf = useMemo(() => {
    const map: Record<string, { total: number; correct: number }> = {};
    for (const a of answers) {
      if (!map[a.topicId]) map[a.topicId] = { total: 0, correct: 0 };
      map[a.topicId].total += 1;
      if (a.isCorrect) map[a.topicId].correct += 1;
    }
    return Object.entries(map)
      .map(([topicId, st]) => {
        const t = ALL_THEORY_TOPICS.find((x) => x.id === topicId);
        return {
          topicId,
          title: t?.title || topicId,
          pct: Math.round((st.correct / st.total) * 100),
          total: st.total,
        };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [answers]);

  const strongestTopics = topicPerf.filter((t) => t.pct >= 70).slice(0, 3);
  const weakestTopics = [...topicPerf].reverse().filter((t) => t.pct < 70).slice(0, 3);

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DED8CE] pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
            Моя статистика и прогресс подготовки
          </h1>
          <p className="mt-1 text-sm text-[#5A6270]">
            Локальная аналитика (сохраняется автоматически в IndexedDB устройства)
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3.5 py-2 text-xs font-medium text-[#8C1D24] hover:bg-[#FDF2F2] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Сбросить прогресс</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-[#8C1D24] bg-[#FDF2F2] px-3 py-2 text-xs">
            <span className="text-[#8C1D24] font-medium">Удалить всю историю прогресса?</span>
            <button
              type="button"
              onClick={async () => {
                await resetAllProgress(LEITNER_CARDS.map((c) => c.id));
                setConfirmReset(false);
              }}
              className="rounded bg-[#8C1D24] px-2.5 py-1 text-white font-semibold"
            >
              Да
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded border border-[#DED8CE] bg-white px-2.5 py-1 text-[#14213D]"
            >
              Отмена
            </button>
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Изучено тем</div>
          <div className="mt-1 text-2xl font-bold text-[#14213D] tabular-nums">
            {studiedTopicIds.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Осталось тем</div>
          <div className="mt-1 text-2xl font-bold text-[#14213D] tabular-nums">
            {remainingTopics}
          </div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Выполнено заданий</div>
          <div className="mt-1 text-2xl font-bold text-[#14213D] tabular-nums">{totalAnswers}</div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Верных ответов</div>
          <div className="mt-1 text-2xl font-bold text-[#2B6E47] tabular-nums">
            {totalAnswers > 0 ? `${accuracy}%` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Ошибок на отработку</div>
          <div className="mt-1 text-2xl font-bold text-[#8C1D24] tabular-nums">
            {mistakesCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Карточек на сегодня</div>
          <div className="mt-1 text-2xl font-bold text-[#B48A3E] tabular-nums">
            {dueCardsCount}
          </div>
        </div>
      </section>

      {/* Four War Periods Visual Chart */}
      <section className="rounded-xl border border-[#DED8CE] bg-white p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
          Освоение четырёх периодов войны
        </h2>
        <div className="space-y-4">
          {WAR_PERIODS.map((p) => {
            const periodTopics = ALL_THEORY_TOPICS.filter((t) => t.periodId === p.id);
            const done = periodTopics.filter((t) => studiedTopicIds.includes(t.id)).length;
            const pct = periodTopics.length > 0 ? Math.round((done / periodTopics.length) * 100) : 0;

            const periodAnswers = answers.filter((a) => a.periodId === p.id);
            const periodCorrect = periodAnswers.filter((a) => a.isCorrect).length;
            const testPct =
              periodAnswers.length > 0
                ? Math.round((periodCorrect / periodAnswers.length) * 100)
                : 0;

            return (
              <div key={p.id} className="space-y-1.5">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold text-[#14213D]">
                    {p.shortTitle}. {p.title}
                  </span>
                  <span className="font-mono text-xs text-[#5A6270] tabular-nums">
                    Теория: {done}/{periodTopics.length} ({pct}%) · Тесты:{' '}
                    {periodAnswers.length > 0 ? `${testPct}%` : 'нет данных'}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#EFECE5] overflow-hidden">
                  <div
                    className="h-full bg-[#14213D] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8 Categories Breakdown */}
      <section className="rounded-xl border border-[#DED8CE] bg-white p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
          Прогресс по категориям знаний ЕГЭ
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(ANALYTICS_LABELS) as AnalyticsCategory[]).map((cat) => {
            const st = categoryStats[cat];
            const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
            return (
              <div key={cat} className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 space-y-2">
                <div className="text-xs font-semibold text-[#14213D]">{ANALYTICS_LABELS[cat]}</div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-bold text-[#14213D] tabular-nums">
                    {st.total > 0 ? `${pct}%` : '—'}
                  </span>
                  <span className="text-xs text-[#5A6270] tabular-nums">
                    {st.correct}/{st.total}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#DED8CE] overflow-hidden">
                  <div
                    className="h-full bg-[#B48A3E]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Strongest / Weakest Topics + Session History */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#DED8CE] bg-white p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
            Сильные и слабые темы
          </h2>
          {topicPerf.length === 0 ? (
            <p className="text-sm text-[#5A6270]">
              Выполните несколько практических заданий, чтобы сформировать рейтинг тем.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-[#2B6E47] mb-2">Сильные темы</div>
                {strongestTopics.length === 0 ? (
                  <p className="text-xs text-[#5A6270]">Пока нет тем с точностью ≥ 70%.</p>
                ) : (
                  <ul className="space-y-1.5 text-sm">
                    {strongestTopics.map((t) => (
                      <li key={t.topicId} className="flex justify-between gap-2">
                        <span className="text-[#14213D] truncate">{t.title}</span>
                        <span className="font-mono text-xs font-semibold text-[#2B6E47] tabular-nums">
                          {t.pct}%
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-3 border-t border-[#EFECE5]">
                <div className="text-xs font-semibold text-[#8C1D24] mb-2">
                  Темы, требующие повторения
                </div>
                {weakestTopics.length === 0 ? (
                  <p className="text-xs text-[#5A6270]">Отличный результат: слабых тем не выявлено.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {weakestTopics.map((t) => (
                      <li key={t.topicId} className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => navigateTo('theory', t.topicId)}
                          className="text-left text-[#14213D] hover:text-[#8C1D24] truncate"
                        >
                          {t.title}
                        </button>
                        <span className="font-mono text-xs font-semibold text-[#8C1D24] tabular-nums">
                          {t.pct}%
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#DED8CE] bg-white p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
            История занятий и динамика
          </h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-[#5A6270]">
              Завершённые тренировочные сессии появятся здесь автоматически.
            </p>
          ) : (
            <div className="divide-y divide-[#EFECE5] max-h-64 overflow-y-auto">
              {sessions.slice(0, 15).map((s, idx) => {
                const pct =
                  s.totalQuestions > 0 ? Math.round((s.correctCount / s.totalQuestions) * 100) : 0;
                const d = new Date(s.timestamp);
                const dateStr = d.toLocaleDateString('ru-RU', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <div key={s.id || idx} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-[#14213D]">{s.title}</div>
                      <div className="text-xs text-[#5A6270] font-mono tabular-nums">{dateStr}</div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-sm font-semibold text-[#14213D]">
                        {s.correctCount}/{s.totalQuestions} ({pct}%)
                      </div>
                      <div className="text-xs text-[#5A6270]">{s.durationSeconds} сек</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
