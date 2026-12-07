import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Search } from 'lucide-react';
import {
  ALL_THEORY_TOPICS,
  ARMY_COMMANDERS,
  MILITARY_COMMANDERS,
  MILITARY_OPERATIONS,
  SOURCE_REFERENCES,
} from '../data';
import { useAppStore } from '../store/useAppStore';

type TabMode = 'front_commanders' | 'army_commanders';
type ArmyBranchFilter = 'all' | 'общевойсковая' | 'танковая' | 'воздушная';

export const CommandersView: React.FC = () => {
  const { selectedItemId, studiedCommanderIds, markCommanderStudied, navigateTo } = useAppStore();

  const [tab, setTab] = useState<TabMode>('front_commanders');
  const [branchFilter, setBranchFilter] = useState<ArmyBranchFilter>('all');
  const [query, setQuery] = useState('');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedItemId) return;
    if (ARMY_COMMANDERS.some((a) => a.id === selectedItemId)) {
      setTab('army_commanders');
    } else if (MILITARY_COMMANDERS.some((m) => m.id === selectedItemId)) {
      setTab('front_commanders');
    }
  }, [selectedItemId]);

  const q = query.trim().toLowerCase();

  const filteredFront = MILITARY_COMMANDERS.filter(
    (c) =>
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.rankDuringMainEvents.toLowerCase().includes(q) ||
      c.frontsAndArmies.some((fa) => fa.unit.toLowerCase().includes(q)) ||
      c.majorOperations.some((op) => op.toLowerCase().includes(q))
  );

  const filteredArmy = ARMY_COMMANDERS.filter((a) => {
    const matchBranch = branchFilter === 'all' || a.branch === branchFilter;
    const matchQuery =
      !q ||
      a.fullName.toLowerCase().includes(q) ||
      a.rankDuringMainEvents.toLowerCase().includes(q) ||
      a.armiesCommanded.some((ac) => ac.army.toLowerCase().includes(q)) ||
      a.majorOperations.some((op) => op.toLowerCase().includes(q));
    return matchBranch && matchQuery;
  });

  const activeFront =
    MILITARY_COMMANDERS.find((c) => c.id === selectedItemId) ||
    filteredFront[0] ||
    MILITARY_COMMANDERS[0];
  const activeArmy =
    ARMY_COMMANDERS.find((a) => a.id === selectedItemId) || filteredArmy[0] || ARMY_COMMANDERS[0];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DED8CE] pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
            Полководцы и командующие
          </h1>
          <p className="mt-1 text-sm text-[#5A6270]">
            Раздельная база командующих фронтами и командующих общевойсковыми, танковыми и воздушными армиями
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#5A6270] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по фамилии, званию, армии, операции..."
            className="w-full rounded-lg border border-[#DED8CE] bg-white pl-9 pr-3 py-2 text-sm text-[#1C2026] placeholder:text-[#8A92A0] focus:border-[#14213D] focus:outline-none"
          />
        </div>
      </div>

      {/* Main Section Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-[#EFECE5] p-1">
          <button
            type="button"
            onClick={() => setTab('front_commanders')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'front_commanders' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            Полководцы и руководители ({filteredFront.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('army_commanders')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'army_commanders' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            Командующие армиями ({filteredArmy.length})
          </button>
        </div>

        {tab === 'army_commanders' && (
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1">
            {(['all', 'общевойсковая', 'танковая', 'воздушная'] as ArmyBranchFilter[]).map((br) => (
              <button
                key={br}
                type="button"
                onClick={() => setBranchFilter(br)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  branchFilter === br ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
                }`}
              >
                {br === 'all'
                  ? 'Все рода войск'
                  : br === 'общевойсковая'
                  ? 'Общевойсковые'
                  : br === 'танковая'
                  ? 'Танковые'
                  : 'Воздушные'}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'front_commanders' ? (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 rounded-xl border border-[#DED8CE] bg-white overflow-hidden">
            <div className="max-h-[380px] lg:max-h-[75vh] overflow-y-auto divide-y divide-[#EFECE5]">
              {filteredFront.length === 0 ? (
                <div className="p-6 text-sm text-[#5A6270] text-center">Не найдено</div>
              ) : (
                filteredFront.map((cmd) => {
                  const active = cmd.id === activeFront.id;
                  const done = studiedCommanderIds.includes(cmd.id);
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => navigateTo('commanders', cmd.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors ${
                        active ? 'bg-[#14213D] text-white' : 'hover:bg-[#F7F5F0] text-[#1C2026]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{cmd.fullName}</span>
                        {done && (
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#D4AF63]' : 'text-[#2B6E47]'
                            }`}
                          />
                        )}
                      </div>
                      <div
                        className={`mt-0.5 text-xs ${active ? 'text-[#D4AF63]' : 'text-[#5A6270]'}`}
                      >
                        {cmd.isPoliticalLeader
                          ? 'Политический руководитель обороны'
                          : cmd.rankDuringMainEvents}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <article className="lg:col-span-8 rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-6">
            <header className="border-b border-[#EFECE5] pb-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6270]">
                <span className="font-mono tabular-nums">{activeFront.years}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeFront.isPoliticalLeader
                    ? 'Государственно-партийное руководство обороной'
                    : 'Высший командный состав РККА'}
                </span>
              </div>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
                {activeFront.fullName}
              </h2>
              <p className="mt-2 text-sm text-[#4A5260]">
                <strong className="text-[#14213D]">Воинское звание:</strong>{' '}
                {activeFront.rankDuringMainEvents}
              </p>

              <button
                type="button"
                onClick={() => markCommanderStudied(activeFront.id)}
                className={`mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  studiedCommanderIds.includes(activeFront.id)
                    ? 'bg-[#E9F3EC] text-[#1E5631] border border-[#B8D8C2]'
                    : 'bg-[#14213D] text-white hover:bg-[#1E3158]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {studiedCommanderIds.includes(activeFront.id)
                    ? 'Персоналия изучена'
                    : 'Отметить как изученную'}
                </span>
              </button>
            </header>

            <section className="space-y-2">
              <h3 className="text-base font-semibold text-[#14213D]">Основные должности в годы войны</h3>
              <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
                {activeFront.positions.map((pos, idx) => (
                  <li key={idx}>{pos}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-3">
              <h3 className="text-base font-semibold text-[#14213D]">
                Фронты, армии и точные периоды командования
              </h3>
              <div className="overflow-x-auto rounded-lg border border-[#DED8CE]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F5F0] text-xs text-[#5A6270] border-b border-[#DED8CE]">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Объединение / Орган</th>
                      <th className="py-2.5 px-4 font-medium">Должность и роль</th>
                      <th className="py-2.5 px-4 font-medium">Период</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE5]">
                    {activeFront.frontsAndArmies.map((fa, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-4 font-medium text-[#14213D]">{fa.unit}</td>
                        <td className="py-2.5 px-4 text-[#2B303A]">{fa.role}</td>
                        <td className="py-2.5 px-4 font-mono text-xs text-[#8C1D24] tabular-nums whitespace-nowrap">
                          {fa.period}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-semibold text-[#14213D]">Важнейшие операции</h3>
              <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
                {activeFront.majorOperations.map((op, idx) => (
                  <li key={idx}>{op}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#14213D]">Историческая роль</h3>
              <p className="text-[15px] text-[#2B303A] leading-relaxed">
                {activeFront.historicalRole}
              </p>
            </section>

            <section className="rounded-lg border border-[#DED8CE] bg-[#FBF8F1] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#14213D]">Контрольные вопросы</h3>
              {activeFront.controlQuestions.map((cq, idx) => {
                const key = `${activeFront.id}-${idx}`;
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="text-sm font-medium text-[#1C2026]">{cq.question}</div>
                    {revealed[key] ? (
                      <div className="text-sm text-[#1E5631] bg-[#E9F3EC] rounded-md px-3 py-2">
                        {cq.answer}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealed((p) => ({ ...p, [key]: true }))}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14213D] hover:text-[#8C1D24]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Показать ответ</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </section>

            {(activeFront.relatedOperationIds.length > 0 ||
              activeFront.relatedTopicIds.length > 0) && (
              <div className="pt-3 border-t border-[#EFECE5] flex flex-wrap gap-2">
                {activeFront.relatedOperationIds.map((oid) => {
                  const o = MILITARY_OPERATIONS.find((x) => x.id === oid);
                  return o ? (
                    <button
                      key={oid}
                      type="button"
                      onClick={() => navigateTo('operations', o.id)}
                      className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D]"
                    >
                      Операция: {o.title}
                    </button>
                  ) : null;
                })}
                {activeFront.relatedTopicIds.map((tid) => {
                  const t = ALL_THEORY_TOPICS.find((x) => x.id === tid);
                  return t ? (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => navigateTo('theory', t.id)}
                      className="rounded-md border border-[#DED8CE] bg-white px-3 py-1.5 text-xs font-medium text-[#8C1D24] hover:border-[#8C1D24]"
                    >
                      Тема: {t.title}
                    </button>
                  ) : null;
                })}
              </div>
            )}

            <footer className="pt-2 text-xs text-[#5A6270]">
              Источники:{' '}
              {activeFront.sourceRefs
                .map((r) => SOURCE_REFERENCES[r]?.title)
                .filter(Boolean)
                .join(' · ')}
            </footer>
          </article>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 rounded-xl border border-[#DED8CE] bg-white overflow-hidden">
            <div className="max-h-[380px] lg:max-h-[75vh] overflow-y-auto divide-y divide-[#EFECE5]">
              {filteredArmy.length === 0 ? (
                <div className="p-6 text-sm text-[#5A6270] text-center">Не найдено</div>
              ) : (
                filteredArmy.map((ac) => {
                  const active = ac.id === activeArmy.id;
                  const done = studiedCommanderIds.includes(ac.id);
                  return (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => navigateTo('commanders', ac.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors ${
                        active ? 'bg-[#14213D] text-white' : 'hover:bg-[#F7F5F0] text-[#1C2026]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{ac.fullName}</span>
                        {done && (
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#D4AF63]' : 'text-[#2B6E47]'
                            }`}
                          />
                        )}
                      </div>
                      <div
                        className={`mt-0.5 text-xs ${active ? 'text-[#D4AF63]' : 'text-[#8C1D24]'}`}
                      >
                        Армия: {ac.armiesCommanded[0]?.army}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <article className="lg:col-span-8 rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-6">
            <header className="border-b border-[#EFECE5] pb-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6270]">
                <span className="font-mono tabular-nums">{activeArmy.years}</span>
                <span aria-hidden="true">·</span>
                <span>Командующий армией ({activeArmy.branch})</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
                {activeArmy.fullName}
              </h2>
              <p className="mt-2 text-sm text-[#4A5260]">
                <strong className="text-[#14213D]">Звание в годы войны:</strong>{' '}
                {activeArmy.rankDuringMainEvents}
              </p>

              <button
                type="button"
                onClick={() => markCommanderStudied(activeArmy.id)}
                className={`mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  studiedCommanderIds.includes(activeArmy.id)
                    ? 'bg-[#E9F3EC] text-[#1E5631] border border-[#B8D8C2]'
                    : 'bg-[#14213D] text-white hover:bg-[#1E3158]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {studiedCommanderIds.includes(activeArmy.id)
                    ? 'Командарм изучен'
                    : 'Отметить как изученного'}
                </span>
              </button>
            </header>

            <section className="space-y-3">
              <h3 className="text-base font-semibold text-[#14213D]">
                Армии и подтверждённые периоды командования
              </h3>
              <div className="overflow-x-auto rounded-lg border border-[#DED8CE]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F5F0] text-xs text-[#5A6270] border-b border-[#DED8CE]">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Армия</th>
                      <th className="py-2.5 px-4 font-medium">Период командования</th>
                      <th className="py-2.5 px-4 font-medium">В составе фронтов</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE5]">
                    {activeArmy.armiesCommanded.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-4 font-semibold text-[#14213D]">{item.army}</td>
                        <td className="py-2.5 px-4 font-mono text-xs text-[#8C1D24] tabular-nums whitespace-nowrap">
                          {item.period}
                        </td>
                        <td className="py-2.5 px-4 text-[#2B303A]">{item.frontContext}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-semibold text-[#14213D]">Важнейшие операции</h3>
              <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
                {activeArmy.majorOperations.map((op, idx) => (
                  <li key={idx}>{op}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#14213D]">Историческая роль</h3>
              <p className="text-[15px] text-[#2B303A] leading-relaxed">
                {activeArmy.historicalRole}
              </p>
            </section>

            <section className="rounded-lg border border-[#DED8CE] bg-[#FBF8F1] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#14213D]">Контрольные вопросы</h3>
              {activeArmy.controlQuestions.map((cq, idx) => {
                const key = `${activeArmy.id}-${idx}`;
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="text-sm font-medium text-[#1C2026]">{cq.question}</div>
                    {revealed[key] ? (
                      <div className="text-sm text-[#1E5631] bg-[#E9F3EC] rounded-md px-3 py-2">
                        {cq.answer}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealed((p) => ({ ...p, [key]: true }))}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14213D] hover:text-[#8C1D24]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Показать ответ</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </section>

            <div className="pt-3 border-t border-[#EFECE5] flex flex-wrap gap-2">
              {activeArmy.relatedOperationIds.map((oid) => {
                const o = MILITARY_OPERATIONS.find((x) => x.id === oid);
                return o ? (
                  <button
                    key={oid}
                    type="button"
                    onClick={() => navigateTo('operations', o.id)}
                    className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D]"
                  >
                    Операция: {o.title}
                  </button>
                ) : null;
              })}
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
