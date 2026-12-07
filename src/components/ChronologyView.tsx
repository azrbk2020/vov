import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import {
  HISTORICAL_EVENTS,
  MILITARY_COMMANDERS,
  MILITARY_OPERATIONS,
  YEARLY_OVERVIEW_TABLE,
} from '../data';
import { useAppStore } from '../store/useAppStore';

type ChronologyTab = 'timeline' | 'yearly_table' | 'trainer';
type YearFilter = 'all' | 1941 | 1942 | 1943 | 1944 | 1945;
type CategoryFilter = 'all' | 'operation' | 'political' | 'conference' | 'liberation' | 'economy';

const CATEGORY_LABELS: Record<Exclude<CategoryFilter, 'all'>, string> = {
  operation: 'Военные операции',
  political: 'Политические события',
  conference: 'Международные конференции',
  liberation: 'Освобождение городов',
  economy: 'Тыл и экономика',
};

function shuffleSample<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export const ChronologyView: React.FC = () => {
  const { navigateTo } = useAppStore();
  const [activeTab, setActiveTab] = useState<ChronologyTab>('timeline');
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');
  const [catFilter, setCatFilter] = useState<CategoryFilter>('all');

  // Chronology ordering mini-trainer state
  const [roundEvents, setRoundEvents] = useState(() =>
    shuffleSample(HISTORICAL_EVENTS, 4)
  );
  const [trainerChecked, setTrainerChecked] = useState(false);

  const filteredEvents = useMemo(() => {
    return HISTORICAL_EVENTS.filter((ev) => {
      const matchYear = yearFilter === 'all' || ev.year === yearFilter;
      const matchCat = catFilter === 'all' || ev.category === catFilter;
      return matchYear && matchCat;
    }).sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  }, [yearFilter, catFilter]);

  const moveItem = (index: number, dir: -1 | 1) => {
    if (trainerChecked) return;
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= roundEvents.length) return;
    const next = [...roundEvents];
    [next[index], next[nextIdx]] = [next[nextIdx], next[index]];
    setRoundEvents(next);
  };

  const correctSorted = useMemo(
    () => [...roundEvents].sort((a, b) => a.sortDate.localeCompare(b.sortDate)),
    [roundEvents]
  );

  const isTrainerOrderCorrect = roundEvents.every(
    (ev, idx) => ev.id === correctSorted[idx]?.id
  );

  const startNewRound = () => {
    setRoundEvents(shuffleSample(HISTORICAL_EVENTS, 4));
    setTrainerChecked(false);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DED8CE] pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
            Историческая хронология (1941–1945)
          </h1>
          <p className="mt-1 text-sm text-[#5A6270]">
            С 22 июня 1941 года по 2 сентября 1945 года · Шкала, сводная таблица по годам и тренажёр
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#EFECE5] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'timeline' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            Временная шкала
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('yearly_table')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'yearly_table' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            Таблица по годам
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('trainer')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'trainer' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            Тренировка хронологии
          </button>
        </div>
      </div>

      {activeTab === 'timeline' && (
        <div className="space-y-5">
          {/* Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1 w-fit">
              {(['all', 1941, 1942, 1943, 1944, 1945] as YearFilter[]).map((y) => (
                <button
                  key={String(y)}
                  type="button"
                  onClick={() => setYearFilter(y)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors tabular-nums whitespace-nowrap ${
                    yearFilter === y ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
                  }`}
                >
                  {y === 'all' ? 'Все годы' : `${y} год`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1 w-fit">
              <button
                type="button"
                onClick={() => setCatFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  catFilter === 'all' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
                }`}
              >
                Все типы
              </button>
              {(Object.keys(CATEGORY_LABELS) as Exclude<CategoryFilter, 'all'>[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    catFilter === cat ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline List */}
          <div className="rounded-xl border border-[#DED8CE] bg-white divide-y divide-[#EFECE5]">
            {filteredEvents.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#5A6270]">
                Нет событий, удовлетворяющих выбранным фильтрам.
              </div>
            ) : (
              filteredEvents.map((ev) => (
                <div key={ev.id} className="p-5 sm:p-6 grid md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-3 space-y-1">
                    <div className="font-mono text-sm font-semibold text-[#8C1D24] tabular-nums">
                      {ev.date}
                    </div>
                    <div className="text-xs text-[#5A6270]">
                      {CATEGORY_LABELS[ev.category]}
                    </div>
                  </div>
                  <div className="md:col-span-9 space-y-2">
                    <h3 className="text-base font-semibold text-[#14213D]">{ev.title}</h3>
                    <p className="text-sm text-[#2B303A] leading-relaxed">{ev.description}</p>
                    <p className="text-xs text-[#4A5260]">
                      <strong className="text-[#14213D]">Значение:</strong> {ev.significance}
                    </p>
                    {(ev.relatedOperationIds.length > 0 || ev.relatedCommanderIds.length > 0) && (
                      <div className="pt-1 flex flex-wrap gap-2">
                        {ev.relatedOperationIds.map((oid) => {
                          const o = MILITARY_OPERATIONS.find((x) => x.id === oid);
                          return o ? (
                            <button
                              key={oid}
                              type="button"
                              onClick={() => navigateTo('operations', o.id)}
                              className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-2.5 py-1 text-xs font-medium text-[#14213D] hover:border-[#14213D]"
                            >
                              {o.title}
                            </button>
                          ) : null;
                        })}
                        {ev.relatedCommanderIds.map((cid) => {
                          const c = MILITARY_COMMANDERS.find((x) => x.id === cid);
                          return c ? (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => navigateTo('commanders', c.id)}
                              className="rounded-md border border-[#DED8CE] bg-white px-2.5 py-1 text-xs font-medium text-[#4A5260] hover:border-[#14213D] hover:text-[#14213D]"
                            >
                              {c.shortName}
                            </button>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'yearly_table' && (
        <section className="rounded-xl border border-[#DED8CE] bg-white overflow-hidden">
          <div className="p-5 border-b border-[#EFECE5]">
            <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
              Главные события войны по годам (1941–1945)
            </h2>
            <p className="mt-1 text-sm text-[#5A6270]">
              Сопоставление событий на фронте, в тылу, во внешней политике и изменение стратегической обстановки
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#14213D] text-[#F7F5F0] text-xs">
                <tr>
                  <th className="py-3 px-4 font-semibold w-20">Год</th>
                  <th className="py-3 px-4 font-semibold">На фронте</th>
                  <th className="py-3 px-4 font-semibold">В тылу и экономике</th>
                  <th className="py-3 px-4 font-semibold">Внешняя политика</th>
                  <th className="py-3 px-4 font-semibold">Стратегическая ситуация</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8CE]">
                {YEARLY_OVERVIEW_TABLE.map((row) => (
                  <tr key={row.year} className="align-top">
                    <td className="py-4 px-4 font-mono text-base font-bold text-[#8C1D24] tabular-nums">
                      {row.year}
                    </td>
                    <td className="py-4 px-4 text-[#2B303A] leading-relaxed">{row.frontEvents}</td>
                    <td className="py-4 px-4 text-[#2B303A] leading-relaxed">{row.rearAndEconomy}</td>
                    <td className="py-4 px-4 text-[#2B303A] leading-relaxed">{row.foreignPolicy}</td>
                    <td className="py-4 px-4 font-medium text-[#14213D] leading-relaxed">
                      {row.strategicSituation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'trainer' && (
        <section className="max-w-3xl rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
              Тренировка хронологии (формат задания № 2 ЕГЭ)
            </h2>
            <p className="mt-1 text-sm text-[#5A6270]">
              Расставьте события от самого раннего (сверху) к самому позднему (снизу) с помощью кнопок перемещения.
            </p>
          </div>

          <div className="space-y-2.5">
            {roundEvents.map((ev, idx) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-[#8C1D24] mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-[#14213D]">{ev.title}</div>
                    {trainerChecked && (
                      <div className="mt-1 font-mono text-xs text-[#5A6270] tabular-nums">
                        Дата: {ev.date}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0 || trainerChecked}
                    onClick={() => moveItem(idx, -1)}
                    className="rounded-md border border-[#DED8CE] bg-white p-1.5 text-[#14213D] disabled:opacity-40 hover:bg-[#EFECE5]"
                    aria-label="Переместить выше"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === roundEvents.length - 1 || trainerChecked}
                    onClick={() => moveItem(idx, 1)}
                    className="rounded-md border border-[#DED8CE] bg-white p-1.5 text-[#14213D] disabled:opacity-40 hover:bg-[#EFECE5]"
                    aria-label="Переместить ниже"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {trainerChecked && (
            <div
              className={`rounded-lg p-4 border ${
                isTrainerOrderCorrect
                  ? 'bg-[#E9F3EC] border-[#B8D8C2] text-[#1E5631]'
                  : 'bg-[#FDF2F2] border-[#E8BABA] text-[#8C1D24]'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                {isTrainerOrderCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Верно! Хронологическая последовательность восстановлена точно.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Есть ошибка. Правильный порядок событий:</span>
                  </>
                )}
              </div>
              {!isTrainerOrderCorrect && (
                <ol className="mt-2 space-y-1 text-xs text-[#2B303A] list-decimal pl-5">
                  {correctSorted.map((c) => (
                    <li key={c.id}>
                      <span className="font-mono font-semibold">{c.date}</span> — {c.title}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {!trainerChecked ? (
              <button
                type="button"
                onClick={() => setTrainerChecked(true)}
                className="rounded-lg bg-[#14213D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158] transition-colors"
              >
                Проверить последовательность
              </button>
            ) : (
              <button
                type="button"
                onClick={startNewRound}
                className="inline-flex items-center gap-2 rounded-lg bg-[#14213D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E3158] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Следующая четвёрка событий</span>
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
