import React from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Image as ImageIcon,
  Moon,
  Sun,
  Type,
} from 'lucide-react';
import { MONTHLY_THEMES } from '../core/themes/monthlyThemes';
import { useApp } from '../context/AppContext';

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
    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
      checked ? 'bg-[var(--jade)]' : 'bg-black/12 dark:bg-white/15'
    }`}
  >
    <span
      className={`inline-block h-5.5 w-5.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
        checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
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
  } = useApp();

  const platform = Capacitor.getPlatform();

  return (
    <div className="animate-view mx-auto max-w-2xl space-y-6">
      <div className="flex items-end justify-between px-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[26px]">
            Cài đặt
          </h1>
          <p className="mt-0.5 text-xs text-[var(--ink-2)]">
            Tùy chỉnh giao diện và hiển thị lịch
          </p>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
          Version 3.0
        </span>
      </div>

      {/* Display & Calendar Preferences */}
      <div>
        <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
          Giao diện &amp; Lịch
        </div>
        <div className="ios-card divide-y divide-[var(--hairline)] overflow-hidden rounded-3xl">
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
                        className={`group flex w-32 shrink-0 flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] text-left transition ${
                          active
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
                            className={`text-xs font-bold leading-tight ${
                              active ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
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
                className={`rounded-lg px-3 py-1 transition ${
                  settings.mondayFirst
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-2)]'
                }`}
              >
                Thứ 2
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ mondayFirst: false })}
                className={`rounded-lg px-3 py-1 transition ${
                  !settings.mondayFirst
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

      {/* Minimal Footer */}
      <div className="pb-2 text-center text-[11px] text-[var(--ink-3)]">
        Lịch Việt Nam · Phiên bản 3.0 · Chuẩn múi giờ Việt Nam (UTC+7) ·{' '}
        <span className="uppercase">{platform}</span>
      </div>
    </div>
  );
};
