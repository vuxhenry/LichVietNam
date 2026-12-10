import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  ChevronRight,
  Compass,
  Search,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { getTodaySolar } from '../core/lunar/calendar';
import { spotlightSearch, type SpotlightResult } from '../core/search/spotlight';
import { useApp } from '../context/AppContext';

export const SpotlightModal: React.FC = () => {
  const {
    spotlightOpen,
    closeSpotlight,
    events,
    jumpToDate,
    setActiveTab,
    openPrayerModal,
    triggerHaptic,
  } = useApp();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const today = useMemo(() => getTodaySolar(), []);

  useEffect(() => {
    if (spotlightOpen) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [spotlightOpen]);

  const results = useMemo(
    () => spotlightSearch(query, events, today),
    [query, events, today]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!spotlightOpen) return null;

  const handleSelect = (item: SpotlightResult) => {
    triggerHaptic();
    closeSpotlight();
    if (item.solar) {
      jumpToDate(item.solar, 'today');
      return;
    }
    if (item.actionId === 'prayers') {
      openPrayerModal({ templateId: 'ngay_gio' });
    } else if (item.actionId === 'finder' || item.actionId === 'converter') {
      setActiveTab('tools');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeSpotlight();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  const renderIcon = (kind: SpotlightResult['kind']) => {
    switch (kind) {
      case 'event':
        return <Bell className="h-4 w-4 text-[var(--gold)]" />;
      case 'holiday':
        return <Sparkles className="h-4 w-4 text-[var(--accent)]" />;
      case 'solar_term':
        return <Wind className="h-4 w-4 text-sky-500" />;
      case 'action':
        return <Compass className="h-4 w-4 text-[var(--jade)]" />;
      default:
        return <Calendar className="h-4 w-4 text-[var(--ink-2)]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-14 backdrop-blur-xs sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh Lịch Việt"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSpotlight();
      }}
    >
      <div
        onKeyDown={handleKeyDown}
        className="ios-card w-full max-w-xl overflow-hidden rounded-[28px] shadow-2xl"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-[var(--ink-3)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm 'Tết 2027', 'Rằm tháng 7', 'Thanh Minh', '15/8 ÂL', 'Giỗ Ông'..."
            className="w-full bg-transparent text-sm font-medium text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none"
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa"
              className="rounded-full p-1 text-[var(--ink-3)] hover:bg-[var(--surface-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={closeSpotlight}
            className="desktop-only-kbd rounded-lg bg-[var(--surface-muted)] px-2 py-1 text-[10px] font-semibold text-[var(--ink-3)]"
          >
            ESC
          </button>
          <button
            type="button"
            onClick={closeSpotlight}
            aria-label="Đóng tìm kiếm"
            className="touch-only-ctrl flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-2)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60dvh] overflow-y-auto p-2">
          {!query && (
            <div className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
              Gợi ý nhanh &amp; Dịp sắp tới
            </div>
          )}

          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-[var(--ink-3)]">
              Không tìm thấy kết quả cho “{query}”. Thử gõ ngày dạng <strong>15/8 ÂL</strong>, tên lễ như{' '}
              <strong>Tết 2027</strong> hoặc tiết khí như <strong>Thanh Minh</strong>.
            </div>
          ) : (
            <div className="space-y-0.5">
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition ${
                      isActive ? 'bg-[var(--surface-muted)]' : 'hover:bg-[var(--surface-muted)]/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] ring-1 ring-[var(--hairline)]">
                        {item.actionId === 'prayers' ? (
                          <BookOpen className="h-4 w-4 text-[var(--gold)]" />
                        ) : (
                          renderIcon(item.kind)
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--ink)]">
                          {item.title}
                        </div>
                        <div className="truncate text-xs text-[var(--ink-2)]">{item.subtitle}</div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--ink-2)] ring-1 ring-[var(--hairline)]">
                        {item.badge}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-[var(--ink-3)]" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Shortcut hint footer — desktop computers with mouse/keyboard only */}
        <div className="desktop-only-kbd flex items-center justify-between border-t border-[var(--hairline)] bg-[var(--surface-muted)]/50 px-5 py-2.5 text-[11px] text-[var(--ink-3)]">
          <span>↑↓ chọn · Enter để mở</span>
          <span>Phím tắt: / hoặc Ctrl+K</span>
        </div>
      </div>
    </div>
  );
};
