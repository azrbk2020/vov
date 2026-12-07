import React, { useState } from 'react';
import { HISTORICAL_TERMS, SPECIAL_ARTICLES } from '../data';
import { useAppStore } from '../store/useAppStore';
import type { SpecialTopicCategory } from '../types/history';

type SpecialTab = SpecialTopicCategory | 'glossary';

export const SpecialTopicsView: React.FC = () => {
  const { navigateTo } = useAppStore();
  const [activeTab, setActiveTab] = useState<SpecialTab>('partisans');

  const article = SPECIAL_ARTICLES.find((a) => a.category === activeTab);

  return (
    <div className="space-y-6 pb-10">
      <div className="border-b border-[#DED8CE] pb-4">
        <h1 className="font-serif text-3xl font-semibold text-[#14213D]">
          Тематические разделы и словарь понятий
        </h1>
        <p className="mt-1 text-sm text-[#5A6270]">
          Партизанское движение, экономика тыла, оккупационный режим, культура, дипломатия и термины ЕГЭ
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1 w-fit">
        {SPECIAL_ARTICLES.map((art) => (
          <button
            key={art.category}
            type="button"
            onClick={() => setActiveTab(art.category)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === art.category ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
            }`}
          >
            {art.categoryTitle}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setActiveTab('glossary')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'glossary' ? 'bg-white text-[#14213D] shadow-sm' : 'text-[#4A5260]'
          }`}
        >
          Словарь понятий ({HISTORICAL_TERMS.length})
        </button>
      </div>

      {activeTab === 'glossary' ? (
        <div className="grid md:grid-cols-2 gap-4">
          {HISTORICAL_TERMS.map((term) => (
            <div key={term.id} className="rounded-xl border border-[#DED8CE] bg-white p-5 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-[#14213D]">{term.term}</h2>
                <span className="text-xs text-[#5A6270]">{term.periodOrContext}</span>
              </div>
              <p className="text-sm text-[#2B303A] leading-relaxed">{term.definition}</p>
              <div className="pt-2 border-t border-[#EFECE5] text-xs text-[#8C1D24]">
                <strong>Для ЕГЭ:</strong> {term.egeTip}
              </div>
            </div>
          ))}
        </div>
      ) : (
        article && (
          <article className="rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 space-y-6">
            <header className="border-b border-[#EFECE5] pb-5">
              <div className="text-xs font-medium text-[#8C1D24]">{article.categoryTitle}</div>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
                {article.title}
              </h2>
              <p className="mt-2 text-sm text-[#5A6270]">{article.subtitle}</p>
            </header>

            <section className="rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-5 space-y-2">
              <h3 className="text-xs font-semibold text-[#14213D]">Ключевые факты</h3>
              <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
                {article.keyFacts.map((f, idx) => (
                  <li key={idx}>{f}</li>
                ))}
              </ul>
            </section>

            <section className="max-w-3xl space-y-4">
              {article.bodyParagraphs.map((para, idx) => (
                <p key={idx} className="text-[15px] text-[#2B303A] leading-relaxed">
                  {para}
                </p>
              ))}
            </section>

            <section className="space-y-3 pt-2 border-t border-[#EFECE5]">
              <h3 className="text-base font-semibold text-[#14213D]">Ключевые персоналии раздела</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {article.keyFigures.map((fig, idx) => (
                  <div key={idx} className="rounded-lg border border-[#DED8CE] p-3.5">
                    <div className="text-sm font-semibold text-[#14213D]">{fig.name}</div>
                    <div className="mt-1 text-xs text-[#4A5260] leading-relaxed">{fig.role}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-[#D4AF63]/60 bg-[#FBF8F1] p-5 space-y-2">
              <h3 className="text-sm font-semibold text-[#14213D]">
                На что обратить внимание на ЕГЭ
              </h3>
              <ul className="space-y-1.5 text-sm text-[#2B303A] list-disc pl-5">
                {article.egeFocus.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </section>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigateTo('practice')}
                className="rounded-lg bg-[#14213D] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E3158] transition-colors"
              >
                Перейти к практическим заданиям ЕГЭ
              </button>
            </div>
          </article>
        )
      )}
    </div>
  );
};
