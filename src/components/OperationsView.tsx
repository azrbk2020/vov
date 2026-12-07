import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Search } from 'lucide-react';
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

export const OperationsView: React.FC = () => {
  const {
    selectedItemId,
    studiedOperationIds,
    markOperationStudied,
    navigateTo,
    startPracticeWithPreset,
  } = useAppStore();

  const [periodFilter, setPeriodFilter] = useState<WarPeriodId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [revealedQuestions, setRevealedQuestions] = useState<Record<string, boolean>>({});

  const filtered = MILITARY_OPERATIONS.filter((op) => {
    const matchPeriod = periodFilter === 'all' || op.periodId === periodFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      op.title.toLowerCase().includes(q) ||
      op.territory.toLowerCase().includes(q) ||
      op.sovietFrontsAndCommanders.some(
        (f) => f.front.toLowerCase().includes(q) || f.commander.toLowerCase().includes(q)
      ) ||
      op.armyCommandersConfirmed.some(
        (a) => a.name.toLowerCase().includes(q) || a.army.toLowerCase().includes(q)
      );
    return matchPeriod && matchQuery;
  });

  const activeOp =
    MILITARY_OPERATIONS.find((o) => o.id === selectedItemId) || filtered[0] || MILITARY_OPERATIONS[0];

  useEffect(() => {
    setRevealedQuestions({});
  }, [activeOp.id]);

  const opImage = activeOp.imageId
    ? HISTORICAL_IMAGES.find((img) => img.id === activeOp.imageId)
    : undefined;
  const isStudied = studiedOperationIds.includes(activeOp.id);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DED8CE] pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
            Битвы и военные операции
          </h1>
          <p className="mt-1 text-sm text-[#5A6270]">
            База данных стратегических операций · {studiedOperationIds.length} из{' '}
            {MILITARY_OPERATIONS.length} изучено
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#5A6270] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск операции, фронта, армии..."
            className="w-full rounded-lg border border-[#DED8CE] bg-white pl-9 pr-3 py-2 text-sm text-[#1C2026] placeholder:text-[#8A92A0] focus:border-[#14213D] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1 w-fit">
        <button
          type="button"
          onClick={() => setPeriodFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            periodFilter === 'all' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
          }`}
        >
          Все операции ({MILITARY_OPERATIONS.length})
        </button>
        {WAR_PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPeriodFilter(p.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              periodFilter === p.id ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            {p.shortTitle}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Operations List */}
        <aside className="lg:col-span-4 rounded-xl border border-[#DED8CE] bg-white overflow-hidden">
          <div className="max-h-[380px] lg:max-h-[75vh] overflow-y-auto divide-y divide-[#EFECE5]">
            {filtered.length === 0 ? (
              <div className="p-6 text-sm text-[#5A6270] text-center">
                Операции по заданному запросу не найдены.
              </div>
            ) : (
              filtered.map((op) => {
                const active = op.id === activeOp.id;
                const done = studiedOperationIds.includes(op.id);
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => navigateTo('operations', op.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors ${
                      active ? 'bg-[#14213D] text-white' : 'hover:bg-[#F7F5F0] text-[#1C2026]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          active ? 'text-[#D4AF63]' : 'text-[#8C1D24]'
                        }`}
                      >
                        {op.startDate} — {op.endDate}
                      </span>
                      {done && (
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            active ? 'text-[#D4AF63]' : 'text-[#2B6E47]'
                          }`}
                        />
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold">{op.title}</div>
                    <div className={`mt-0.5 text-xs ${active ? 'text-[#B8C2D4]' : 'text-[#5A6270]'}`}>
                      {op.periodLabel}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Operation Dossier */}
        <article className="lg:col-span-8 rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-7">
          <header className="border-b border-[#EFECE5] pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6270]">
              <span>{activeOp.periodLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#8C1D24] font-medium tabular-nums">
                {activeOp.startDate} — {activeOp.endDate}
              </span>
            </div>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
              {activeOp.title}
            </h2>
            <p className="mt-2 text-sm text-[#4A5260]">
              <strong className="text-[#14213D]">Территория:</strong> {activeOp.territory}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => markOperationStudied(activeOp.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isStudied
                    ? 'bg-[#E9F3EC] text-[#1E5631] border border-[#B8D8C2]'
                    : 'bg-[#14213D] text-white hover:bg-[#1E3158]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isStudied ? 'Карточка изучена' : 'Отметить как изученную'}</span>
              </button>
              {activeOp.relatedTopicIds[0] && (
                <button
                  type="button"
                  onClick={() =>
                    startPracticeWithPreset({ mode: 'topic', topicId: activeOp.relatedTopicIds[0] })
                  }
                  className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] px-4 py-2 text-sm font-medium text-[#14213D] hover:bg-[#EFECE5] transition-colors"
                >
                  Тест по теме
                </button>
              )}
            </div>
          </header>

          {opImage && (
            <figure className="space-y-2">
              <div className="overflow-hidden rounded-lg border border-[#DED8CE]">
                <img
                  src={opImage.src}
                  alt={opImage.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-72 object-cover"
                />
              </div>
              <figcaption className="text-xs text-[#5A6270] italic">{opImage.caption}</figcaption>
            </figure>
          )}

          {/* Sides & Objectives */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 space-y-2">
              <div className="text-xs font-semibold text-[#14213D]">Силы СССР</div>
              <p className="text-sm text-[#2B303A] leading-relaxed">{activeOp.opposingSides.ussr}</p>
            </div>
            <div className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 space-y-2">
              <div className="text-xs font-semibold text-[#8C1D24]">Силы противника</div>
              <p className="text-sm text-[#2B303A] leading-relaxed">{activeOp.opposingSides.enemy}</p>
            </div>
          </div>

          <section className="space-y-2">
            <h3 className="text-base font-semibold text-[#14213D]">Цели операции</h3>
            <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
              {activeOp.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </section>

          {/* Soviet Fronts and Commanders */}
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-[#14213D]">
              Советские фронты и их командующие
            </h3>
            <div className="overflow-x-auto rounded-lg border border-[#DED8CE]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F5F0] text-xs text-[#5A6270] border-b border-[#DED8CE]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Фронт / Объединение</th>
                    <th className="py-2.5 px-4 font-medium">Командующий</th>
                    <th className="py-2.5 px-4 font-medium">Период</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE5]">
                  {activeOp.sovietFrontsAndCommanders.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4 font-medium text-[#14213D]">{item.front}</td>
                      <td className="py-2.5 px-4 text-[#2B303A]">{item.commander}</td>
                      <td className="py-2.5 px-4 font-mono text-xs text-[#5A6270] tabular-nums">
                        {item.period || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Confirmed Army Commanders */}
          {activeOp.armyCommandersConfirmed.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-base font-semibold text-[#14213D]">
                Подтверждённые командующие армиями
              </h3>
              <div className="overflow-x-auto rounded-lg border border-[#DED8CE]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F5F0] text-xs text-[#5A6270] border-b border-[#DED8CE]">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Командарм</th>
                      <th className="py-2.5 px-4 font-medium">Армия</th>
                      <th className="py-2.5 px-4 font-medium">Период</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE5]">
                    {activeOp.armyCommandersConfirmed.map((ac, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-4 font-medium text-[#14213D]">{ac.name}</td>
                        <td className="py-2.5 px-4 text-[#2B303A]">
                          <div>{ac.army}</div>
                          {ac.note && <div className="text-xs text-[#5A6270] mt-0.5">{ac.note}</div>}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-xs text-[#5A6270] tabular-nums">
                          {ac.period}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Stages & Key Events */}
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-[#14213D]">Основные этапы операции</h3>
            <div className="space-y-3">
              {activeOp.stages.map((st, idx) => (
                <div key={idx} className="rounded-lg border border-[#DED8CE] p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-sm text-[#14213D]">
                      {idx + 1}. {st.name}
                    </span>
                    <span className="font-mono text-xs text-[#8C1D24] tabular-nums">
                      {st.dates}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#2B303A] leading-relaxed">{st.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-semibold text-[#14213D]">Ключевые события</h3>
            <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
              {activeOp.keyEvents.map((ev, idx) => (
                <li key={idx}>{ev}</li>
              ))}
            </ul>
          </section>

          {/* Result & Significance */}
          <div className="grid sm:grid-cols-2 gap-6 pt-3 border-t border-[#EFECE5]">
            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#14213D]">Результат</h3>
              <p className="text-sm text-[#2B303A] leading-relaxed">{activeOp.result}</p>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#14213D]">Историческое значение</h3>
              <p className="text-sm text-[#2B303A] leading-relaxed">
                {activeOp.historicalSignificance}
              </p>
            </section>
          </div>

          {/* Control Questions */}
          <section className="rounded-lg border border-[#DED8CE] bg-[#FBF8F1] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#14213D]">Контрольные вопросы</h3>
            <div className="space-y-3">
              {activeOp.controlQuestions.map((cq, idx) => {
                const key = `${activeOp.id}-${idx}`;
                const shown = !!revealedQuestions[key];
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="text-sm font-medium text-[#1C2026]">{cq.question}</div>
                    {shown ? (
                      <div className="text-sm text-[#1E5631] bg-[#E9F3EC] rounded-md px-3 py-2">
                        {cq.answer}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealedQuestions((prev) => ({ ...prev, [key]: true }))}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14213D] hover:text-[#8C1D24]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Показать ответ</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Related Links */}
          <section className="pt-3 border-t border-[#EFECE5] space-y-3">
            <div className="text-xs font-semibold text-[#5A6270]">Связанные разделы</div>
            <div className="flex flex-wrap gap-2">
              {activeOp.relatedCommanderIds.map((cid) => {
                const c = MILITARY_COMMANDERS.find((x) => x.id === cid);
                if (!c) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => navigateTo('commanders', c.id)}
                    className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D]"
                  >
                    {c.shortName}
                  </button>
                );
              })}
              {activeOp.relatedOperationIds.map((oid) => {
                const o = MILITARY_OPERATIONS.find((x) => x.id === oid);
                if (!o) return null;
                return (
                  <button
                    key={oid}
                    type="button"
                    onClick={() => navigateTo('operations', o.id)}
                    className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#8C1D24] hover:border-[#8C1D24]"
                  >
                    {o.title}
                  </button>
                );
              })}
              {activeOp.relatedTopicIds.map((tid) => {
                const t = ALL_THEORY_TOPICS.find((x) => x.id === tid);
                if (!t) return null;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => navigateTo('theory', t.id)}
                    className="rounded-md border border-[#DED8CE] bg-white px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D]"
                  >
                    Тема: {t.title}
                  </button>
                );
              })}
            </div>
          </section>

          <footer className="pt-3 border-t border-[#EFECE5] text-xs text-[#5A6270]">
            Источники:{' '}
            {activeOp.sourceRefs
              .map((r) => SOURCE_REFERENCES[r]?.title)
              .filter(Boolean)
              .join(' · ')}
          </footer>
        </article>
      </div>
    </div>
  );
};
