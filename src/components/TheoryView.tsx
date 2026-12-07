import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
} from 'lucide-react';
import {
  ALL_THEORY_TOPICS,
  HISTORICAL_IMAGES,
  MILITARY_COMMANDERS,
  MILITARY_OPERATIONS,
  SOURCE_REFERENCES,
  WAR_PERIODS,
} from '../data';
import { useAppStore } from '../store/useAppStore';
import type { WarPeriodId } from '../types/history';

export const TheoryView: React.FC = () => {
  const {
    selectedItemId,
    studiedTopicIds,
    toggleTopicStudied,
    navigateTo,
    startPracticeWithPreset,
  } = useAppStore();

  const [selectedPeriod, setSelectedPeriod] = useState<WarPeriodId | 'all'>('all');

  const activeTopic =
    ALL_THEORY_TOPICS.find((t) => t.id === selectedItemId) ||
    ALL_THEORY_TOPICS.find((t) => selectedPeriod === 'all' || t.periodId === selectedPeriod) ||
    ALL_THEORY_TOPICS[0];

  useEffect(() => {
    if (selectedItemId) {
      const found = ALL_THEORY_TOPICS.find((t) => t.id === selectedItemId);
      if (found) setSelectedPeriod(found.periodId);
    }
  }, [selectedItemId]);

  const filteredTopics = ALL_THEORY_TOPICS.filter(
    (t) => selectedPeriod === 'all' || t.periodId === selectedPeriod
  );

  const currentIdx = ALL_THEORY_TOPICS.findIndex((t) => t.id === activeTopic.id);
  const prevTopic = currentIdx > 0 ? ALL_THEORY_TOPICS[currentIdx - 1] : null;
  const nextTopic =
    currentIdx < ALL_THEORY_TOPICS.length - 1 ? ALL_THEORY_TOPICS[currentIdx + 1] : null;

  const isStudied = studiedTopicIds.includes(activeTopic.id);
  const topicImage = activeTopic.imageId
    ? HISTORICAL_IMAGES.find((img) => img.id === activeTopic.imageId)
    : undefined;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DED8CE] pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
            Теоретический курс
          </h1>
          <p className="mt-1 text-sm text-[#5A6270]">
            4 исторических периода · {studiedTopicIds.length} из {ALL_THEORY_TOPICS.length} тем изучено
          </p>
        </div>

        {/* Period segmented tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1">
          <button
            type="button"
            onClick={() => setSelectedPeriod('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              selectedPeriod === 'all'
                ? 'bg-white text-[#14213D] shadow-sm'
                : 'text-[#4A5260] hover:text-[#14213D]'
            }`}
          >
            Все разделы
          </button>
          {WAR_PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedPeriod(p.id);
                const first = ALL_THEORY_TOPICS.find((t) => t.periodId === p.id);
                if (first) navigateTo('theory', first.id);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedPeriod === p.id
                  ? 'bg-white text-[#14213D] shadow-sm'
                  : 'text-[#4A5260] hover:text-[#14213D]'
              }`}
            >
              {p.shortTitle}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Topic Index */}
        <aside className="lg:col-span-4 rounded-xl border border-[#DED8CE] bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EFECE5] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#14213D]">
              Темы курса ({filteredTopics.length})
            </span>
            <BookOpen className="w-4 h-4 text-[#5A6270]" />
          </div>
          <div className="max-h-[420px] lg:max-h-[75vh] overflow-y-auto divide-y divide-[#EFECE5]">
            {filteredTopics.map((topic) => {
              const active = topic.id === activeTopic.id;
              const done = studiedTopicIds.includes(topic.id);
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => navigateTo('theory', topic.id)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                    active ? 'bg-[#14213D] text-white' : 'hover:bg-[#F7F5F0] text-[#1C2026]'
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2
                        className={`w-4 h-4 ${active ? 'text-[#D4AF63]' : 'text-[#2B6E47]'}`}
                      />
                    ) : (
                      <Circle className={`w-4 h-4 ${active ? 'text-[#8B97AD]' : 'text-[#B5AEA2]'}`} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-mono tabular-nums ${
                        active ? 'text-[#D4AF63]' : 'text-[#5A6270]'
                      }`}
                    >
                      Тема {topic.order} · {topic.dateRange}
                    </div>
                    <div className="mt-0.5 text-sm font-medium leading-snug">{topic.title}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Topic Reading Canvas */}
        <article className="lg:col-span-8 rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-7">
          <header className="border-b border-[#EFECE5] pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6270]">
              <span>{activeTopic.periodTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeTopic.dateRange}</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
              {activeTopic.order}. {activeTopic.title}
            </h2>
            <p className="mt-3 text-base text-[#3A414D] leading-relaxed">{activeTopic.summary}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggleTopicStudied(activeTopic.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isStudied
                    ? 'bg-[#E9F3EC] text-[#1E5631] border border-[#B8D8C2]'
                    : 'bg-[#14213D] text-white hover:bg-[#1E3158]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isStudied ? 'Тема изучена' : 'Отметить как изученную'}</span>
              </button>

              <button
                type="button"
                onClick={() => startPracticeWithPreset({ mode: 'topic', topicId: activeTopic.id })}
                className="inline-flex items-center gap-2 rounded-lg border border-[#DED8CE] bg-[#F7F5F0] px-4 py-2 text-sm font-medium text-[#14213D] hover:bg-[#EFECE5] transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Решать задания по теме</span>
              </button>
            </div>
          </header>

          {topicImage && (
            <figure className="space-y-2">
              <div className="overflow-hidden rounded-lg border border-[#DED8CE] bg-[#EFECE5]">
                <img
                  src={topicImage.src}
                  alt={topicImage.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-80 object-cover"
                />
              </div>
              <figcaption className="text-xs text-[#5A6270] italic">
                {topicImage.caption}
              </figcaption>
            </figure>
          )}

          {/* Context */}
          <section className="max-w-3xl space-y-2">
            <h3 className="text-base font-semibold text-[#14213D]">Исторический контекст</h3>
            <p className="text-[15px] text-[#2B303A] leading-relaxed">{activeTopic.context}</p>
          </section>

          {/* Causes */}
          <section className="max-w-3xl space-y-2">
            <h3 className="text-base font-semibold text-[#14213D]">Причины и предпосылки</h3>
            <ul className="space-y-2 text-[15px] text-[#2B303A] leading-relaxed list-disc pl-5">
              {activeTopic.causes.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </section>

          {/* Chronology Table */}
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-[#14213D]">Основные события и хронология</h3>
            <div className="overflow-x-auto rounded-lg border border-[#DED8CE]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F5F0] text-xs text-[#5A6270] border-b border-[#DED8CE]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium w-44">Дата</th>
                    <th className="py-2.5 px-4 font-medium">Событие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE5]">
                  {activeTopic.eventsAndChronology.map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-3 px-4 font-mono text-xs font-medium text-[#8C1D24] tabular-nums whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-3 px-4 text-[#2B303A] leading-relaxed">
                        {row.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Participants & Outcomes */}
          <div className="grid sm:grid-cols-2 gap-6 pt-2 border-t border-[#EFECE5]">
            <section className="space-y-2">
              <h3 className="text-base font-semibold text-[#14213D]">Ключевые участники</h3>
              <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
                {activeTopic.keyParticipants.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2">
              <h3 className="text-base font-semibold text-[#14213D]">Основные итоги</h3>
              <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
                {activeTopic.outcomes.map((o, idx) => (
                  <li key={idx}>{o}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Significance & Connections */}
          <section className="max-w-3xl space-y-3 pt-2 border-t border-[#EFECE5]">
            <div>
              <h3 className="text-base font-semibold text-[#14213D]">Историческое значение</h3>
              <p className="mt-1 text-[15px] text-[#2B303A] leading-relaxed">
                {activeTopic.historicalSignificance}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#4A5260]">Связь с другими событиями войны</h3>
              <ul className="mt-1 space-y-1 text-sm text-[#4A5260] list-disc pl-5">
                {activeTopic.connections.map((conn, idx) => (
                  <li key={idx}>{conn}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* EGE Must-Know Box */}
          <section className="rounded-lg border border-[#D4AF63]/60 bg-[#FBF8F1] p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#14213D]">
              Что особенно важно запомнить для ЕГЭ 2027
            </h3>
            <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
              {activeTopic.egeMustKnow.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          {activeTopic.debatablePoints && (
            <section className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 space-y-1">
              <div className="text-xs font-semibold text-[#8C1D24]">Дискуссионные оценки в историографии</div>
              <p className="text-sm text-[#2B303A] leading-relaxed">{activeTopic.debatablePoints}</p>
            </section>
          )}

          {/* Cross-links */}
          {((activeTopic.relatedOperationIds?.length ?? 0) > 0 ||
            (activeTopic.relatedCommanderIds?.length ?? 0) > 0) && (
            <section className="pt-3 border-t border-[#EFECE5] space-y-3">
              <div className="text-xs font-semibold text-[#5A6270]">Связанные материалы справочника</div>
              <div className="flex flex-wrap gap-2">
                {(activeTopic.relatedOperationIds ?? []).map((opId) => {
                  const op = MILITARY_OPERATIONS.find((o) => o.id === opId);
                  if (!op) return null;
                  return (
                    <button
                      key={opId}
                      type="button"
                      onClick={() => navigateTo('operations', op.id)}
                      className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D] transition-colors"
                    >
                      Операция: {op.title}
                    </button>
                  );
                })}
                {(activeTopic.relatedCommanderIds ?? []).map((cId) => {
                  const cmd = MILITARY_COMMANDERS.find((c) => c.id === cId);
                  if (!cmd) return null;
                  return (
                    <button
                      key={cId}
                      type="button"
                      onClick={() => navigateTo('commanders', cmd.id)}
                      className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D] transition-colors"
                    >
                      {cmd.shortName}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Sources */}
          <footer className="pt-4 border-t border-[#EFECE5] text-xs text-[#5A6270] space-y-1">
            <div className="font-semibold text-[#4A5260]">Источники и методическая основа:</div>
            <ul className="space-y-0.5">
              {activeTopic.sourceRefs.map((refId) => {
                const s = SOURCE_REFERENCES[refId];
                return s ? (
                  <li key={refId}>
                    {s.title} {s.author ? `(${s.author})` : ''}
                  </li>
                ) : null;
              })}
            </ul>
          </footer>

          {/* Prev / Next Navigation */}
          <div className="pt-4 border-t border-[#DED8CE] flex items-center justify-between gap-4">
            {prevTopic ? (
              <button
                type="button"
                onClick={() => navigateTo('theory', prevTopic.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#14213D] hover:text-[#8C1D24] transition-colors text-left"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-xs">{prevTopic.title}</span>
              </button>
            ) : (
              <div />
            )}
            {nextTopic && (
              <button
                type="button"
                onClick={() => navigateTo('theory', nextTopic.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#14213D] hover:text-[#8C1D24] transition-colors text-right"
              >
                <span className="truncate max-w-[200px] sm:max-w-xs">{nextTopic.title}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
};
