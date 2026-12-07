import React from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckSquare,
  Compass,
  Layers,
  RotateCcw,
  Shield,
  Users,
} from 'lucide-react';
import {
  ALL_THEORY_TOPICS,
  ARMY_COMMANDERS,
  HISTORICAL_EVENTS,
  LEITNER_CARDS,
  MILITARY_COMMANDERS,
  MILITARY_OPERATIONS,
  QUESTIONS,
  WAR_HEROES,
  WAR_PERIODS,
} from '../data';
import { getMistakeQuestionIds, useAppStore } from '../store/useAppStore';
import type { AppSectionId } from '../types/history';
import { PWAInstallButton } from './PWAInstallButton';

interface MenuCardItem {
  id: AppSectionId;
  index: string;
  title: string;
  description: string;
  meta: string;
  icon: React.FC<{ className?: string }>;
}

export const HomeView: React.FC = () => {
  const {
    studiedTopicIds,
    answers,
    leitnerMap,
    navigateTo,
    startPracticeWithPreset,
  } = useAppStore();

  const now = Date.now();
  const dueLeitnerCount = LEITNER_CARDS.filter((c) => {
    const p = leitnerMap[c.id];
    return !p || p.nextReviewAt <= now;
  }).length;
  const mistakesCount = getMistakeQuestionIds(answers).length;
  const correctAnswersCount = answers.filter((a) => a.isCorrect).length;
  const accuracy =
    answers.length > 0 ? Math.round((correctAnswersCount / answers.length) * 100) : 0;

  const nextTopic =
    ALL_THEORY_TOPICS.find((t) => !studiedTopicIds.includes(t.id)) || ALL_THEORY_TOPICS[0];

  const mainMenuCards: MenuCardItem[] = [
    {
      id: 'theory',
      index: '01',
      title: 'Теоретический курс',
      description: 'Четыре периода войны, причины, хронология, участники, итоги и факты для ЕГЭ.',
      meta: `${studiedTopicIds.length} из ${ALL_THEORY_TOPICS.length} тем изучено`,
      icon: BookOpen,
    },
    {
      id: 'operations',
      index: '02',
      title: 'Битвы и военные операции',
      description: 'Справочник из 15 ключевых битв: фронты, командующие армиями, этапы и итоги.',
      meta: `${MILITARY_OPERATIONS.length} подробных досье`,
      icon: Compass,
    },
    {
      id: 'commanders',
      index: '03',
      title: 'Полководцы и командующие',
      description: 'Командующие фронтами и отдельный раздел командующих общевойсковыми, танковыми и воздушными армиями.',
      meta: `${MILITARY_COMMANDERS.length} полководцев · ${ARMY_COMMANDERS.length} командармов`,
      icon: Shield,
    },
    {
      id: 'heroes',
      index: '04',
      title: 'Герои Великой Отечественной войны',
      description: 'Биографии, подвиги, исторический контекст и награды лётчиков, снайперов, партизан и подпольщиков.',
      meta: `${WAR_HEROES.length} карточек героев`,
      icon: Award,
    },
    {
      id: 'chronology',
      index: '05',
      title: 'Историческая хронология',
      description: 'Интерактивная шкала 1941–1945 гг., фильтры по событиям, таблица по годам и тренировка последовательности.',
      meta: `${HISTORICAL_EVENTS.length} ключевых вех`,
      icon: CalendarClock,
    },
    {
      id: 'practice',
      index: '06',
      title: 'Практические задания ЕГЭ',
      description: 'Все форматы ФИПИ 2027 (включая задания № 8 и № 18), разбор ошибок и режим экзамена.',
      meta: `${QUESTIONS.length} заданий · 7 режимов`,
      icon: CheckSquare,
    },
    {
      id: 'thematic-tests',
      index: '07',
      title: 'Тематические тесты',
      description: 'Проверка знаний по каждому из 4 исторических периодов и отдельным темам кодификатора.',
      meta: 'По периодам и темам курса',
      icon: Layers,
    },
    {
      id: 'leitner',
      index: '08',
      title: 'Повторение и работа над ошибками',
      description: 'Интервальное повторение по системе Лейтнера (5 коробок) и отработка допущенных ошибок.',
      meta: `${dueLeitnerCount} карточек на сегодня · ${mistakesCount} ошибок`,
      icon: RotateCcw,
    },
    {
      id: 'stats',
      index: '09',
      title: 'Моя статистика',
      description: 'Личный кабинет прогресса: освоение периодов, точность по категориям, сильные и слабые темы.',
      meta: answers.length > 0 ? `Точность: ${accuracy}%` : 'Аналитика подготовки',
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-10 pb-10">
      {/* Hero Banner */}
      <section className="rounded-xl border border-[#DED8CE] bg-[#14213D] text-[#F7F5F0] overflow-hidden">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 text-xs tracking-wider text-[#D4AF63]">
                <span>ЕГЭ ПО ИСТОРИИ 2027</span>
                <span aria-hidden="true">·</span>
                <span>КОДИФИКАТОР ФИПИ</span>
              </div>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-white">
                ВЕЛИКАЯ ОТЕЧЕСТВЕННАЯ ВОЙНА
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#D9DFEA]">
                Полный курс подготовки к ЕГЭ по истории
              </p>
              <p className="mt-4 max-w-2xl text-sm text-[#B8C2D4] leading-relaxed">
                Систематизированное изучение всех периодов 1941–1945 годов, военных операций,
                полководцев, командующих армиями, героев, хронологии и практических заданий формата ФИПИ с офлайн-доступом.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateTo('theory', nextTopic.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#B48A3E] px-5 py-2.5 text-sm font-semibold text-[#0D1629] hover:bg-[#C9A24D] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{studiedTopicIds.length > 0 ? 'Продолжить курс' : 'Начать изучение'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => startPracticeWithPreset({ mode: 'mixed' })}
                className="inline-flex items-center gap-2 rounded-lg border border-[#324366] bg-[#1C2C4F] px-4 py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-[#243760] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Тренажёр ЕГЭ</span>
              </button>
              <PWAInstallButton variant="hero" />
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-[#0D1629]">
            <img
              src="/src/assets/images/banner_berlin_victory_1796646686845.jpg"
              alt="Иллюстрация: Знамя Победы над Рейхстагом, май 1945 года"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1629] via-[#0D1629]/30 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
              <div className="text-xs text-[#E8E2D5]">
                Иллюстрация · Май 1945 г.
              </div>
              <img
                src="/icons/icon-192.png"
                alt="Эмблема курса"
                className="h-10 w-10 rounded-lg border border-[#B48A3E]/50 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Progress Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Пройдено тем курса</div>
          <div className="mt-1 text-2xl font-semibold text-[#14213D] tabular-nums">
            {studiedTopicIds.length} / {ALL_THEORY_TOPICS.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Карточек на сегодня</div>
          <div className="mt-1 text-2xl font-semibold text-[#14213D] tabular-nums">
            {dueLeitnerCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Выполнено заданий</div>
          <div className="mt-1 text-2xl font-semibold text-[#14213D] tabular-nums">
            {answers.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#DED8CE] bg-white p-4">
          <div className="text-xs text-[#5A6270]">Точность ответов</div>
          <div className="mt-1 text-2xl font-semibold text-[#14213D] tabular-nums">
            {answers.length > 0 ? `${accuracy}%` : '—'}
          </div>
        </div>
      </section>

      {/* Main 9 Sections */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
            Разделы образовательной системы
          </h2>
          <span className="text-xs text-[#5A6270]">
            Полная программа · Все разделы работают автономно
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mainMenuCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => navigateTo(card.id)}
                className="group text-left rounded-xl border border-[#DED8CE] bg-white p-5 hover:border-[#14213D] transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#B48A3E] tabular-nums">
                      {card.index}
                    </span>
                    <Icon className="w-4 h-4 text-[#5A6270] group-hover:text-[#14213D] transition-colors" />
                  </div>
                  <h3 className="mt-2.5 text-lg font-semibold text-[#14213D] group-hover:text-[#8C1D24] transition-colors">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5260] leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EFECE5] flex items-center justify-between text-xs text-[#5A6270]">
                  <span className="tabular-nums">{card.meta}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#14213D] opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Four War Periods Quick Access */}
      <section className="rounded-xl border border-[#DED8CE] bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
            Четыре периода Великой Отечественной войны
          </h2>
          <button
            type="button"
            onClick={() => navigateTo('special-topics')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C1D24] hover:underline"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Партизаны, тыл, культура и словарь понятий</span>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WAR_PERIODS.map((p) => {
            const periodTopics = ALL_THEORY_TOPICS.filter((t) => t.periodId === p.id);
            const done = periodTopics.filter((t) => studiedTopicIds.includes(t.id)).length;
            const pct = periodTopics.length > 0 ? Math.round((done / periodTopics.length) * 100) : 0;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => navigateTo('theory', periodTopics[0]?.id ?? null)}
                className="text-left rounded-lg border border-[#DED8CE] bg-[#F7F5F0] p-4 hover:border-[#14213D] transition-colors flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-medium text-[#8C1D24]">{p.shortTitle}</div>
                  <div className="mt-1 font-semibold text-[#14213D]">{p.title}</div>
                  <div className="mt-1 font-mono text-xs text-[#5A6270] tabular-nums">
                    {p.dateRange}
                  </div>
                  <p className="mt-2 text-xs text-[#4A5260] leading-relaxed">{p.subtitle}</p>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-[#5A6270] mb-1 tabular-nums">
                    <span>Освоено</span>
                    <span>
                      {done}/{periodTopics.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#DED8CE] overflow-hidden">
                    <div
                      className="h-full bg-[#14213D] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
