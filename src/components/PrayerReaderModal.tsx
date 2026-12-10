import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Minus, Plus, User, X } from 'lucide-react';
import { getDayInfo, getTodaySolar } from '../core/lunar/calendar';
import { PRAYER_TEMPLATES } from '../core/prayers/prayers';
import { useApp } from '../context/AppContext';

export const PrayerReaderModal: React.FC = () => {
  const { prayerModal, closePrayerModal, prayerHost, updatePrayerHost } = useApp();
  const { isOpen, templateId, dayInfo, event, yearsElapsed } = prayerModal;

  const [activeId, setActiveId] = useState(templateId);
  const [fontSize, setFontSize] = useState(18);
  const [fontStyle, setFontStyle] = useState<'sans' | 'serif'>('sans');
  const [showHostEditor, setShowHostEditor] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveId(templateId);
      setCopied(false);
    }
  }, [isOpen, templateId]);

  const effectiveDayInfo = useMemo(() => {
    if (dayInfo) return dayInfo;
    const t = getTodaySolar();
    return getDayInfo(t.day, t.month, t.year, t);
  }, [dayInfo]);

  const activeTemplate = useMemo(
    () => PRAYER_TEMPLATES.find((p) => p.id === activeId) ?? PRAYER_TEMPLATES[0],
    [activeId]
  );

  const renderedText = useMemo(
    () =>
      activeTemplate.render({
        dayInfo: effectiveDayInfo,
        host: prayerHost,
        event,
        yearsElapsed,
      }),
    [activeTemplate, effectiveDayInfo, prayerHost, event, yearsElapsed]
  );

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(renderedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sổ Văn Khấn Cổ Truyền"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePrayerModal();
      }}
    >
      <div className="ios-card flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[32px] sm:rounded-[32px]">
        {/* Mobile grabber */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-9 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] px-5 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <BookOpen className="h-4 w-4 shrink-0 text-[var(--gold)]" />
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-[var(--ink)]">
                {activeTemplate.title}
              </h2>
              <p className="truncate text-[11px] text-[var(--ink-3)]">
                Tự điền: {effectiveDayInfo.lunar.day}/{effectiveDayInfo.lunar.month} ÂL · Năm{' '}
                {effectiveDayInfo.yearCanChi.label} · Ngày {effectiveDayInfo.dayCanChi.label}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closePrayerModal}
            aria-label="Đóng"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-2)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Reading Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] bg-[var(--surface-muted)]/60 px-5 py-2.5">
          <select
            aria-label="Chọn bài văn khấn"
            value={activeId}
            onChange={(e) => setActiveId(e.target.value)}
            className="max-w-[230px] truncate rounded-xl bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] ring-1 ring-[var(--hairline)] outline-none"
          >
            {PRAYER_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowHostEditor((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition ${
                showHostEditor
                  ? 'bg-[var(--ink)] text-[var(--surface)]'
                  : 'bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] hover:text-[var(--ink)]'
              }`}
            >
              <User className="h-3 w-3" />
              Tín chủ
            </button>

            <button
              type="button"
              onClick={() => setFontStyle((f) => (f === 'sans' ? 'serif' : 'sans'))}
              title="Đổi kiểu chữ đọc văn khấn"
              className="rounded-full bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink-2)] ring-1 ring-[var(--hairline)] transition hover:text-[var(--ink)]"
            >
              {fontStyle === 'sans' ? 'Kiểu: Hiện đại' : 'Kiểu: Sách in'}
            </button>

            <div className="flex items-center rounded-full bg-[var(--surface)] ring-1 ring-[var(--hairline)]">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(14, s - 2))}
                aria-label="Thu nhỏ chữ"
                className="p-1.5 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="px-1.5 text-[11px] font-semibold tabular-nums text-[var(--ink)]">
                {fontSize}
              </span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(26, s + 2))}
                aria-label="Phóng to chữ"
                className="p-1.5 text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink-2)] ring-1 ring-[var(--hairline)] hover:text-[var(--ink)]"
            >
              {copied ? <Check className="h-3 w-3 text-[var(--jade)]" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Đã chép' : 'Chép'}
            </button>
          </div>
        </div>

        {/* Collapsible Host Profile Form */}
        {showHostEditor && (
          <div className="grid grid-cols-1 gap-2.5 border-b border-[var(--hairline)] bg-[var(--gold-soft)]/50 px-5 py-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-2)]">
                Họ tên tín chủ (tự lưu)
              </label>
              <input
                type="text"
                value={prayerHost.hostName}
                onChange={(e) => updatePrayerHost({ hostName: e.target.value })}
                placeholder="VD: Nguyễn Văn Minh"
                className="w-full rounded-xl bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] ring-1 ring-[var(--hairline)] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-2)]">
                Địa chỉ gia đình
              </label>
              <input
                type="text"
                value={prayerHost.address}
                onChange={(e) => updatePrayerHost({ address: e.target.value })}
                placeholder="VD: Số 12 Phố Huế, Hà Nội"
                className="w-full rounded-xl bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] ring-1 ring-[var(--hairline)] outline-none"
              />
            </div>
          </div>
        )}

        {/* Prayer Reading Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <div
            style={{ fontSize: `${fontSize}px` }}
            className={`whitespace-pre-line leading-[1.9] tracking-[0.005em] text-[var(--ink)] ${
              fontStyle === 'serif' ? 'font-serif font-normal' : 'font-sans font-normal'
            }`}
          >
            {renderedText}
          </div>
        </div>
      </div>
    </div>
  );
};
