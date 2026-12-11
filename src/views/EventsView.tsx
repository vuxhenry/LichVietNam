import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronDown,
  Download,
  Edit3,
  ListChecks,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Share2,
  Square,
  Trash2,
} from 'lucide-react';
import { getDayInfo, getTodaySolar } from '../core/lunar/calendar';
import { getUpcomingOccurrences } from '../core/events/engine';
import { exportIcsFile } from '../core/events/ics';
import { EVENT_CATEGORIES, type EventCategory } from '../core/events/types';
import { formatReminderTime } from '../core/notifications';
import { CountdownHeroCard } from '../components/CountdownHeroCard';
import { useApp } from '../context/AppContext';

export const EventsView: React.FC = () => {
  const {
    events,
    settings,
    openAddEventModal,
    openEditEventModal,
    deleteEvent,
    toggleEventChecklistItem,
    resetEventChecklist,
    openPrayerModal,
    openQrModal,
    openMemorialShareCard,
    jumpToDate,
  } = useApp();

  const [filterCategory, setFilterCategory] = useState<'all' | EventCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChecklistIds, setExpandedChecklistIds] = useState<Set<string>>(new Set());

  const today = useMemo(() => getTodaySolar(), []);

  const upcomingList = useMemo(() => getUpcomingOccurrences(events, today, 400), [events, today]);

  const upcomingMap = useMemo(
    () => new Map(upcomingList.map((u) => [u.event.id, u])),
    [upcomingList]
  );

  const nearestEvent = upcomingList[0] ?? null;

  // Only show categories that actually have events (plus 'all')
  const populatedCategories = useMemo(
    () =>
      (Object.keys(EVENT_CATEGORIES) as EventCategory[]).filter((key) =>
        events.some((e) => e.category === key)
      ),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events
      .filter((ev) => {
        if (filterCategory !== 'all' && ev.category !== filterCategory) return false;
        if (!q) return true;
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.note.toLowerCase().includes(q) ||
          (ev.honoreeName && ev.honoreeName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const ua = upcomingMap.get(a.id);
        const ub = upcomingMap.get(b.id);
        const da = ua ? ua.daysUntil : 99999;
        const db = ub ? ub.daysUntil : 99999;
        return da - db;
      });
  }, [events, filterCategory, searchQuery, upcomingMap]);

  const toggleChecklistExpand = (id: string) => {
    setExpandedChecklistIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="animate-view mx-auto max-w-3xl space-y-4">
      {/* Clean Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[26px]">
            Sự kiện &amp; Ngày giỗ
          </h1>
          <p className="mt-0.5 text-xs text-[var(--ink-2)]">
            Sắp xếp tự động theo ngày gần nhất (Âm &amp; Dương lịch)
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddEventModal()}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-hover)] active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm mới
        </button>
      </div>

      {/* v4.0 Nearest Event Countdown Hero Card */}
      {nearestEvent && <CountdownHeroCard occurrence={nearestEvent} today={today} />}

      {/* Compact Family Share / Export Row */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          disabled={events.length === 0}
          onClick={() => void exportIcsFile(events, 'lich-gia-dinh-10-nam.ics', 10)}
          className="ios-card flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-muted)] disabled:opacity-45 active:scale-[0.98]"
        >
          <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span className="truncate">Xuất .ics 10 năm (Google / Apple)</span>
        </button>

        <button
          type="button"
          onClick={() => openQrModal('share')}
          className="ios-card flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-muted)] active:scale-[0.98]"
        >
          <QrCode className="h-3.5 w-3.5 text-[var(--gold)]" />
          <span className="truncate">Chia sẻ QR gia đình</span>
        </button>
      </div>

      {/* Search & Populated Category Filters */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm ngày giỗ, tên người thân, ghi chú..."
            className="ios-card w-full rounded-2xl py-2.5 pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none transition focus:ring-2 focus:ring-[var(--accent)]/25"
          />
        </div>

        {populatedCategories.length > 1 && (
          <div className="flex max-w-full gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFilterCategory('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filterCategory === 'all'
                  ? 'bg-[var(--ink)] text-[var(--surface)]'
                  : 'bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] hover:text-[var(--ink)]'
              }`}
            >
              Tất cả · {events.length}
            </button>
            {populatedCategories.map((key) => {
              const meta = EVENT_CATEGORIES[key];
              const count = events.filter((e) => e.category === key).length;
              const active = filterCategory === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilterCategory(key)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--surface)]'
                      : 'bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] hover:text-[var(--ink)]'
                  }`}
                >
                  {meta.label} · {count}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div className="ios-card rounded-3xl px-6 py-14 text-center">
          <Calendar className="mx-auto h-9 w-9 text-[var(--ink-3)]" />
          <h3 className="mt-3 text-base font-semibold text-[var(--ink)]">Chưa có sự kiện nào</h3>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[var(--ink-2)]">
            Lưu lại ngày giỗ theo Âm lịch, sinh nhật người thân kèm danh sách chuẩn bị để không bao giờ quên.
          </p>
          <button
            type="button"
            onClick={() => openAddEventModal()}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm sự kiện đầu tiên
          </button>
        </div>
      ) : (
        <div className="ios-card divide-y divide-[var(--hairline)] overflow-hidden rounded-3xl">
          {filteredEvents.map((ev, index) => {
            const cat = EVENT_CATEGORIES[ev.category];
            const next = upcomingMap.get(ev.id);
            const checklist = ev.checklist ?? [];
            const doneCount = checklist.filter((c) => c.done).length;
            const isExpanded = expandedChecklistIds.has(ev.id);
            const isNearest = index === 0 && filterCategory === 'all' && !searchQuery && Boolean(next);

            return (
              <div
                key={ev.id}
                className={`p-4 transition sm:px-5 ${isNearest ? 'hero-glow' : ''}`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-center">
                      <span className="text-base font-semibold tabular-nums leading-none text-[var(--ink)]">
                        {ev.day}
                      </span>
                      <span className="mt-1 text-[10px] font-semibold leading-none text-[var(--ink-2)]">
                        T{ev.month} {ev.calendarType === 'lunar' ? 'ÂL' : 'DL'}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.dotColor }}
                        />
                        <h3 className="truncate text-sm font-semibold text-[var(--ink)]">
                          {ev.title}
                        </h3>
                        {next?.yearsElapsed !== undefined && next.yearsElapsed > 0 && (
                          <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--gold)]">
                            {ev.category === 'gio'
                              ? `Giỗ lần ${next.yearsElapsed}`
                              : ev.category === 'sinh_nhat'
                                ? `${next.yearsElapsed} tuổi`
                                : `${next.yearsElapsed} năm`}
                          </span>
                        )}
                      </div>

                      {next ? (
                        <div className="mt-1 text-xs text-[var(--ink-2)]">
                          {next.solar.day}/{next.solar.month}/{next.solar.year} DL ·{' '}
                          {next.lunar.day}/{next.lunar.month}
                          {next.lunar.leap ? 'N' : ''}/{next.lunar.year} ÂL
                          {next.adjustedFrom30 && ' (chuyển ngày 29)'}
                        </div>
                      ) : (
                        <div className="mt-1 text-xs text-[var(--ink-3)]">
                          Sự kiện một lần ({ev.day}/{ev.month}
                          {ev.year ? `/${ev.year}` : ''} {ev.calendarType === 'lunar' ? 'ÂL' : 'DL'}) · Đã qua
                        </div>
                      )}

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-3)]">
                        <Bell className="h-3 w-3 shrink-0 text-[var(--gold)]" />
                        <span>
                          {formatReminderTime(ev.reminderTime, settings.reminderTime)} ·{' '}
                          {ev.reminderDaysBefore === 0
                            ? 'Nhắc đúng ngày'
                            : (ev.reminderDailyUntilEvent ?? true)
                              ? `Nhắc hằng ngày trước ${ev.reminderDaysBefore} ngày`
                              : `Nhắc trước ${ev.reminderDaysBefore} ngày & đúng ngày`}
                        </span>
                      </div>

                      {ev.note && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-3)]">
                          {ev.note}
                        </p>
                      )}

                      {/* Streamlined Primary Action Pills */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {ev.category === 'gio' && (
                          <button
                            type="button"
                            onClick={() => {
                              const targetSolar = next?.solar ?? today;
                              openPrayerModal({
                                templateId: 'ngay_gio',
                                dayInfo: getDayInfo(
                                  targetSolar.day,
                                  targetSolar.month,
                                  targetSolar.year,
                                  today
                                ),
                                event: ev,
                                yearsElapsed: next?.yearsElapsed,
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--gold)] transition hover:opacity-80"
                          >
                            <BookOpen className="h-3 w-3" />
                            Văn khấn
                          </button>
                        )}

                        {(ev.category === 'gio' || ev.category === 'ky_niem') && (
                          <button
                            type="button"
                            onClick={() => {
                              const targetSolar = next?.solar ?? today;
                              openMemorialShareCard(
                                ev,
                                getDayInfo(targetSolar.day, targetSolar.month, targetSolar.year, today),
                                next?.yearsElapsed
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] transition hover:opacity-80"
                          >
                            <Share2 className="h-3 w-3" />
                            Thiệp Zalo
                          </button>
                        )}

                        {checklist.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleChecklistExpand(ev.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-2)] transition hover:text-[var(--ink)]"
                          >
                            <ListChecks className="h-3 w-3 text-[var(--jade)]" />
                            Chuẩn bị ({doneCount}/{checklist.length})
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Countdown + Compact Icon Cluster */}
                  <div className="flex items-center justify-between gap-2 pl-15 sm:justify-end sm:pl-0">
                    {next && (
                      <button
                        type="button"
                        onClick={() => jumpToDate(next.solar, 'today')}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition hover:opacity-80 ${
                          next.daysUntil === 0
                            ? 'bg-[var(--accent)] text-white'
                            : next.daysUntil <= 7
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'bg-[var(--surface-muted)] text-[var(--ink-2)]'
                        }`}
                      >
                        {next.daysUntil === 0
                          ? 'Hôm nay'
                          : next.daysUntil === 1
                            ? 'Ngày mai'
                            : `Còn ${next.daysUntil} ngày`}
                      </button>
                    )}

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          void exportIcsFile(
                            [ev],
                            `${ev.title.replace(/\s+/g, '-')}-10-nam.ics`,
                            10
                          )
                        }
                        title="Xuất lịch 10 năm (.ics)"
                        aria-label="Xuất lịch 10 năm"
                        className="rounded-full p-2 text-[var(--ink-3)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditEventModal(ev)}
                        aria-label="Sửa"
                        className="rounded-full p-2 text-[var(--ink-3)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEvent(ev.id)}
                        aria-label="Xóa"
                        className="rounded-full p-2 text-[var(--ink-3)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Checklist */}
                {isExpanded && checklist.length > 0 && (
                  <div className="mt-3 rounded-2xl bg-[var(--surface-muted)]/70 p-3.5 sm:ml-15">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[var(--ink-2)]">
                        Danh sách chuẩn bị ({doneCount}/{checklist.length})
                      </span>
                      {doneCount > 0 && (
                        <button
                          type="button"
                          onClick={() => resetEventChecklist(ev.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-3)] hover:text-[var(--ink)]"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Đặt lại cho năm sau
                        </button>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {checklist.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleEventChecklistItem(ev.id, item.id)}
                          className="flex w-full items-center gap-2 text-left text-xs"
                        >
                          {item.done ? (
                            <CheckSquare className="h-3.5 w-3.5 shrink-0 text-[var(--jade)]" />
                          ) : (
                            <Square className="h-3.5 w-3.5 shrink-0 text-[var(--ink-3)]" />
                          )}
                          <span
                            className={
                              item.done ? 'text-[var(--ink-3)] line-through' : 'text-[var(--ink)]'
                            }
                          >
                            {item.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
