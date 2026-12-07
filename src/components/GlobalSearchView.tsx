import React from 'react';
import { Search } from 'lucide-react';
import {
  ALL_THEORY_TOPICS,
  ARMY_COMMANDERS,
  HISTORICAL_EVENTS,
  HISTORICAL_TERMS,
  MILITARY_COMMANDERS,
  MILITARY_OPERATIONS,
  SPECIAL_ARTICLES,
  WAR_HEROES,
} from '../data';
import { useAppStore } from '../store/useAppStore';

export const GlobalSearchView: React.FC = () => {
  const { globalSearchQuery, setGlobalSearchQuery, navigateTo } = useAppStore();
  const q = globalSearchQuery.trim().toLowerCase();

  const theoryMatches = q
    ? ALL_THEORY_TOPICS.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q) ||
          t.dateRange.toLowerCase().includes(q) ||
          t.keyParticipants.some((p) => p.toLowerCase().includes(q))
      )
    : [];

  const opMatches = q
    ? MILITARY_OPERATIONS.filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.territory.toLowerCase().includes(q) ||
          o.startDate.toLowerCase().includes(q) ||
          o.sovietFrontsAndCommanders.some(
            (f) => f.front.toLowerCase().includes(q) || f.commander.toLowerCase().includes(q)
          ) ||
          o.armyCommandersConfirmed.some(
            (a) => a.name.toLowerCase().includes(q) || a.army.toLowerCase().includes(q)
          )
      )
    : [];

  const cmdMatches = q
    ? MILITARY_COMMANDERS.filter(
        (c) =>
          c.fullName.toLowerCase().includes(q) ||
          c.rankDuringMainEvents.toLowerCase().includes(q) ||
          c.frontsAndArmies.some((fa) => fa.unit.toLowerCase().includes(q)) ||
          c.majorOperations.some((m) => m.toLowerCase().includes(q))
      )
    : [];

  const armyCmdMatches = q
    ? ARMY_COMMANDERS.filter(
        (a) =>
          a.fullName.toLowerCase().includes(q) ||
          a.armiesCommanded.some((ac) => ac.army.toLowerCase().includes(q)) ||
          a.majorOperations.some((m) => m.toLowerCase().includes(q))
      )
    : [];

  const heroMatches = q
    ? WAR_HEROES.filter(
        (h) =>
          h.fullName.toLowerCase().includes(q) ||
          h.feat.toLowerCase().includes(q) ||
          h.branchOrActivity.toLowerCase().includes(q)
      )
    : [];

  const eventMatches = q
    ? HISTORICAL_EVENTS.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.date.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
      )
    : [];

  const termMatches = q
    ? HISTORICAL_TERMS.filter(
        (t) => t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q)
      )
    : [];

  const specialMatches = q
    ? SPECIAL_ARTICLES.filter(
        (s) => s.title.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q)
      )
    : [];

  const totalCount =
    theoryMatches.length +
    opMatches.length +
    cmdMatches.length +
    armyCmdMatches.length +
    heroMatches.length +
    eventMatches.length +
    termMatches.length +
    specialMatches.length;

  return (
    <div className="space-y-6 pb-10">
      <div className="border-b border-[#DED8CE] pb-4">
        <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
          Единый поиск по базе знаний
        </h1>
        <p className="mt-1 text-sm text-[#5A6270]">
          Фамилии полководцев и героев, номера армий, операции, города, даты и термины ЕГЭ
        </p>
      </div>

      <div className="relative max-w-2xl">
        <Search className="w-4 h-4 text-[#5A6270] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={globalSearchQuery}
          onChange={(e) => setGlobalSearchQuery(e.target.value)}
          placeholder="Например: Багратион, Чуйков, 62-я армия, Космодемьянская, ленд-лиз, 1943..."
          className="w-full rounded-xl border border-[#DED8CE] bg-white pl-10 pr-4 py-3 text-sm text-[#1C2026] placeholder:text-[#8A92A0] focus:border-[#14213D] focus:outline-none"
        />
      </div>

      {!q ? (
        <div className="rounded-xl border border-[#DED8CE] bg-white p-6 text-sm text-[#5A6270]">
          Введите запрос в поле поиска выше. Поиск мгновенно проверяет все разделы: курс теории,
          операции, полководцев, командующих армиями, героев, хронологию и словарь.
        </div>
      ) : totalCount === 0 ? (
        <div className="rounded-xl border border-[#DED8CE] bg-white p-6 text-sm text-[#5A6270]">
          По запросу «{globalSearchQuery}» совпадений не найдено.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-xs text-[#5A6270] tabular-nums">
            Найдено результатов: {totalCount}
          </div>

          {opMatches.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#8C1D24]">Битвы и военные операции</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {opMatches.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => navigateTo('operations', op.id)}
                    className="text-left rounded-lg border border-[#DED8CE] bg-white p-4 hover:border-[#14213D]"
                  >
                    <div className="text-xs font-mono text-[#8C1D24] tabular-nums">
                      {op.startDate} — {op.endDate}
                    </div>
                    <div className="mt-1 font-semibold text-[#14213D]">{op.title}</div>
                    <div className="mt-1 text-xs text-[#5A6270]">{op.territory}</div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {(cmdMatches.length > 0 || armyCmdMatches.length > 0) && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#14213D]">
                Полководцы и командующие армиями
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {cmdMatches.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigateTo('commanders', c.id)}
                    className="text-left rounded-lg border border-[#DED8CE] bg-white p-4 hover:border-[#14213D]"
                  >
                    <div className="font-semibold text-[#14213D]">{c.fullName}</div>
                    <div className="mt-1 text-xs text-[#5A6270]">{c.rankDuringMainEvents}</div>
                  </button>
                ))}
                {armyCmdMatches.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => navigateTo('commanders', a.id)}
                    className="text-left rounded-lg border border-[#DED8CE] bg-white p-4 hover:border-[#14213D]"
                  >
                    <div className="font-semibold text-[#14213D]">{a.fullName}</div>
                    <div className="mt-1 text-xs text-[#8C1D24]">
                      {a.armiesCommanded[0]?.army} ({a.armiesCommanded[0]?.period})
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {heroMatches.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#14213D]">Герои ВОВ</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {heroMatches.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => navigateTo('heroes', h.id)}
                    className="text-left rounded-lg border border-[#DED8CE] bg-white p-4 hover:border-[#14213D]"
                  >
                    <div className="font-semibold text-[#14213D]">{h.fullName}</div>
                    <div className="mt-1 text-xs text-[#5A6270]">{h.branchOrActivity}</div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {theoryMatches.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#14213D]">Темы теоретического курса</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {theoryMatches.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => navigateTo('theory', t.id)}
                    className="text-left rounded-lg border border-[#DED8CE] bg-white p-4 hover:border-[#14213D]"
                  >
                    <div className="text-xs font-mono text-[#5A6270] tabular-nums">
                      Тема {t.order} · {t.dateRange}
                    </div>
                    <div className="mt-1 font-semibold text-[#14213D]">{t.title}</div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {eventMatches.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#14213D]">События хронологии</h2>
              <div className="space-y-2">
                {eventMatches.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => navigateTo('chronology')}
                    className="w-full text-left rounded-lg border border-[#DED8CE] bg-white p-3.5 hover:border-[#14213D]"
                  >
                    <span className="font-mono text-xs font-semibold text-[#8C1D24] mr-2 tabular-nums">
                      {e.date}
                    </span>
                    <span className="text-sm font-medium text-[#14213D]">{e.title}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {termMatches.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#14213D]">Словарь понятий</h2>
              <div className="space-y-2">
                {termMatches.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => navigateTo('special-topics')}
                    className="w-full text-left rounded-lg border border-[#DED8CE] bg-white p-3.5 hover:border-[#14213D]"
                  >
                    <div className="font-semibold text-sm text-[#14213D]">{t.term}</div>
                    <div className="mt-1 text-xs text-[#4A5260]">{t.definition}</div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {specialMatches.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#14213D]">Тематические разделы</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {specialMatches.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => navigateTo('special-topics', s.id)}
                    className="text-left rounded-lg border border-[#DED8CE] bg-white p-4 hover:border-[#14213D]"
                  >
                    <div className="font-semibold text-sm text-[#14213D]">{s.title}</div>
                    <div className="mt-1 text-xs text-[#5A6270]">{s.subtitle}</div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
