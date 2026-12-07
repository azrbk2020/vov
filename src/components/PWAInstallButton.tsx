import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'sidebar' | 'hero' }> = ({
  variant = 'sidebar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'hero'
            ? 'inline-flex items-center gap-2 rounded-lg border border-[#DED8CE] bg-white px-4 py-2.5 text-sm font-medium text-[#14213D] hover:bg-[#EFECE5] transition-colors whitespace-nowrap shrink-0'
            : 'w-full flex items-center justify-center gap-2 rounded-lg bg-[#14213D] px-3 py-2 text-xs font-medium text-[#F7F5F0] hover:bg-[#1E3158] transition-colors whitespace-nowrap'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Установить приложение</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          variant === 'hero'
            ? 'inline-flex items-center gap-2 rounded-lg border border-[#DED8CE] bg-white px-4 py-2.5 text-sm font-medium text-[#14213D] hover:bg-[#EFECE5] transition-colors whitespace-nowrap shrink-0'
            : 'w-full flex items-center justify-center gap-2 rounded-lg border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs font-medium text-[#14213D] hover:bg-[#EFECE5] transition-colors whitespace-nowrap'
        }
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isIOS ? 'Установить на iOS' : 'Установить PWA'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1629]/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#DED8CE] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/icon-192.png"
                  alt="Иконка приложения"
                  className="h-12 w-12 rounded-lg object-cover border border-[#DED8CE]"
                />
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#14213D]">
                    Установка приложения
                  </h3>
                  <p className="text-xs text-[#5A6270]">Офлайн-доступ ко всему курсу</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1.5 text-[#5A6270] hover:bg-[#EFECE5] hover:text-[#14213D]"
                aria-label="Закрыть"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[#2B303A] leading-relaxed">
              {isIOS ? (
                <>
                  <p>1. Нажмите кнопку <strong>«Поделиться»</strong> в нижней или верхней панели Safari.</p>
                  <p>2. Прокрутите список и выберите <strong>«На экран „Домой“»</strong>.</p>
                  <p>3. Подтвердите добавление — приложение будет работать без интернета.</p>
                </>
              ) : (
                <>
                  <p>1. Откройте меню браузера (Chrome, Edge, Яндекс Браузер) в правом верхнем углу.</p>
                  <p>2. Выберите пункт <strong>«Установить приложение»</strong> или нажмите значок установки в адресной строке.</p>
                  <p>3. Все материалы курса, тесты и система повторения Лейтнера доступны в автономном режиме.</p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#14213D] py-2.5 text-sm font-medium text-white hover:bg-[#1E3158] transition-colors"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
};
