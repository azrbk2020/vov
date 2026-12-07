/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  ClipboardCheck,
  Home,
  Landmark,
  Layers,
  Menu,
  Search,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { LEITNER_CARDS } from './data';
import { useAppStore } from './store/useAppStore';
import type { AppSectionId } from './types/history';
import { ChronologyView } from './components/ChronologyView';
import { CommandersView } from './components/CommandersView';
import { GlobalSearchView } from './components/GlobalSearchView';
import { HeroesView } from './components/HeroesView';
import { HomeView } from './components/HomeView';
import { LeitnerView } from './components/LeitnerView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OperationsView } from './components/OperationsView';
import { PracticeView } from './components/PracticeView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SpecialTopicsView } from './components/SpecialTopicsView';
import { StatsView } from './components/StatsView';
import { TheoryView } from './components/TheoryView';

interface NavItem {
  id: AppSectionId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_MENU_ITEMS: NavItem[] = [
  { id: 'home', label: 'Главная', shortLabel: 'Главная', icon: Home },
  { id: 'theory', label: 'Теоретический курс', shortLabel: 'Курс', icon: BookOpen },
  { id: 'operations', label: 'Битвы и военные операции', shortLabel: 'Операции', icon: Shield },
  { id: 'commanders', label: 'Полководцы и командующие', shortLabel: 'Команд.', icon: Users },
  { id: 'heroes', label: 'Герои ВОВ', shortLabel: 'Герои', icon: Award },
  { id: 'chronology', label: 'Историческая хронология', shortLabel: 'Хронол.', icon: Calendar },
  { id: 'practice', label: 'Практические задания ЕГЭ', shortLabel: 'ЕГЭ', icon: ClipboardCheck },
  { id: 'thematic-tests', label: 'Тематические тесты', shortLabel: 'Тесты', icon: Layers },
  { id: 'leitner', label: 'Повторение и работа над ошибками', shortLabel: 'Повтор', icon: Brain },
  { id: 'stats', label: 'Моя статистика', shortLabel: 'Статистика', icon: BarChart3 },
];

const EXTRA_MENU_ITEMS: NavItem[] = [
  {
    id: 'special-topics',
    label: 'Партизаны, тыл, культура и словарь',
    shortLabel: 'Разделы',
    icon: Landmark,
  },
  { id: 'search', label: 'Поиск по базе знаний', shortLabel: 'Поиск', icon: Search },
];

export default function App() {
  const {
    isHydrated,
    activeSection,
    selectedItemId,
    globalSearchQuery,
    setGlobalSearchQuery,
    hydrate,
    navigateTo,
    leitnerMap,
  } = useAppStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    hydrate(LEITNER_CARDS.map((c) => c.id));
  }, [hydrate]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSection, selectedItemId]);

  const nowTs = Date.now();
  const dueCardsCount = LEITNER_CARDS.filter((c) => {
    const prog = leitnerMap[c.id];
    return !prog || prog.nextReviewAt <= nowTs;
  }).length;

  const handleNavClick = (section: AppSectionId) => {
    navigateTo(section, null);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo('search', null);
    setMobileMenuOpen(false);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomeView />;
      case 'theory':
        return <TheoryView />;
      case 'operations':
        return <OperationsView />;
      case 'commanders':
        return <CommandersView />;
      case 'heroes':
        return <HeroesView />;
      case 'chronology':
        return <ChronologyView />;
      case 'practice':
        return <PracticeView initialView="practice" />;
      case 'thematic-tests':
        return <PracticeView initialView="thematic-tests" />;
      case 'leitner':
        return <LeitnerView />;
      case 'stats':
        return <StatsView />;
      case 'special-topics':
        return <SpecialTopicsView />;
      case 'search':
        return <GlobalSearchView />;
      default:
        return <HomeView />;
    }
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <img
            src="/icons/icon-192.png"
            alt="Великая Отечественная война"
            className="w-14 h-14 mx-auto rounded-xl border border-[#DED8CE]"
          />
          <div className="font-serif text-xl font-semibold text-[#14213D]">
            Загрузка учебного курса…
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1C2026] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-72 md:shrink-0 md:flex-col md:sticky md:top-0 md:h-screen border-r border-[#DED8CE] bg-white">
        <div className="p-4 border-b border-[#EFECE5]">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-left w-full group"
          >
            <img
              src="/icons/icon-192.png"
              alt="Эмблема курса"
              className="w-10 h-10 rounded-lg border border-[#DED8CE] shrink-0"
            />
            <div className="min-w-0">
              <div className="font-serif text-base font-bold leading-tight text-[#14213D] group-hover:text-[#8C1D24] transition-colors">
                Великая Отечественная война
              </div>
              <div className="text-[11px] font-medium text-[#5A6270] truncate">
                Курс и тренажёр ЕГЭ 2027
              </div>
            </div>
          </button>

          <form onSubmit={handleSearchSubmit} className="mt-3 relative">
            <Search className="w-3.5 h-3.5 text-[#5A6270] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={(e) => {
                setGlobalSearchQuery(e.target.value);
                if (activeSection !== 'search' && e.target.value.trim().length > 0) {
                  navigateTo('search', null);
                }
              }}
              placeholder="Поиск по курсу и датам..."
              className="w-full rounded-lg border border-[#DED8CE] bg-[#F7F5F0] pl-8 pr-3 py-1.5 text-xs text-[#1C2026] placeholder:text-[#7A8290] focus:border-[#14213D] focus:bg-white focus:outline-none"
            />
          </form>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Главное меню">
          {MAIN_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#14213D] text-white'
                    : 'text-[#2B303A] hover:bg-[#EFECE5] hover:text-[#14213D]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'leitner' && dueCardsCount > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums shrink-0 ${
                      active ? 'text-[#D4AF63]' : 'text-[#8C1D24]'
                    }`}
                  >
                    {dueCardsCount}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-[#EFECE5] space-y-1">
            {EXTRA_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#14213D] text-white'
                      : 'text-[#2B303A] hover:bg-[#EFECE5] hover:text-[#14213D]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-[#EFECE5]">
          <PWAInstallButton variant="sidebar" />
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#DED8CE] bg-white px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <img
            src="/icons/icon-192.png"
            alt="Эмблема"
            className="w-8 h-8 rounded-md border border-[#DED8CE] shrink-0"
          />
          <div className="min-w-0">
            <div className="font-serif text-sm font-bold text-[#14213D] truncate">
              ВОВ — Курс ЕГЭ 2027
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('search')}
            aria-label="Поиск"
            className="rounded-lg p-2 text-[#14213D] hover:bg-[#EFECE5]"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Открыть меню"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-[#F7F5F0] px-2.5 py-1.5 text-xs font-medium text-[#14213D]"
          >
            <Menu className="w-4 h-4" />
            <span>Меню</span>
          </button>
        </div>
      </header>

      {/* Mobile Full Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#0D1629]/55"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#DED8CE] shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-[#EFECE5]">
              <div className="font-serif text-lg font-bold text-[#14213D]">Разделы курса</div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Закрыть меню"
                className="rounded-lg p-1.5 text-[#5A6270] hover:bg-[#EFECE5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {[...MAIN_MENU_ITEMS, ...EXTRA_MENU_ITEMS].map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#14213D] text-white'
                        : 'text-[#2B303A] hover:bg-[#EFECE5]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'leitner' && dueCardsCount > 0 && (
                      <span className="font-mono text-xs text-[#8C1D24] tabular-nums">
                        {dueCardsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="p-3 border-t border-[#EFECE5]">
              <PWAInstallButton variant="sidebar" />
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-10 lg:py-8 pb-24 md:pb-10">
        <div className="max-w-6xl mx-auto">{renderSection()}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Нижняя навигация"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#DED8CE] bg-white grid grid-cols-5"
      >
        {[
          MAIN_MENU_ITEMS[0],
          MAIN_MENU_ITEMS[1],
          MAIN_MENU_ITEMS[6],
          MAIN_MENU_ITEMS[8],
        ].map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 text-[11px] font-medium ${
                active ? 'text-[#8C1D24]' : 'text-[#5A6270]'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center py-2 px-1 text-[11px] font-medium text-[#5A6270]"
        >
          <Menu className="w-4 h-4 mb-0.5" />
          <span>Все</span>
        </button>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
