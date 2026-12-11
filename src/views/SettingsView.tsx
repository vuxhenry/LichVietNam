import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Image as ImageIcon,
  Moon,
  Palette,
  RefreshCw,
  Sun,
  Type,
} from 'lucide-react';
import { MONTHLY_THEMES } from '../core/themes/monthlyThemes';
import { COLOR_THEMES } from '../core/themes/colorThemes';
import { useApp } from '../context/AppContext';

const QUICK_DEFAULT_TIMES = ['07:00', '08:00', '18:00', '20:00'] as const;

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (next: boolean) => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${checked ? 'bg-[var(--jade)]' : 'bg-black/12 dark:bg-white/15'
      }`}
  >
    <span
      className={`inline-block h-5.5 w-5.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
        }`}
    />
  </button>
);

export const SettingsView: React.FC = () => {
  const {
    settings,
    displayMonth,
    setDisplayMonth,
    toggleTheme,
    updateSettings,
    notificationSync,
    toggleNotifications,
    triggerTestNotification,
    openExactAlarmSettings,
    appUpdate,
    checkForUpdates,
    startInstallUpdate,
  } = useApp();

  const [testNotice, setTestNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const platform = Capacitor.getPlatform();

  const handleToggleNotify = async (next: boolean) => {
    setTestNotice(null);
    const res = await toggleNotifications(next);
    if (next && res.permission === 'denied') {
      setTestNotice({
        ok: false,
        text: 'Quyền thông báo đang bị tắt. Hãy vào Cài đặt của điện thoại để cấp quyền cho Lịch Việt Nam.',
      });
    } else if (next && res.permission === 'granted') {
      setTestNotice({
        ok: true,
        text:
          res.platform === 'web'
            ? 'Đã bật thông báo trên trình duyệt.'
            : `Đã lên lịch ${res.scheduled} thông báo nhắc sự kiện tự động.`,
      });
    }
  };

  const handleSendTest = async () => {
    const res = await triggerTestNotification();
    setTestNotice({ ok: res.ok, text: res.message });
  };

  const permissionSummary = !settings.notificationsEnabled
    ? 'Đang tắt thông báo nhắc lịch'
    : notificationSync.permission === 'granted'
      ? notificationSync.platform === 'web'
        ? 'Đã cấp quyền thông báo trình duyệt'
        : `Đã lên lịch ${notificationSync.scheduled} thông báo sắp tới`
      : notificationSync.permission === 'denied'
        ? 'Chưa có quyền — cần bật trong Cài đặt máy'
        : 'Chạm bật để cấp quyền thông báo trên thiết bị';

  return (
    <div className="animate-view mx-auto max-w-2xl space-y-6">
      <div className="flex items-end justify-between px-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[26px]">
            Cài đặt
          </h1>
          <p className="mt-0.5 text-xs text-[var(--ink-2)]">
            Tùy chỉnh giao diện, hiển thị lịch và thông báo nhắc sự kiện
          </p>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[var(--accent)]">
          v{appUpdate.currentVersion}
        </span>
      </div>

      {/* Group 1: Mobile Push / Local Notifications */}
      <div>
        <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
          Thông báo nhắc sự kiện (Android / iOS)
        </div>
        <div className="ios-card divide-y divide-[var(--hairline)] overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <Bell className="h-4 w-4 text-[var(--accent)]" />
              <div>
                <div className="text-sm font-medium text-[var(--ink)]">
                  Nhắc nhở Ngày Giỗ &amp; Sự kiện
                </div>
                <div className="text-xs text-[var(--ink-3)]">{permissionSummary}</div>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.notificationsEnabled}
              onChange={(val) => void handleToggleNotify(val)}
              label="Bật thông báo nhắc sự kiện"
            />
          </div>

          {settings.notificationsEnabled && (
            <>
              <div className="space-y-3 px-5 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-[var(--gold)]" />
                    <div>
                      <div className="text-sm font-medium text-[var(--ink)]">
                        Giờ nhận thông báo mặc định
                      </div>
                      <div className="text-xs text-[var(--ink-3)]">
                        Dùng cho sự kiện không đặt giờ riêng (mỗi sự kiện có thể đặt giờ &amp; nhắc hằng ngày riêng)
                      </div>
                    </div>
                  </div>
                  <input
                    type="time"
                    aria-label="Giờ nhận thông báo mặc định"
                    value={settings.reminderTime}
                    onChange={(e) =>
                      updateSettings({ reminderTime: e.target.value || '08:00' })
                    }
                    className="shrink-0 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold tabular-nums text-[var(--ink)] outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pl-7">
                  {QUICK_DEFAULT_TIMES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => updateSettings({ reminderTime: t })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums transition ${settings.reminderTime === t
                          ? 'bg-[var(--ink)] text-[var(--surface)]'
                          : 'bg-[var(--surface-muted)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                        }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {platform === 'android' && notificationSync.exactAlarm === 'denied' && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-500/8 px-5 py-3.5">
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div className="text-xs leading-relaxed text-[var(--ink-2)]">
                      Android đang hạn chế báo thức chính xác — hãy cấp quyền để thông báo reo đúng từng phút.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void openExactAlarmSettings()}
                    className="shrink-0 rounded-full bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 active:scale-95"
                  >
                    Cấp quyền đúng giờ
                  </button>
                </div>
              )}

              <div className="px-5 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[var(--ink-2)]">
                    Kiểm tra chuông &amp; biểu ngữ thông báo trên máy:
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleSendTest()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-85 active:scale-95"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Gửi thông báo thử
                  </button>
                </div>

                {testNotice && (
                  <div
                    className={`mt-3 flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium ${testNotice.ok
                        ? 'bg-[var(--jade-soft)] text-[var(--jade)]'
                        : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{testNotice.text}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Group 2: Display & Calendar Preferences */}
      <div>
        <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
          Giao diện &amp; Lịch
        </div>
        <div className="ios-card divide-y divide-[var(--hairline)] overflow-hidden rounded-3xl">
          {/* v4.0 Curated Vietnamese Color Theme Picker */}
          <div className="space-y-3 px-5 py-4">
            <div className="flex items-center gap-3">
              <Palette className="h-4 w-4 text-[var(--accent)]" />
              <div>
                <div className="text-sm font-medium text-[var(--ink)]">
                  Bảng màu Di sản Việt (4 Chủ đề)
                </div>
                <div className="text-xs text-[var(--ink-3)]">
                  Tùy chọn bảng màu mỹ thuật — tự động thích ứng cả chế độ Sáng &amp; Tối Sơn Mài
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {COLOR_THEMES.map((themeItem) => {
                const active = settings.colorTheme === themeItem.id;
                return (
                  <button
                    key={themeItem.id}
                    type="button"
                    onClick={() => updateSettings({ colorTheme: themeItem.id })}
                    className={`flex items-center justify-between gap-3 rounded-2xl p-3 text-left transition active:scale-[0.98] ${
                      active
                        ? 'bg-[var(--accent-soft)] ring-1.5 ring-[var(--accent)]'
                        : 'bg-[var(--surface-muted)]/60 ring-1 ring-[var(--hairline)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-[var(--ink)]">
                          {themeItem.name}
                        </span>
                        {active && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                        )}
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-[11px] text-[var(--ink-3)]">
                        {themeItem.subtitle}
                      </div>
                    </div>

                    {/* 4-dot palette preview */}
                    <div className="flex shrink-0 items-center -space-x-1">
                      {themeItem.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="h-4.5 w-4.5 rounded-full ring-2 ring-[var(--surface)]"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              {settings.theme === 'dark' ? (
                <Moon className="h-4 w-4 text-[var(--gold)]" />
              ) : (
                <Sun className="h-4 w-4 text-[var(--gold)]" />
              )}
              <div>
                <div className="text-sm font-medium text-[var(--ink)]">Chế độ tối (Dark Mode)</div>
                <div className="text-xs text-[var(--ink-3)]">
                  {settings.theme === 'dark'
                    ? 'Đang dùng nền tối OLED dịu mắt'
                    : 'Đang dùng nền sáng tối giản'}
                </div>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.theme === 'dark'}
              onChange={() => toggleTheme()}
              label="Chế độ tối"
            />
          </div>

          <div className="px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ImageIcon className="h-4 w-4 text-[var(--gold)]" />
                <div>
                  <div className="text-sm font-medium text-[var(--ink)]">
                    Tranh nền nghệ thuật 12 tháng
                  </div>
                  <div className="text-xs text-[var(--ink-3)]">
                    Tự động đổi tranh màu nước đặc trưng theo từng tháng Việt Nam
                  </div>
                </div>
              </div>
              <ToggleSwitch
                checked={settings.showMonthlyArt}
                onChange={(val) => updateSettings({ showMonthlyArt: val })}
                label="Tranh nền nghệ thuật 12 tháng"
              />
            </div>

            {settings.showMonthlyArt && (
              <div className="mt-3.5 min-w-0 max-w-full">
                <div className="mb-2 text-xs font-medium text-[var(--ink-2)]">
                  Chạm để xem thử tranh từng tháng:
                </div>
                <div className="flex max-w-full gap-2.5 overflow-x-auto pb-1.5">
                  {MONTHLY_THEMES.map((m) => {
                    const active = displayMonth === m.month;
                    return (
                      <button
                        key={m.month}
                        type="button"
                        onClick={() => setDisplayMonth(m.month)}
                        className={`group flex w-32 shrink-0 flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] text-left transition ${active
                            ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/35'
                            : 'border-[var(--hairline)] hover:border-[var(--ink-3)]'
                          }`}
                      >
                        <div className="h-14 w-full overflow-hidden bg-[var(--surface-muted)]">
                          <img
                            src={m.imageUrl}
                            alt={m.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="px-2.5 py-2">
                          <div
                            className={`text-xs font-bold leading-tight ${active ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                              }`}
                          >
                            Tháng {m.month}
                          </div>
                          <div className="mt-0.5 truncate text-[11px] font-medium leading-tight text-[var(--ink-2)]">
                            {m.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <Type className="h-4 w-4 text-[var(--accent)]" />
              <div>
                <div className="text-sm font-medium text-[var(--ink)]">
                  Chế độ Chữ Lớn (cho bố mẹ / người lớn tuổi)
                </div>
                <div className="text-xs text-[var(--ink-3)]">
                  Phóng to đồng loạt cỡ chữ và tăng độ tương phản toàn ứng dụng
                </div>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.largeText}
              onChange={(val) => updateSettings({ largeText: val })}
              label="Chế độ Chữ Lớn"
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <div className="text-sm font-medium text-[var(--ink)]">
                Chấm xanh Ngày Hoàng Đạo
              </div>
              <div className="text-xs text-[var(--ink-3)]">
                Đánh dấu tinh tế trên lưới Lịch Tháng
              </div>
            </div>
            <ToggleSwitch
              checked={settings.showHoangDaoDots}
              onChange={(val) => updateSettings({ showHoangDaoDots: val })}
              label="Đánh dấu Ngày Hoàng Đạo"
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <div className="text-sm font-medium text-[var(--ink)]">Ngày bắt đầu tuần</div>
              <div className="text-xs text-[var(--ink-3)]">
                Hiển thị trên Lịch Ngày &amp; Lịch Tháng
              </div>
            </div>
            <div className="ios-segment flex rounded-xl p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => updateSettings({ mondayFirst: true })}
                className={`rounded-lg px-3 py-1 transition ${settings.mondayFirst
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-2)]'
                  }`}
              >
                Thứ 2
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ mondayFirst: false })}
                className={`rounded-lg px-3 py-1 transition ${!settings.mondayFirst
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-2)]'
                  }`}
              >
                CN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Group 3: App Auto-Update via GitHub Releases */}
      <div>
        <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
          Cập nhật ứng dụng
        </div>
        <div className="ios-card divide-y divide-[var(--hairline)] overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <Download className="h-4 w-4 text-[var(--jade)]" />
              <div>
                <div className="text-sm font-medium text-[var(--ink)]">
                  Tự kiểm tra &amp; cập nhật khi khởi động
                </div>
                <div className="text-xs text-[var(--ink-3)]">
                  Tự động tải và cài bản mới khi có phiên bản mới
                </div>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.autoCheckUpdates}
              onChange={(val) => updateSettings({ autoCheckUpdates: val })}
              label="Tự kiểm tra cập nhật khi khởi động"
            />
          </div>

          <div className="space-y-3 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium text-[var(--ink)]">
                  Phiên bản hiện tại: v{appUpdate.currentVersion}
                </div>
                <div className="text-xs text-[var(--ink-3)]">
                  {appUpdate.message || 'Kiểm tra bản phát hành mới nhất từ vuxhenry/LichVietNam'}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {appUpdate.phase === 'available' && appUpdate.release && (
                  <button
                    type="button"
                    onClick={() => void startInstallUpdate(appUpdate.release!)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-95"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Cập nhật v{appUpdate.release.version}
                  </button>
                )}

                <button
                  type="button"
                  disabled={appUpdate.phase === 'checking' || appUpdate.phase === 'downloading'}
                  onClick={() => void checkForUpdates({ manual: true, autoDownload: false })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:opacity-85 active:scale-95 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${appUpdate.phase === 'checking' ? 'animate-spin' : ''}`}
                  />
                  {appUpdate.phase === 'checking' ? 'Đang kiểm tra...' : 'Kiểm tra cập nhật'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Footer */}
      <div className="pb-2 text-center text-[11px] text-[var(--ink-3)]">
        Lịch Việt Nam · Phiên bản {appUpdate.currentVersion} · Chuẩn múi giờ Việt Nam (UTC+7) ·{' '}
        <span className="uppercase">{platform}</span>
      </div>
    </div>
  );
};
