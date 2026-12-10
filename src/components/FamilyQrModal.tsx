import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, Users, X } from 'lucide-react';
import { decodeFamilyShareCode, encodeFamilyShareCode } from '../core/events/engine';
import { EVENT_CATEGORIES, type CalendarEvent } from '../core/events/types';
import { useApp } from '../context/AppContext';

export const FamilyQrModal: React.FC = () => {
  const { qrModal, closeQrModal, events, importEvents, triggerHaptic } = useApp();
  const { isOpen, initialTab, prefilledCode } = qrModal;

  const [tab, setTab] = useState<'share' | 'import'>(initialTab);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Import tab state
  const [pasteInput, setPasteInput] = useState('');
  const [previewEvents, setPreviewEvents] = useState<CalendarEvent[]>([]);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setSelectedIds(new Set(events.slice(0, 15).map((e) => e.id)));
    setCopied(false);
    setImportError('');
    setImportSuccess('');
    if (prefilledCode) {
      setPasteInput(prefilledCode);
      try {
        setPreviewEvents(decodeFamilyShareCode(prefilledCode));
      } catch {
        setPreviewEvents([]);
      }
    } else {
      setPasteInput('');
      setPreviewEvents([]);
    }
  }, [isOpen, initialTab, prefilledCode, events]);

  const selectedEvents = useMemo(
    () => events.filter((e) => selectedIds.has(e.id)),
    [events, selectedIds]
  );

  const shareCode = useMemo(
    () => (selectedEvents.length > 0 ? encodeFamilyShareCode(selectedEvents) : ''),
    [selectedEvents]
  );

  const shareUrl = useMemo(() => {
    if (!shareCode || typeof window === 'undefined') return shareCode;
    return `${window.location.origin}${window.location.pathname}#share=${encodeURIComponent(shareCode)}`;
  }, [shareCode]);

  useEffect(() => {
    if (!isOpen || tab !== 'share' || !shareUrl) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    void QRCode.toDataURL(shareUrl, {
      width: 260,
      margin: 2,
      color: { dark: '#141413', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, tab, shareUrl]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleParseInput = (value: string) => {
    setPasteInput(value);
    setImportError('');
    setImportSuccess('');
    if (!value.trim()) {
      setPreviewEvents([]);
      return;
    }
    try {
      const parsed = decodeFamilyShareCode(value);
      setPreviewEvents(parsed);
    } catch {
      setPreviewEvents([]);
      setImportError('Mã hoặc đường dẫn chưa đúng định dạng Lịch Việt.');
    }
  };

  const handleConfirmImport = () => {
    if (previewEvents.length === 0) return;
    const count = importEvents(previewEvents, 'merge');
    triggerHaptic();
    setImportSuccess(`Đã gộp ${count} sự kiện gia đình vào lịch của bạn!`);
    setPreviewEvents([]);
    setPasteInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Chia sẻ Lịch Gia Đình qua mã QR"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeQrModal();
      }}
    >
      <div className="ios-card flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[32px] sm:rounded-[32px]">
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-9 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Chia sẻ Lịch Gia Đình (QR)
            </h2>
          </div>
          <button
            type="button"
            onClick={closeQrModal}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-2)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented Control */}
        <div className="px-5 pt-4">
          <div className="ios-segment grid grid-cols-2 rounded-2xl p-1">
            <button
              type="button"
              onClick={() => setTab('share')}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                tab === 'share'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-2)]'
              }`}
            >
              Tạo mã QR gửi người thân
            </button>
            <button
              type="button"
              onClick={() => setTab('import')}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                tab === 'import'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-2)]'
              }`}
            >
              Nhập mã / link nhận được
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'share' ? (
            <div className="space-y-4">
              {events.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--ink-3)]">
                  Bạn chưa có sự kiện nào để chia sẻ.
                </p>
              ) : (
                <>
                  {/* QR Card */}
                  <div className="flex flex-col items-center rounded-3xl bg-[var(--surface-muted)] p-5 text-center">
                    {qrDataUrl ? (
                      <div className="overflow-hidden rounded-2xl bg-white p-3 shadow-xs">
                        <img src={qrDataUrl} alt="Mã QR Lịch Gia Đình" className="h-48 w-48" />
                      </div>
                    ) : (
                      <div className="flex h-48 w-48 items-center justify-center rounded-2xl bg-[var(--surface)] text-xs text-[var(--ink-3)]">
                        <QrCode className="h-8 w-8" />
                      </div>
                    )}
                    <p className="mt-3 text-xs text-[var(--ink-2)]">
                      Quét mã QR bằng điện thoại người thân hoặc sao chép đường dẫn gửi qua Zalo để nhập nhanh{' '}
                      <strong>{selectedEvents.length} sự kiện</strong> không cần tạo tài khoản.
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      disabled={!shareUrl}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--surface)] transition hover:opacity-85 disabled:opacity-40"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Đã sao chép đường dẫn!' : 'Sao chép link gửi Zalo'}
                    </button>
                  </div>

                  {/* Select events to include */}
                  <div>
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                      Chọn sự kiện chia sẻ ({selectedEvents.length}/{events.length})
                    </div>
                    <div className="max-h-44 divide-y divide-[var(--hairline)] overflow-y-auto rounded-2xl bg-[var(--surface-muted)]/60">
                      {events.map((ev) => (
                        <label
                          key={ev.id}
                          className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(ev.id)}
                              onChange={() => toggleSelect(ev.id)}
                              className="h-4 w-4 accent-[var(--accent)]"
                            />
                            <span className="truncate font-medium text-[var(--ink)]">{ev.title}</span>
                          </div>
                          <span className="shrink-0 tabular-nums text-[var(--ink-3)]">
                            {ev.day}/{ev.month} {ev.calendarType === 'lunar' ? 'ÂL' : 'DL'}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--ink-2)]">
                  Dán đường dẫn hoặc mã chia sẻ (`LV2:...`) nhận từ người thân:
                </label>
                <textarea
                  rows={3}
                  value={pasteInput}
                  onChange={(e) => handleParseInput(e.target.value)}
                  placeholder="Dán link hoặc mã LV2:... vào đây"
                  className="w-full rounded-2xl bg-[var(--surface-muted)] p-3.5 text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none focus:ring-2 focus:ring-[var(--accent)]/25"
                />
              </div>

              {importError && (
                <div className="rounded-2xl bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--accent)]">
                  {importError}
                </div>
              )}

              {importSuccess && (
                <div className="rounded-2xl bg-[var(--jade-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--jade)]">
                  {importSuccess}
                </div>
              )}

              {previewEvents.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[var(--ink)]">
                    Tìm thấy {previewEvents.length} sự kiện sẵn sàng nhập:
                  </div>
                  <div className="max-h-48 divide-y divide-[var(--hairline)] overflow-y-auto rounded-2xl bg-[var(--surface-muted)]/60">
                    {previewEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[var(--ink)]">{ev.title}</div>
                          <div className="text-[11px] text-[var(--ink-3)]">
                            {EVENT_CATEGORIES[ev.category].label}
                            {ev.honoreeName ? ` · ${ev.honoreeName}` : ''}
                          </div>
                        </div>
                        <span className="shrink-0 font-medium tabular-nums text-[var(--ink-2)]">
                          {ev.day}/{ev.month} {ev.calendarType === 'lunar' ? 'ÂL' : 'DL'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmImport}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)]"
                  >
                    <Download className="h-4 w-4" />
                    Gộp {previewEvents.length} sự kiện vào lịch của tôi
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
