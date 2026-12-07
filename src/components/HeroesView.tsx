import React, { useState } from 'react';
import { Award, CheckCircle2, Eye, Search } from 'lucide-react';
import { ALL_THEORY_TOPICS, SOURCE_REFERENCES, WAR_HEROES } from '../data';
import { useAppStore } from '../store/useAppStore';

export const HeroesView: React.FC = () => {
  const { selectedItemId, studiedHeroIds, markHeroStudied, navigateTo } = useAppStore();
  const [query, setQuery] = useState('');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();
  const filtered = WAR_HEROES.filter(
    (h) =>
      !q ||
      h.fullName.toLowerCase().includes(q) ||
      h.branchOrActivity.toLowerCase().includes(q) ||
      h.feat.toLowerCase().includes(q)
  );

  const activeHero =
    WAR_HEROES.find((h) => h.id === selectedItemId) || filtered[0] || WAR_HEROES[0];

  const isStudied = studiedHeroIds.includes(activeHero.id);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DED8CE] pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
            Герои Великой Отечественной войны
          </h1>
          <p className="mt-1 text-sm text-[#5A6270]">
            Подвиги, биографии, исторический контекст и награды · {studiedHeroIds.length} из{' '}
            {WAR_HEROES.length} изучено
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#5A6270] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск героя, подвига, рода войск..."
            className="w-full rounded-lg border border-[#DED8CE] bg-white pl-9 pr-3 py-2 text-sm text-[#1C2026] placeholder:text-[#8A92A0] focus:border-[#14213D] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-xl border border-[#DED8CE] bg-white overflow-hidden">
          <div className="max-h-[380px] lg:max-h-[75vh] overflow-y-auto divide-y divide-[#EFECE5]">
            {filtered.length === 0 ? (
              <div className="p-6 text-sm text-[#5A6270] text-center">Не найдено</div>
            ) : (
              filtered.map((hero) => {
                const active = hero.id === activeHero.id;
                const done = studiedHeroIds.includes(hero.id);
                return (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => navigateTo('heroes', hero.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors ${
                      active ? 'bg-[#14213D] text-white' : 'hover:bg-[#F7F5F0] text-[#1C2026]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold leading-snug">{hero.fullName}</span>
                      {done && (
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            active ? 'text-[#D4AF63]' : 'text-[#2B6E47]'
                          }`}
                        />
                      )}
                    </div>
                    <div className={`mt-1 text-xs ${active ? 'text-[#D4AF63]' : 'text-[#5A6270]'}`}>
                      {hero.years} · {hero.branchOrActivity}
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
              <span className="font-mono tabular-nums">{activeHero.years}</span>
              <span aria-hidden="true">·</span>
              <span>{activeHero.branchOrActivity}</span>
              {activeHero.rank && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeHero.rank}</span>
                </>
              )}
            </div>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
              {activeHero.fullName}
            </h2>

            <button
              type="button"
              onClick={() => markHeroStudied(activeHero.id)}
              className={`mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isStudied
                  ? 'bg-[#E9F3EC] text-[#1E5631] border border-[#B8D8C2]'
                  : 'bg-[#14213D] text-white hover:bg-[#1E3158]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isStudied ? 'Карточка изучена' : 'Отметить как изученную'}</span>
            </button>
          </header>

          <section className="max-w-3xl space-y-2">
            <h3 className="text-base font-semibold text-[#14213D]">Основные события биографии</h3>
            <p className="text-[15px] text-[#2B303A] leading-relaxed">{activeHero.biography}</p>
          </section>

          <section className="max-w-3xl space-y-2">
            <h3 className="text-base font-semibold text-[#8C1D24]">Подвиг и вклад в Победу</h3>
            <p className="text-[15px] text-[#2B303A] leading-relaxed">{activeHero.feat}</p>
          </section>

          <section className="max-w-3xl space-y-2">
            <h3 className="text-base font-semibold text-[#14213D]">Исторический контекст</h3>
            <p className="text-[15px] text-[#2B303A] leading-relaxed">
              {activeHero.historicalContext}
            </p>
          </section>

          {activeHero.debatableNotes && (
            <section className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 space-y-1">
              <div className="text-xs font-semibold text-[#8C1D24]">Историографическое уточнение</div>
              <p className="text-sm text-[#2B303A] leading-relaxed">{activeHero.debatableNotes}</p>
            </section>
          )}

          <section className="space-y-2">
            <h3 className="text-base font-semibold text-[#14213D] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#B48A3E]" />
              <span>Награды и звания</span>
            </h3>
            <ul className="space-y-1 text-sm text-[#2B303A] list-disc pl-5">
              {activeHero.awards.map((aw, idx) => (
                <li key={idx}>{aw}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#DED8CE] bg-[#FBF8F1] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#14213D]">Контрольные вопросы</h3>
            {activeHero.controlQuestions.map((cq, idx) => {
              const key = `${activeHero.id}-${idx}`;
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

          {activeHero.relatedTopicIds.length > 0 && (
            <div className="pt-3 border-t border-[#EFECE5] flex flex-wrap gap-2">
              {activeHero.relatedTopicIds.map((tid) => {
                const t = ALL_THEORY_TOPICS.find((x) => x.id === tid);
                return t ? (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => navigateTo('theory', t.id)}
                    className="rounded-md border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#14213D] hover:border-[#14213D]"
                  >
                    Тема курса: {t.title}
                  </button>
                ) : null;
              })}
            </div>
          )}

          <footer className="pt-2 text-xs text-[#5A6270]">
            Источники:{' '}
            {activeHero.sourceRefs
              .map((r) => SOURCE_REFERENCES[r]?.title)
              .filter(Boolean)
              .join(' · ')}
          </footer>
        </article>
      </div>
    </div>
  );
};
