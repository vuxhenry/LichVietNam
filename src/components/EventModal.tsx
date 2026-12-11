import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  Clock,
  ListChecks,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  getLeapMonthOfLunarYear,
  getTodaySolar,
  lunarToSolar,
  solarToLunar,
} from '../core/lunar/calendar';
import {
  CHECKLIST_PRESETS,
  EVENT_CATEGORIES,
  type CalendarType,
  type ChecklistItem,
  type EventCategory,
  type EventRecurrence,
} from '../core/events/types';
import { formatReminderTime } from '../core/notifications';
import { useApp } from '../context/AppContext';

const QUICK_REMINDER_DAYS = [
  { value: 0, label: 'Đúng ngày' },
  { value: 1, label: '1 ngày' },
  { value: 3, label: '3 ngày' },
  { value: 5, label: '5 ngày' },
  { value: 7, label: '7 ngày' },
  { value: 14, label: '14 ngày' },
] as const;

export const EventModal: React.FC = () => {
  const { eventModal, closeEventModal, addEvent, updateEvent, settings, triggerHaptic } = useApp();
  const { isOpen, editingEvent, defaultDate } = eventModal;

  const [isClosing, setIsClosing] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [shakeTrigger, setShakeTrigger] = useState(0);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('gio');
  const [calendarType, setCalendarType] = useState<CalendarType>('lunar');
  const [day, setDay] = useState(1);
  const [month, setMonth] = useState(1);
  const [year, setYear] = useState<string>('');
  const [isLeapMonth, setIsLeapMonth] = useState(false);
  const [recurrence, setRecurrence] = useState<EventRecurrence>('yearly');
  const [reminderDaysBefore, setReminderDaysBefore] = useState(3);
  const [reminderTime, setReminderTime] = useState('08:00');
  const [reminderDailyUntilEvent, setReminderDailyUntilEvent] = useState(true);
  const [note, setNote] = useState('');
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [newCheckText, setNewCheckText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setIsClosing(false);
    setSavedFeedback(false);
    setError('');
    setNewCheckText('');

    if (editingEvent) {
      setTitle(editingEvent.title);
      setCategory(editingEvent.category);
      setCalendarType(editingEvent.calendarType);
      setDay(editingEvent.day);
      setMonth(editingEvent.month);
      setYear(editingEvent.year ? String(editingEvent.year) : '');
      setIsLeapMonth(Boolean(editingEvent.isLeapMonth));
      setRecurrence(editingEvent.recurrence);
      setReminderDaysBefore(editingEvent.reminderDaysBefore);
      setReminderTime(formatReminderTime(editingEvent.reminderTime, settings.reminderTime));
      setReminderDailyUntilEvent(editingEvent.reminderDailyUntilEvent ?? true);
      setNote(editingEvent.note);
      setChecklist(editingEvent.checklist ? editingEvent.checklist.map((c) => ({ ...c })) : []);
    } else {
      const baseSolar = defaultDate ?? getTodaySolar();
      const baseLunar = solarToLunar(baseSolar.day, baseSolar.month, baseSolar.year);
      setTitle('');
      setCategory('gio');
      setCalendarType('lunar');
      setDay(baseLunar.day);
      setMonth(baseLunar.month);
      setYear('');
      setIsLeapMonth(baseLunar.leap);
      setRecurrence('yearly');
      setReminderDaysBefore(3);
      setReminderTime(formatReminderTime(settings.reminderTime));
      setReminderDailyUntilEvent(true);
      setNote('');
      setChecklist([]);
    }
  }, [isOpen, editingEvent, defaultDate, settings.reminderTime]);

  // Smooth animated close helper
  const handleSmoothClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      closeEventModal();
      setIsClosing(false);
    }, 185);
  };

  // Escape key closes smoothly
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleSmoothClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleCategoryChange = (nextCat: EventCategory) => {
    triggerHaptic();
    setCategory(nextCat);
    if (!editingEvent) {
      const meta = EVENT_CATEGORIES[nextCat];
      setRecurrence(meta.defaultRecurrence);
      if (meta.defaultCalendar !== calendarType) {
        handleSwitchCalendarType(meta.defaultCalendar);
      }
    }
  };

  const handleSwitchCalendarType = (nextType: CalendarType) => {
    if (nextType === calendarType) return;
    triggerHaptic();
    const baseSolar = defaultDate ?? getTodaySolar();
    if (nextType === 'lunar') {
      const targetYear = year && Number(year) >= 1900 ? Number(year) : baseSolar.year;
      const converted = solarToLunar(Math.min(day, 28), month, targetYear);
      setDay(converted.day);
      setMonth(converted.month);
      setIsLeapMonth(converted.leap);
    } else {
      const baseLunar = solarToLunar(baseSolar.day, baseSolar.month, baseSolar.year);
      const converted = lunarToSolar(Math.min(day, 29), month, baseLunar.year, isLeapMonth, 7, true);
      if (converted) {
        setDay(converted.day);
        setMonth(converted.month);
      }
      setIsLeapMonth(false);
    }
    setCalendarType(nextType);
  };

  const handleAddCheckItem = () => {
    const trimmed = newCheckText.trim();
    if (!trimmed) return;
    triggerHaptic();
    setChecklist((prev) => [...prev, { id: `chk-${Date.now()}`, text: trimmed, done: false }]);
    setNewCheckText('');
  };

  const handleApplyChecklistPreset = () => {
    triggerHaptic();
    const presetKey =
      category === 'gio' ? 'gio' : category === 'sinh_nhat' ? 'sinh_nhat' : 'ky_niem';
    const presetItems = CHECKLIST_PRESETS[presetKey];
    setChecklist((prev) => {
      const existing = new Set(prev.map((p) => p.text.toLowerCase()));
      const additions = presetItems
        .filter((t) => !existing.has(t.toLowerCase()))
        .map((t, i) => ({ id: `pre-${Date.now()}-${i}`, text: t, done: false }));
      return [...prev, ...additions];
    });
  };

  const previewText = useMemo(() => {
    const today = getTodaySolar();
    const todayLunar = solarToLunar(today.day, today.month, today.year);
    if (calendarType === 'lunar') {
      const targetYear =
        recurrence === 'none' && year && Number(year) >= 1900 ? Number(year) : todayLunar.year;
      const converted = lunarToSolar(day, month, targetYear, isLeapMonth, 7, true);
      if (!converted) {
        const leapM = getLeapMonthOfLunarYear(targetYear);
        return leapM !== month && isLeapMonth
          ? `Năm ${targetYear} không có tháng ${month} nhuận.`
          : 'Ngày âm lịch không hợp lệ.';
      }
      return `Tương ứng Dương lịch năm ${targetYear}: ${converted.day}/${converted.month}/${converted.year}${
        converted.clampedFrom30 ? ' (tháng thiếu, chuyển ngày 29)' : ''
      }`;
    } else {
      const targetYear =
        recurrence === 'none' && year && Number(year) >= 1900 ? Number(year) : today.year;
      const maxD = new Date(targetYear, month, 0).getDate();
      const converted = solarToLunar(Math.min(day, maxD), month, targetYear);
      return `Tương ứng Âm lịch năm ${targetYear}: ${converted.day}/${converted.month}${
        converted.leap ? ' (Nhuận)' : ''
      }/${converted.year} ÂL`;
    }
  }, [calendarType, day, month, year, isLeapMonth, recurrence]);

  if (!isOpen) return null;

  const maxDay = calendarType === 'lunar' ? 30 : 31;

  const triggerError = (msg: string) => {
    setError(msg);
    setShakeTrigger((c) => c + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (savedFeedback || isClosing) return;

    const trimmed = title.trim();
    if (!trimmed) {
      triggerError('Vui lòng nhập tên sự kiện.');
      return;
    }

    const parsedYear = year.trim() ? Number(year.trim()) : undefined;
    if (
      parsedYear !== undefined &&
      (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > 2100)
    ) {
      triggerError('Năm phải nằm trong khoảng 1900 – 2100 (hoặc để trống).');
      return;
    }

    const payload = {
      title: trimmed,
      category,
      calendarType,
      day: Math.min(Math.max(1, day), maxDay),
      month: Math.min(Math.max(1, month), 12),
      year: parsedYear,
      isLeapMonth: calendarType === 'lunar' ? isLeapMonth : false,
      recurrence,
      reminderDaysBefore: Math.max(0, Math.min(30, Math.floor(reminderDaysBefore || 0))),
      reminderTime: formatReminderTime(reminderTime, settings.reminderTime),
      reminderDailyUntilEvent,
      note: note.trim(),
      honoreeRelation: editingEvent?.honoreeRelation,
      honoreeName: editingEvent?.honoreeName,
      location: editingEvent?.location,
      checklist: checklist.length > 0 ? checklist : undefined,
    };

    if (editingEvent) {
      updateEvent(editingEvent.id, payload);
    } else {
      addEvent(payload);
    }
    triggerHaptic();
    setError('');
    setSavedFeedback(true);
    setTimeout(() => {
      handleSmoothClose();
    }, 280);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs sm:items-center sm:p-4 ${
        isClosing ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleSmoothClose();
      }}
    >
      <div
        className={`ios-card flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[32px] sm:rounded-[32px] ${
          isClosing ? 'animate-sheet-out' : 'animate-sheet-in'
        }`}
      >
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-9 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 py-4">
          <h2 id="event-modal-title" className="text-base font-semibold text-[var(--ink)]">
            {editingEvent ? 'Chỉnh sửa sự kiện' : 'Sự kiện & Ghi chú mới'}
          </h2>
          <button
            type="button"
            onClick={handleSmoothClose}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-2)] transition hover:rotate-90 hover:text-[var(--ink)] active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {error && (
            <div
              key={`err-${shakeTrigger}`}
              className="animate-shake rounded-2xl bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--accent)]"
            >
              {error}
            </div>
          )}

          {/* Category Pills with tactile spring */}
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(EVENT_CATEGORIES) as EventCategory[]).map((catKey) => {
              const meta = EVENT_CATEGORIES[catKey];
              const active = category === catKey;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => handleCategoryChange(catKey)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    active
                      ? 'scale-[1.03] bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                      : 'bg-[var(--surface-muted)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full transition-colors"
                    style={{ backgroundColor: active ? 'currentColor' : meta.dotColor }}
                  />
                  {meta.label}
                </button>
              );
            })}
          </div>

          {/* Title Input with shake-on-empty */}
          <div key={`title-wrap-${shakeTrigger}`} className={error && !title.trim() ? 'animate-shake' : ''}>
            <input
              id="ev-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                category === 'gio'
                  ? 'Ví dụ: Giỗ Ông Nội, Giỗ Bà Ngoại...'
                  : category === 'sinh_nhat'
                    ? 'Ví dụ: Sinh nhật Mẹ...'
                    : 'Tên sự kiện hoặc ghi chú...'
              }
              className={`w-full rounded-2xl bg-[var(--surface-muted)] px-4 py-3 text-sm font-medium text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none transition-all duration-200 focus:bg-[var(--surface)] focus:ring-2 ${
                error && !title.trim()
                  ? 'ring-2 ring-[var(--accent)]/50'
                  : 'focus:ring-[var(--accent)]/25'
              }`}
              autoFocus
            />
          </div>

          {/* Sliding Apple Segmented Control (Âm lịch <-> Dương lịch) */}
          <div className="ios-segment relative grid grid-cols-2 rounded-2xl p-1">
            {/* Sliding active pill indicator */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-xl bg-[var(--surface)] shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                calendarType === 'solar' ? 'translate-x-[calc(100%+2px)]' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => handleSwitchCalendarType('lunar')}
              className={`relative z-10 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors duration-200 ${
                calendarType === 'lunar' ? 'text-[var(--ink)]' : 'text-[var(--ink-2)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5 text-[var(--gold)]" />
              Âm lịch
            </button>
            <button
              type="button"
              onClick={() => handleSwitchCalendarType('solar')}
              className={`relative z-10 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors duration-200 ${
                calendarType === 'solar' ? 'text-[var(--ink)]' : 'text-[var(--ink-2)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5 text-[var(--accent)]" />
              Dương lịch
            </button>
          </div>

          {/* Date Pickers */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">
                Ngày ({calendarType === 'lunar' ? '1–30' : '1–31'})
              </label>
              <select
                value={Math.min(day, maxDay)}
                onChange={(e) => setDay(Number(e.target.value))}
                className="w-full rounded-2xl bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-medium text-[var(--ink)] outline-none transition focus:ring-2 focus:ring-[var(--accent)]/25"
              >
                {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {calendarType === 'lunar' && d <= 10 ? `Mùng ${d}` : `Ngày ${d}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">Tháng</label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full rounded-2xl bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-medium text-[var(--ink)] outline-none transition focus:ring-2 focus:ring-[var(--accent)]/25"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">
                {category === 'sinh_nhat'
                  ? 'Năm sinh'
                  : category === 'gio'
                    ? 'Năm mất'
                    : 'Năm (tuỳ chọn)'}
              </label>
              <input
                type="number"
                min={1900}
                max={2100}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="VD: 1995"
                className="w-full rounded-2xl bg-[var(--surface-muted)] px-3 py-2.5 text-sm tabular-nums text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none transition focus:ring-2 focus:ring-[var(--accent)]/25"
              />
            </div>
          </div>

          {calendarType === 'lunar' && (
            <label className="animate-item-pop flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-2)]">
              <input
                type="checkbox"
                checked={isLeapMonth}
                onChange={(e) => setIsLeapMonth(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent)]"
              />
              <span>Tháng nhuận (chỉ chọn nếu rơi vào tháng nhuận âm lịch)</span>
            </label>
          )}

          {/* Animated Live Date Conversion Preview */}
          <div
            key={previewText}
            className="animate-item-pop rounded-2xl bg-[var(--gold-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--gold)]"
          >
            {previewText}
          </div>

          {/* Recurrence */}
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">
              Lặp lại
            </label>
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as EventRecurrence)}
              className="w-full rounded-2xl bg-[var(--surface-muted)] px-3 py-2.5 text-xs font-medium text-[var(--ink)] outline-none"
            >
              <option value="yearly">
                Hàng năm ({calendarType === 'lunar' ? 'Âm lịch' : 'Dương lịch'})
              </option>
              <option value="monthly">
                Hàng tháng ({calendarType === 'lunar' ? 'Âm lịch' : 'Dương lịch'})
              </option>
              <option value="none">Chỉ một lần</option>
            </select>
          </div>

          {/* Dedicated Smart Reminder Configurator */}
          <div className="space-y-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-muted)]/35 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                <Bell className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Thông báo nhắc nhở</span>
              </div>
              <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--accent)]">
                {reminderTime}
              </span>
            </div>

            {/* Quick lead days pills */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REMINDER_DAYS.map((opt) => {
                const active = reminderDaysBefore === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      triggerHaptic();
                      setReminderDaysBefore(opt.value);
                    }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                        : 'bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Custom days before + Exact reminder time */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">
                  Nhắc trước (ngày)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={reminderDaysBefore}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(30, Number(e.target.value) || 0));
                    setReminderDaysBefore(n);
                  }}
                  className="w-full rounded-xl bg-[var(--surface)] px-3 py-2 text-xs font-semibold tabular-nums text-[var(--ink)] ring-1 ring-[var(--hairline)] outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-[var(--ink-3)]">
                  <Clock className="h-3 w-3" />
                  <span>Giờ nhắc cụ thể</span>
                </label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value || settings.reminderTime)}
                  className="w-full rounded-xl bg-[var(--surface)] px-3 py-2 text-xs font-semibold tabular-nums text-[var(--ink)] ring-1 ring-[var(--hairline)] outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
                />
              </div>
            </div>

            {/* Daily countdown toggle */}
            {reminderDaysBefore > 0 && (
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2.5 ring-1 ring-[var(--hairline)]">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--ink)]">
                    Nhắc hằng ngày đến ngày diễn ra
                  </div>
                  <div className="text-[11px] text-[var(--ink-3)]">
                    Đếm ngược mỗi ngày vào lúc {reminderTime}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={reminderDailyUntilEvent}
                  onChange={(e) => {
                    triggerHaptic();
                    setReminderDailyUntilEvent(e.target.checked);
                  }}
                  className="h-4.5 w-4.5 shrink-0 rounded accent-[var(--accent)]"
                />
              </label>
            )}

            {/* Live reminder schedule preview */}
            <div className="rounded-xl bg-[var(--surface)]/80 px-3 py-2 text-[11px] leading-relaxed text-[var(--ink-2)]">
              {reminderDaysBefore === 0
                ? `Sẽ thông báo 1 lần lúc ${reminderTime} đúng ngày diễn ra sự kiện.`
                : reminderDailyUntilEvent
                  ? `Sẽ thông báo hằng ngày lúc ${reminderTime} từ trước ${reminderDaysBefore} ngày cho đến đúng ngày diễn ra (${reminderDaysBefore + 1} lần nhắc).`
                  : `Sẽ thông báo 2 lần lúc ${reminderTime}: trước ${reminderDaysBefore} ngày và đúng ngày diễn ra.`}
            </div>
          </div>

          {/* Checklist with staggered item pop-in */}
          <div className="space-y-2.5 rounded-2xl border border-[var(--hairline)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                <ListChecks className="h-3.5 w-3.5" />
                <span>Danh sách chuẩn bị ({checklist.length})</span>
              </div>
              <button
                type="button"
                onClick={handleApplyChecklistPreset}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--gold)] transition hover:opacity-80 active:scale-95"
              >
                <Sparkles className="h-3 w-3" />
                Gợi ý mẫu
              </button>
            </div>

            {checklist.length > 0 && (
              <div className="space-y-1.5">
                {checklist.map((item, idx) => (
                  <div
                    key={item.id}
                    style={{ animationDelay: `${Math.min(idx * 35, 180)}ms` }}
                    className="animate-item-pop flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-muted)] px-3 py-1.5 text-xs"
                  >
                    <span className="text-[var(--ink)]">{item.text}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setChecklist((prev) => prev.filter((c) => c.id !== item.id))
                      }
                      aria-label="Xóa mục"
                      className="text-[var(--ink-3)] transition hover:scale-110 hover:text-[var(--accent)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-1.5">
              <input
                type="text"
                value={newCheckText}
                onChange={(e) => setNewCheckText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCheckItem();
                  }
                }}
                placeholder="Thêm đồ lễ / việc cần chuẩn bị..."
                className="flex-1 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none transition focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              <button
                type="button"
                onClick={handleAddCheckItem}
                aria-label="Thêm mục chuẩn bị"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--ink)] text-[var(--surface)] transition hover:opacity-85 active:scale-90"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Note */}
          <div>
            <textarea
              id="ev-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú thêm (giờ tụ họp, dặn dò...)"
              className="w-full rounded-2xl bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none transition-all duration-200 focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/25"
            />
          </div>

          {/* Actions with Saved Checkmark Feedback */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleSmoothClose}
              className="rounded-full px-4 py-2.5 text-xs font-semibold text-[var(--ink-2)] transition hover:bg-[var(--surface-muted)] active:scale-95"
            >
              Hủy
            </button>
            <button
              type="submit"
              className={`inline-flex min-w-[120px] items-center justify-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 active:scale-95 ${
                savedFeedback
                  ? 'scale-105 bg-[var(--jade)]'
                  : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
              }`}
            >
              {savedFeedback ? (
                <>
                  <Check className="h-4 w-4" />
                  Đã lưu!
                </>
              ) : editingEvent ? (
                'Lưu thay đổi'
              ) : (
                'Lưu sự kiện'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
