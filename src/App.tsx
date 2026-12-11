import React from 'react';
import {
  Bell,
  CalendarDays,
  Compass,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  SunMedium,
} from 'lucide-react';
import { AppProvider, useApp, type AppTab } from './context/AppContext';
import { TodayView } from './views/TodayView';
import { MonthView } from './views/MonthView';
import { EventsView } from './views/EventsView';
import { ToolsView } from './views/ToolsView';
import { SettingsView } from './views/SettingsView';
import { EventModal } from './components/EventModal';
import { PrayerReaderModal } from './components/PrayerReaderModal';
import { FamilyQrModal } from './components/FamilyQrModal';
import { SpotlightModal } from './components/SpotlightModal';
import { ShareCardModal } from './components/ShareCardModal';
import { UpdateModal } from './components/UpdateModal';
import { MonthlyBackdrop } from './components/MonthlyBackdrop';

const NAV_ITEMS: ReadonlyArray<{
  id: AppTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'today', label: 'Hôm nay', icon: SunMedium },
  { id: 'month', label: 'Lịch tháng', icon: CalendarDays },
  { id: 'events', label: 'Sự kiện', icon: Bell },
  { id: 'tools', label: 'Tra cứu', icon: Compass },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

const AppShell: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    settings,
    toggleTheme,
    openAddEventModal,
    openSpotlight,
    events,
    triggerHaptic,
  } = useApp();

  const handleNav = (tab: AppTab) => {
    triggerHaptic();
    setActiveTab(tab);
  };

  const activeTabIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeTab)
  );

  return (
    <div className="relative flex min-h-screen min-h-dvh w-full max-w-full flex-col lg:flex-row">
      {/* Monthly Vietnamese Watercolor Backdrop */}
      <MonthlyBackdrop />

      {/* Desktop / Landscape Tablet Sidebar (>= 1024px) */}
      <aside className="sticky top-0 z-20 hidden h-screen h-dvh w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-[var(--hairline)] bg-[var(--surface)]/80 px-4 pb-6 pt-[calc(env(safe-area-inset-top,0px)+28px)] backdrop-blur-xl lg:flex">
        <div>
          <div className="flex items-center justify-between px-2.5">
            <div className="flex items-center gap-3">
              <img
                src="/icons/icon.svg"
                alt="Lịch Việt Nam"
                className="h-9 w-9 rounded-[11px] shadow-xs"
              />
              <div>
                <div className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">
                  Lịch Việt
                </div>
                <div className="text-[11px] text-[var(--ink-3)]">Âm lịch &amp; Hoàng đạo</div>
              </div>
            </div>
          </div>

          {/* Spotlight Quick Search Trigger */}
          <button
            type="button"
            onClick={openSpotlight}
            className="mt-5 flex w-full items-center justify-between rounded-2xl bg-[var(--surface-muted)] px-3.5 py-2 text-xs text-[var(--ink-2)] transition hover:text-[var(--ink)]"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[var(--ink-3)]" />
              Tìm nhanh...
            </span>
            <kbd className="desktop-only-kbd rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-3)] ring-1 ring-[var(--hairline)]">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => openAddEventModal()}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Thêm sự kiện
          </button>

          <nav className="mt-5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-[13px] font-medium transition ${
                    active
                      ? 'bg-[var(--surface-muted)] font-semibold text-[var(--ink)]'
                      : 'text-[var(--ink-2)] hover:bg-[var(--surface-muted)]/60 hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 ${
                        active ? 'text-[var(--accent)]' : 'text-[var(--ink-3)]'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.id === 'events' && events.length > 0 && (
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--accent)]">
                      {events.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center justify-between rounded-2xl bg-[var(--surface-muted)]/80 px-3.5 py-2.5 text-xs font-medium text-[var(--ink-2)] transition hover:text-[var(--ink)]"
        >
          <span>{settings.theme === 'dark' ? 'Giao diện Tối' : 'Giao diện Sáng'}</span>
          {settings.theme === 'dark' ? (
            <Moon className="h-3.5 w-3.5 text-[var(--gold)]" />
          ) : (
            <Sun className="h-3.5 w-3.5 text-[var(--gold)]" />
          )}
        </button>
      </aside>

      {/* Mobile & Portrait Tablet Ultra-Clean Frosted Top Bar (< 1024px) */}
      <header className="mobile-topbar-safe sticky top-0 z-30 flex items-center justify-between bg-[var(--canvas)]/88 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
        <div className="flex items-center gap-2.5">
          <img src="/icons/icon.svg" alt="Lịch Việt" className="h-7 w-7 rounded-lg shadow-xs" />
          <span className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">
            Lịch Việt
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSpotlight}
            aria-label="Tìm kiếm nhanh"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] active:scale-90"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Đổi sáng tối"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] active:scale-90"
          >
            {settings.theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[var(--gold)]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => openAddEventModal()}
            aria-label="Thêm sự kiện"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-xs active:scale-90"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content — min-w-0 & overflow-x-clip prevent any horizontal overflow on iPad / Galaxy Tab without breaking sticky header/sidebar */}
      <main className="relative z-10 min-w-0 w-full flex-1 overflow-x-clip px-4 pb-32 pt-2 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8 xl:px-10">
        {activeTab === 'today' && <TodayView />}
        {activeTab === 'month' && <MonthView />}
        {activeTab === 'events' && <EventsView />}
        {activeTab === 'tools' && <ToolsView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Mobile & Portrait Tablet Liquid Glass Floating Dock with Sliding Active Pill (< 1024px) */}
      <div className="mobile-dock-safe pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 lg:hidden">
        <nav className="ios-glass pointer-events-auto relative mx-auto max-w-lg rounded-full p-1.5">
          {/* Smooth spring-sliding active pill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1.5 top-1.5 w-[calc((100%-12px)/5)] rounded-full bg-[var(--accent-soft)] shadow-2xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${activeTabIndex * 100}%)` }}
          />
          <div className="relative z-10 grid grid-cols-5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] transition-all duration-200 active:scale-92 ${
                    active
                      ? 'font-semibold text-[var(--accent)]'
                      : 'font-medium text-[var(--ink-3)] hover:text-[var(--ink-2)]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 transition-transform duration-200 ${
                      active ? 'scale-110' : ''
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Global v3.0 Modals */}
      <EventModal />
      <PrayerReaderModal />
      <FamilyQrModal />
      <SpotlightModal />
      <ShareCardModal />
      <UpdateModal />
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
