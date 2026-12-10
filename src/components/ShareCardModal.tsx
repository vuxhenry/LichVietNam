import React, { useEffect, useState } from 'react';
import { Check, Download, Image as ImageIcon, Share2, X } from 'lucide-react';
import {
  renderDailyCardDataUrl,
  renderMemorialCardDataUrl,
  shareOrDownloadPng,
} from '../core/share/cardRenderer';
import { useApp } from '../context/AppContext';

export const ShareCardModal: React.FC = () => {
  const { shareCardModal, closeShareCardModal, prayerHost, triggerHaptic } = useApp();
  const { isOpen, mode, dayInfo, event, yearsElapsed } = shareCardModal;

  const [dataUrl, setDataUrl] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !dayInfo) {
      setDataUrl('');
      setStatus('');
      return;
    }

    let cancelled = false;
    const build = async () => {
      // Wait for Google Fonts to be ready before drawing crisp Vietnamese text onto Canvas
      if (typeof document !== 'undefined' && 'fonts' in document) {
        try {
          await document.fonts.ready;
        } catch {
          // Ignore
        }
      }
      if (cancelled) return;
      if (mode === 'memorial' && event) {
        setDataUrl(
          renderMemorialCardDataUrl({
            event,
            dayInfo,
            yearsElapsed,
            hostName: prayerHost.hostName,
          })
        );
      } else {
        const rendered = await renderDailyCardDataUrl(dayInfo);
        if (!cancelled) setDataUrl(rendered);
      }
    };
    void build();
    return () => {
      cancelled = true;
    };
  }, [isOpen, mode, dayInfo, event, yearsElapsed, prayerHost.hostName]);

  if (!isOpen || !dayInfo) return null;

  const fileName =
    mode === 'memorial' && event
      ? `thiep-bao-ngay-gio-${event.day}-${event.month}.png`
      : `lich-viet-${dayInfo.solar.day}-${dayInfo.solar.month}-${dayInfo.solar.year}.png`;

  const shareTitle =
    mode === 'memorial' && event
      ? `Thiệp báo: ${event.title}`
      : `Lịch Việt ${dayInfo.solar.day}/${dayInfo.solar.month}/${dayInfo.solar.year}`;

  const handleAction = async (preferDownload = false) => {
    if (!dataUrl) return;
    triggerHaptic();
    if (preferDownload) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setStatus('Đã lưu ảnh PNG vào máy — sẵn sàng gửi qua Zalo!');
      return;
    }
    const res = await shareOrDownloadPng(dataUrl, fileName, shareTitle);
    setStatus(
      res === 'shared'
        ? 'Đã mở bảng chia sẻ hệ thống!'
        : 'Đã tải ảnh PNG về máy — bạn có thể gửi ngay vào Zalo!'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Xuất ảnh chia sẻ Zalo"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeShareCardModal();
      }}
    >
      <div className="ios-card flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[32px] sm:rounded-[32px]">
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-9 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 py-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-base font-semibold text-[var(--ink)]">
              {mode === 'memorial' ? 'Thiệp Báo Ngày Giỗ (Zalo)' : 'Tờ Lịch Hôm Nay (Ảnh PNG)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeShareCardModal}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-2)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {/* Card Preview */}
          <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)] p-3">
            {dataUrl ? (
              <img
                src={dataUrl}
                alt={shareTitle}
                className="mx-auto max-h-[52dvh] w-auto rounded-2xl shadow-md"
              />
            ) : (
              <div className="flex h-72 items-center justify-center text-xs text-[var(--ink-3)]">
                Đang tạo ảnh độ phân giải cao (1080×1350)...
              </div>
            )}
          </div>

          {status && (
            <div className="mt-3 flex items-center justify-center gap-1.5 rounded-2xl bg-[var(--jade-soft)] px-3 py-2 text-xs font-medium text-[var(--jade)]">
              <Check className="h-3.5 w-3.5" />
              <span>{status}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!dataUrl}
              onClick={() => void handleAction(false)}
              className="flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-hover)] disabled:opacity-40 active:scale-95"
            >
              <Share2 className="h-4 w-4" />
              Gửi Zalo / Chia sẻ
            </button>
            <button
              type="button"
              disabled={!dataUrl}
              onClick={() => void handleAction(true)}
              className="flex items-center justify-center gap-2 rounded-full bg-[var(--surface-muted)] px-4 py-3 text-xs font-semibold text-[var(--ink)] transition hover:opacity-85 disabled:opacity-40 active:scale-95"
            >
              <Download className="h-4 w-4" />
              Tải ảnh PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
