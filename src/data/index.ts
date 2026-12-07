import { THEORY_TOPICS_PART_1, THEORY_TOPICS_PART_2 } from './theoryPeriod1And2';
import { THEORY_TOPICS_PART_3, THEORY_TOPICS_PART_4 } from './theoryPeriod3And4';
import { MILITARY_OPERATIONS } from './operationsData';
import { ARMY_COMMANDERS, MILITARY_COMMANDERS, WAR_HEROES } from './commandersAndHeroes';
import { HISTORICAL_DATES, HISTORICAL_EVENTS, SPECIAL_ARTICLES, YEARLY_OVERVIEW_TABLE } from './chronologyAndSpecial';
import { HISTORICAL_IMAGES, HISTORICAL_TERMS, SOURCE_REFERENCES } from './sourcesAndMedia';
import { LEITNER_CARDS, QUESTIONS } from './questionsAndLeitner';

export const ALL_THEORY_TOPICS = [
  ...THEORY_TOPICS_PART_1,
  ...THEORY_TOPICS_PART_2,
  ...THEORY_TOPICS_PART_3,
  ...THEORY_TOPICS_PART_4,
];

export const WAR_PERIODS = [
  {
    id: 'period-1' as const,
    shortTitle: 'Период I',
    title: 'Начальный период войны',
    dateRange: '22 июня 1941 — 18 ноября 1942',
    subtitle: 'Вторжение, отступление, оборона Бреста, Смоленска, Ленинграда, Москвы, перестройка тыла',
  },
  {
    id: 'period-2' as const,
    shortTitle: 'Период II',
    title: 'Коренной перелом',
    dateRange: '19 ноября 1942 — конец 1943',
    subtitle: 'Сталинград, прорыв блокады Ленинграда, Курск, битва за Днепр, Тегеран',
  },
  {
    id: 'period-3' as const,
    shortTitle: 'Период III',
    title: 'Освобождение СССР и Европы',
    dateRange: 'Январь — декабрь 1944',
    subtitle: 'Снятие блокады Ленинграда, Крым, «Багратион», Ясско-Кишинёвская операция, Второй фронт',
  },
  {
    id: 'period-4' as const,
    shortTitle: 'Период IV',
    title: 'Завершение войны',
    dateRange: 'Январь — 2 сентября 1945',
    subtitle: 'Висло-Одерская, Восточно-Прусская, Ялта, Берлин, Потсдам, Маньчжурия',
  },
];

export {
  ARMY_COMMANDERS,
  HISTORICAL_DATES,
  HISTORICAL_EVENTS,
  HISTORICAL_IMAGES,
  HISTORICAL_TERMS,
  LEITNER_CARDS,
  MILITARY_COMMANDERS,
  MILITARY_OPERATIONS,
  QUESTIONS,
  SOURCE_REFERENCES,
  SPECIAL_ARTICLES,
  WAR_HEROES,
  YEARLY_OVERVIEW_TABLE,
};
