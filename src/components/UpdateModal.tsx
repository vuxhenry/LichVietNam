import React from 'react';
import { Capacitor } from '@capacitor/core';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { formatBytes } from '../core/updater';
import { useApp } from '../context/AppContext';

export const UpdateModal: React.FC = () => {
  const { appUpdate, startInstallUpdate, closeUpdateModal } = useApp();

  if (!appUpdate.modalOpen || !appUpdate.release) return null;

  const { release, phase, progress, currentVersion, message } = appUpdate;
  const isAndroid = Capacitor.getPlatform() === 'android';
  const isDownloading = phase === 'downloading';
  const percent = progress && progress.percent >= 0 ? progress.percent : 0;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDownloading) {
          closeUpdateModal();
        }
      }}
    >
      <div className="ios-card animate-sheet-in w-full max-w-md overflow-hidden rounded-[30px] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--hairline)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="update-modal-title"
                className="text-base font-semibold tracking-tight text-[var(--ink)]"
              >
                Có bản cập nhật mới!
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--ink-2)]">
                <span className="tabular-nums">v{currentVersion}</span>
                <span>→</span>
                <span className="rounded-full bg-[var(--jade-soft)] px-2 py-0.5 font-semibold tabular-nums text-[var(--jade)]">
                  v{release.version}
                </span>
                {release.apkSize > 0 && (
                  <span className="text-[var(--ink-3)]">· {formatBytes(release.apkSize)}</span>
                )}
              </div>
            </div>
          </div>

          {!isDownloading && (
            <button
              type="button"
              onClick={closeUpdateModal}
              aria-label="Đóng"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-2)] transition hover:text-[var(--ink)] active:scale-90"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Release Notes */}
          <div className="max-h-44 overflow-y-auto rounded-2xl bg-[var(--surface-muted)]/70 p-3.5 text-xs leading-relaxed whitespace-pre-line text-[var(--ink-2)]">
            {release.notes}
          </div>

          {/* Live Download Progress */}
          {isDownloading && (
            <div className="space-y-2 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)]">
                <span className="flex items-center gap-2">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
                  Đang tự động tải bản cập nhật...
                </span>
                <span className="tabular-nums text-[var(--accent)]">
                  {progress && progress.percent >= 0 ? `${percent}%` : '...'}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
                  style={{ width: `${Math.max(4, percent)}%` }}
                />
              </div>
              {progress && progress.downloadedBytes > 0 && (
                <div className="text-right text-[11px] tabular-nums text-[var(--ink-3)]">
                  {formatBytes(progress.downloadedBytes)}
                  {progress.totalBytes > 0 ? ` / ${formatBytes(progress.totalBytes)}` : ''}
                </div>
              )}
            </div>
          )}

          {/* Status Feedback Banner */}
          {phase === 'permission_required' && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-amber-500/12 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {phase === 'installing' && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--jade-soft)] p-3.5 text-xs leading-relaxed text-[var(--jade)]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {phase === 'error' && message && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--accent-soft)] p-3.5 text-xs leading-relaxed text-[var(--accent)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-1">
            {!isDownloading && (
              <button
                type="button"
                onClick={closeUpdateModal}
                className="flex-1 rounded-2xl bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-2)] transition hover:text-[var(--ink)] active:scale-[0.98]"
              >
                Để sau
              </button>
            )}

            <button
              type="button"
              disabled={isDownloading}
              onClick={() => void startInstallUpdate(release)}
              className="inline-flex flex-[1.5] items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-60"
            >
              {isAndroid ? (
                <>
                  <Download className="h-4 w-4" />
                  {isDownloading
                    ? 'Đang tải về...'
                    : phase === 'installing'
                      ? 'Mở lại trình cài đặt'
                      : phase === 'permission_required'
                        ? 'Tiếp tục tải & cài đặt'
                        : 'Tải & Cài đặt ngay'}
                </>
              ) : (
                <>
                  <ExternalLink className="h-4 w-4" />
                  Mở trang tải GitHub
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
