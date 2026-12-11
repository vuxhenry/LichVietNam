import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import {
  getDayInfo,
  getTodaySolar,
  shiftSolarDate,
  type DayInfo,
  type SolarDate,
} from '../core/lunar/calendar';
import { createSampleEvents, decodeFamilyShareCode } from '../core/events/engine';
import type { CalendarEvent } from '../core/events/types';
import type { PrayerHostProfile } from '../core/prayers/prayers';
import {
  registerNotificationTapListener,
  requestExactAlarmPermission,
  sendTestNotification,
  syncEventNotifications,
  type NotificationSyncResult,
} from '../core/notifications';
import {
  APP_VERSION,
  canInstallUnknownApps,
  checkForAppUpdate,
  downloadAndInstallApk,
  getInstalledAppVersion,
  type DownloadProgressEvent,
  type GithubReleaseInfo,
} from '../core/updater';
import { getColorThemeMeta, type ColorThemeId } from '../core/themes/colorThemes';
import { usePortraitLock } from '../hooks/usePortraitLock';

export type AppTab = 'today' | 'month' | 'events' | 'tools' | 'settings';

interface EventModalState {
  isOpen: boolean;
  editingEvent?: CalendarEvent;
  defaultDate?: SolarDate;
}

export interface PrayerModalState {
  isOpen: boolean;
  templateId: string;
  dayInfo?: DayInfo;
  event?: CalendarEvent;
  yearsElapsed?: number;
}

interface QrModalState {
  isOpen: boolean;
  initialTab: 'share' | 'import';
  prefilledCode?: string;
}

export interface ShareCardModalState {
  isOpen: boolean;
  mode: 'daily' | 'memorial';
  dayInfo?: DayInfo;
  event?: CalendarEvent;
  yearsElapsed?: number;
}

export interface AppUpdateState {
  phase:
    | 'idle'
    | 'checking'
    | 'available'
    | 'downloading'
    | 'installing'
    | 'permission_required'
    | 'up_to_date'
    | 'error';
  currentVersion: string;
  release: GithubReleaseInfo | null;
  progress: DownloadProgressEvent | null;
  message: string;
  modalOpen: boolean;
}

interface AppSettings {
  theme: 'light' | 'dark';
  colorTheme: ColorThemeId;
  showHoangDaoDots: boolean;
  mondayFirst: boolean;
  largeText: boolean;
  showMonthlyArt: boolean;
  notificationsEnabled: boolean;
  reminderTime: string;
  autoCheckUpdates: boolean;
}

interface AppContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectedDate: SolarDate;
  setSelectedDate: (date: SolarDate) => void;
  displayMonth: number;
  setDisplayMonth: (month: number) => void;
  jumpToDate: (date: SolarDate, switchTab?: AppTab) => void;
  events: CalendarEvent[];
  addEvent: (input: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => CalendarEvent;
  updateEvent: (id: string, input: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteEvent: (id: string) => void;
  toggleEventChecklistItem: (eventId: string, itemId: string) => void;
  resetEventChecklist: (eventId: string) => void;
  importEvents: (incoming: CalendarEvent[], mode: 'merge' | 'replace') => number;
  loadSampleEvents: () => void;
  clearAllEvents: () => void;
  settings: AppSettings;
  toggleTheme: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  notificationSync: NotificationSyncResult;
  toggleNotifications: (enabled: boolean) => Promise<NotificationSyncResult>;
  triggerTestNotification: () => Promise<{ ok: boolean; message: string }>;
  openExactAlarmSettings: () => Promise<NotificationSyncResult>;
  appUpdate: AppUpdateState;
  checkForUpdates: (options?: { manual?: boolean; autoDownload?: boolean }) => Promise<void>;
  startInstallUpdate: (releaseOverride?: GithubReleaseInfo) => Promise<void>;
  closeUpdateModal: () => void;
  prayerHost: PrayerHostProfile;
  updatePrayerHost: (patch: Partial<PrayerHostProfile>) => void;
  eventModal: EventModalState;
  openAddEventModal: (defaultDate?: SolarDate) => void;
  openEditEventModal: (event: CalendarEvent) => void;
  closeEventModal: () => void;
  prayerModal: PrayerModalState;
  openPrayerModal: (params?: {
    templateId?: string;
    dayInfo?: DayInfo;
    event?: CalendarEvent;
    yearsElapsed?: number;
  }) => void;
  closePrayerModal: () => void;
  qrModal: QrModalState;
  openQrModal: (tab?: 'share' | 'import', prefilledCode?: string) => void;
  closeQrModal: () => void;
  spotlightOpen: boolean;
  openSpotlight: () => void;
  closeSpotlight: () => void;
  shareCardModal: ShareCardModalState;
  openDailyShareCard: (dayInfo: DayInfo) => void;
  openMemorialShareCard: (event: CalendarEvent, dayInfo: DayInfo, yearsElapsed?: number) => void;
  closeShareCardModal: () => void;
  triggerHaptic: () => void;
}

const EVENTS_KEY = 'lich_viet_nam_events_v1';
const SETTINGS_KEY = 'lich_viet_nam_settings_v1';
const HOST_KEY = 'lich_viet_nam_prayer_host_v2';

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialEvents(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (raw === null) {
      const samples = createSampleEvents();
      localStorage.setItem(EVENTS_KEY, JSON.stringify(samples));
      return samples;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CalendarEvent[]) : [];
  } catch {
    return [];
  }
}

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      const validThemes: ColorThemeId[] = ['son_mai', 'ngoc_bich', 'lam_cham', 'tram_huong'];
      const colorTheme: ColorThemeId =
        parsed.colorTheme && validThemes.includes(parsed.colorTheme)
          ? parsed.colorTheme
          : 'son_mai';
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        colorTheme,
        showHoangDaoDots: parsed.showHoangDaoDots ?? true,
        mondayFirst: parsed.mondayFirst ?? true,
        largeText: parsed.largeText ?? false,
        showMonthlyArt: parsed.showMonthlyArt ?? true,
        notificationsEnabled: parsed.notificationsEnabled ?? true,
        reminderTime: parsed.reminderTime ?? '08:00',
        autoCheckUpdates: parsed.autoCheckUpdates ?? true,
      };
    }
  } catch {
    // Ignore
  }
  return {
    theme: 'light',
    colorTheme: 'son_mai',
    showHoangDaoDots: true,
    mondayFirst: true,
    largeText: false,
    showMonthlyArt: true,
    notificationsEnabled: true,
    reminderTime: '08:00',
    autoCheckUpdates: true,
  };
}

function loadInitialHost(): PrayerHostProfile {
  try {
    const raw = localStorage.getItem(HOST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PrayerHostProfile>;
      return {
        hostName: parsed.hostName ?? '',
        address: parsed.address ?? '',
      };
    }
  } catch {
    // Ignore
  }
  return { hostName: '', address: '' };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [selectedDate, setSelectedDate] = useState<SolarDate>(() => getTodaySolar());
  const [displayMonth, setDisplayMonth] = useState<number>(() => getTodaySolar().month);
  const [events, setEvents] = useState<CalendarEvent[]>(loadInitialEvents);
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [prayerHost, setPrayerHost] = useState<PrayerHostProfile>(loadInitialHost);
  const [eventModal, setEventModal] = useState<EventModalState>({ isOpen: false });
  const [prayerModal, setPrayerModal] = useState<PrayerModalState>({
    isOpen: false,
    templateId: 'ngay_gio',
  });
  const [qrModal, setQrModal] = useState<QrModalState>({
    isOpen: false,
    initialTab: 'share',
  });
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [shareCardModal, setShareCardModal] = useState<ShareCardModalState>({
    isOpen: false,
    mode: 'daily',
  });
  const [notificationSync, setNotificationSync] = useState<NotificationSyncResult>(() => ({
    scheduled: 0,
    permission: 'prompt',
    exactAlarm: 'unsupported',
    platform: Capacitor.getPlatform() as 'android' | 'ios' | 'web',
  }));
  const [appUpdate, setAppUpdate] = useState<AppUpdateState>({
    phase: 'idle',
    currentVersion: APP_VERSION,
    release: null,
    progress: null,
    message: '',
    modalOpen: false,
  });

  // Load installed native app version once on mount
  useEffect(() => {
    void getInstalledAppVersion().then((ver) => {
      setAppUpdate((prev) => ({ ...prev, currentVersion: ver }));
    });
  }, []);

  // Lock screen orientation to portrait on mobile/touch devices
  usePortraitLock();

  // Tapping a native mobile notification jumps directly to that event's date
  useEffect(() => {
    return registerNotificationTapListener((solar) => {
      setSelectedDate(solar);
      setActiveTab('today');
    });
  }, []);

  // Keep displayMonth synced whenever selectedDate changes
  useEffect(() => {
    setDisplayMonth(selectedDate.month);
  }, [selectedDate.month]);

  // Auto-detect incoming Family Share link (#share=LV2:...)
  useEffect(() => {
    try {
      const hash = window.location.hash;
      if (hash && hash.includes('share=LV2:')) {
        const decoded = decodeFamilyShareCode(hash);
        if (decoded.length > 0) {
          setQrModal({ isOpen: true, initialTab: 'import', prefilledCode: hash });
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    } catch {
      // Ignore
    }
  }, [events]);

  // Sync local push reminders whenever events or notification preferences change
  useEffect(() => {
    let cancelled = false;
    const runSync = (askPermission: boolean) => {
      void syncEventNotifications(events, {
        enabled: settings.notificationsEnabled,
        reminderTime: settings.reminderTime,
        askPermission,
      }).then((res) => {
        if (!cancelled) setNotificationSync(res);
      });
    };

    runSync(Capacitor.isNativePlatform() && settings.notificationsEnabled);

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        runSync(false);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [events, settings.notificationsEnabled, settings.reminderTime]);

  useEffect(() => {
    try {
      localStorage.setItem(HOST_KEY, JSON.stringify(prayerHost));
    } catch {
      // Ignore
    }
  }, [prayerHost]);

  // Persist & apply theme + Large Text mode + StatusBar
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore
    }
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.classList.toggle('large-text', settings.largeText);
    root.setAttribute('data-color-theme', settings.colorTheme);
    if (Capacitor.isNativePlatform()) {
      const palette = getColorThemeMeta(settings.colorTheme);
      void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      void StatusBar.setStyle({
        style: settings.theme === 'dark' ? Style.Dark : Style.Light,
      }).catch(() => {});
      void StatusBar.setBackgroundColor({
        color: settings.theme === 'dark' ? palette.statusBarDark : palette.statusBarLight,
      }).catch(() => {});
    }
  }, [settings]);

  // v3.0 Desktop Keyboard Shortcuts (Ctrl+K / / Spotlight, ← → shift day, T Today, N New Event)
  useEffect(() => {
    const anyModalOpen =
      eventModal.isOpen ||
      prayerModal.isOpen ||
      qrModal.isOpen ||
      spotlightOpen ||
      shareCardModal.isOpen;

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((v) => !v);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping || anyModalOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        setSpotlightOpen(true);
      } else if (e.key === 'ArrowLeft' && (activeTab === 'today' || activeTab === 'month')) {
        e.preventDefault();
        setSelectedDate((prev) => shiftSolarDate(prev, -1));
      } else if (e.key === 'ArrowRight' && (activeTab === 'today' || activeTab === 'month')) {
        e.preventDefault();
        setSelectedDate((prev) => shiftSolarDate(prev, 1));
      } else if (e.key.toLowerCase() === 't') {
        setSelectedDate(getTodaySolar());
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEventModal({ isOpen: true, defaultDate: selectedDate });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    eventModal.isOpen,
    prayerModal.isOpen,
    qrModal.isOpen,
    spotlightOpen,
    shareCardModal.isOpen,
    selectedDate,
  ]);

  const triggerHaptic = useCallback(() => {
    if (Capacitor.isNativePlatform()) {
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    }
  }, []);

  const jumpToDate = useCallback((date: SolarDate, switchTab?: AppTab) => {
    setSelectedDate(date);
    if (switchTab) setActiveTab(switchTab);
  }, []);

  const addEvent = useCallback(
    (input: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>): CalendarEvent => {
      const now = new Date().toISOString();
      const created: CalendarEvent = {
        ...input,
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `ev-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
      };
      setEvents((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateEvent = useCallback(
    (id: string, input: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      setEvents((prev) =>
        prev.map((ev) => (ev.id === id ? { ...ev, ...input, updatedAt: now } : ev))
      );
    },
    []
  );

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
  }, []);

  const toggleEventChecklistItem = useCallback((eventId: string, itemId: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId || !ev.checklist) return ev;
        return {
          ...ev,
          updatedAt: new Date().toISOString(),
          checklist: ev.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
        };
      })
    );
  }, []);

  const resetEventChecklist = useCallback((eventId: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId || !ev.checklist) return ev;
        return {
          ...ev,
          updatedAt: new Date().toISOString(),
          checklist: ev.checklist.map((c) => ({ ...c, done: false })),
        };
      })
    );
  }, []);

  const importEvents = useCallback((incoming: CalendarEvent[], mode: 'merge' | 'replace'): number => {
    if (mode === 'replace') {
      setEvents(incoming);
      return incoming.length;
    }
    let addedCount = 0;
    setEvents((prev) => {
      const bySignature = new Map(
        prev.map((e) => [`${e.title.toLowerCase()}|${e.calendarType}|${e.day}|${e.month}`, e])
      );
      for (const item of incoming) {
        const sig = `${item.title.toLowerCase()}|${item.calendarType}|${item.day}|${item.month}`;
        if (!bySignature.has(sig)) addedCount++;
        bySignature.set(sig, item);
      }
      return Array.from(bySignature.values());
    });
    return addedCount > 0 ? addedCount : incoming.length;
  }, []);

  const loadSampleEvents = useCallback(() => {
    const samples = createSampleEvents();
    setEvents((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const toAdd = samples.filter((s) => !existingIds.has(s.id));
      return [...toAdd, ...prev];
    });
  }, []);

  const clearAllEvents = useCallback(() => {
    setEvents([]);
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleNotifications = useCallback(
    async (enabled: boolean): Promise<NotificationSyncResult> => {
      setSettings((prev) => ({ ...prev, notificationsEnabled: enabled }));
      const res = await syncEventNotifications(events, {
        enabled,
        reminderTime: settings.reminderTime,
        askPermission: enabled,
      });
      setNotificationSync(res);
      return res;
    },
    [events, settings.reminderTime]
  );

  const triggerTestNotification = useCallback(async () => {
    const res = await sendTestNotification();
    if (res.ok) {
      const synced = await syncEventNotifications(events, {
        enabled: settings.notificationsEnabled,
        reminderTime: settings.reminderTime,
        askPermission: false,
      });
      setNotificationSync(synced);
    }
    return res;
  }, [events, settings.notificationsEnabled, settings.reminderTime]);

  const openExactAlarmSettings = useCallback(async (): Promise<NotificationSyncResult> => {
    await requestExactAlarmPermission();
    const synced = await syncEventNotifications(events, {
      enabled: settings.notificationsEnabled,
      reminderTime: settings.reminderTime,
      askPermission: false,
    });
    setNotificationSync(synced);
    return synced;
  }, [events, settings.notificationsEnabled, settings.reminderTime]);

  const startInstallUpdate = useCallback(
    async (releaseOverride?: GithubReleaseInfo) => {
      const target = releaseOverride ?? appUpdate.release;
      if (!target) return;

      setAppUpdate((prev) => ({
        ...prev,
        release: target,
        modalOpen: true,
        phase: Capacitor.getPlatform() === 'android' ? 'downloading' : 'available',
        progress: { percent: 0, downloadedBytes: 0, totalBytes: target.apkSize },
        message: '',
      }));

      try {
        const res = await downloadAndInstallApk(target, (progress) => {
          setAppUpdate((prev) => ({
            ...prev,
            phase: 'downloading',
            progress,
          }));
        });

        setAppUpdate((prev) => ({
          ...prev,
          phase:
            res.status === 'permission_required'
              ? 'permission_required'
              : res.status === 'installing'
                ? 'installing'
                : 'available',
          message: res.message,
        }));
      } catch (err) {
        setAppUpdate((prev) => ({
          ...prev,
          phase: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Không thể tải bản cập nhật. Vui lòng thử lại sau.',
        }));
      }
    },
    [appUpdate.release]
  );

  const checkForUpdates = useCallback(
    async (options?: { manual?: boolean; autoDownload?: boolean }) => {
      const manual = options?.manual ?? false;
      const autoDownload = options?.autoDownload ?? false;

      setAppUpdate((prev) => ({
        ...prev,
        phase: 'checking',
        message: manual ? 'Đang kiểm tra bản cập nhật mới trên GitHub...' : prev.message,
      }));

      const res = await checkForAppUpdate();

      if (res.status === 'update_available' && res.release) {
        setAppUpdate({
          phase: 'available',
          currentVersion: res.currentVersion,
          release: res.release,
          progress: null,
          message: `Đã có phiên bản mới v${res.release.version}!`,
          modalOpen: true,
        });

        // On Android, automatically download & launch installer when enabled on startup
        if (autoDownload && Capacitor.getPlatform() === 'android' && res.release.apkUrl) {
          void startInstallUpdate(res.release);
        }
        return;
      }

      if (res.status === 'up_to_date') {
        setAppUpdate((prev) => ({
          ...prev,
          phase: 'up_to_date',
          currentVersion: res.currentVersion,
          release: res.release ?? prev.release,
          message: `Bạn đang dùng phiên bản mới nhất (v${res.currentVersion}).`,
        }));
        return;
      }

      if (res.status === 'no_release') {
        setAppUpdate((prev) => ({
          ...prev,
          phase: 'up_to_date',
          currentVersion: res.currentVersion,
          message: manual
            ? `Đang dùng v${res.currentVersion} (chưa có bản phát hành mới hơn trên GitHub).`
            : '',
        }));
        return;
      }

      setAppUpdate((prev) => ({
        ...prev,
        phase: manual ? 'error' : 'idle',
        currentVersion: res.currentVersion,
        message: manual ? res.errorMessage || 'Không thể kiểm tra cập nhật lúc này.' : '',
      }));
    },
    [startInstallUpdate]
  );

  const closeUpdateModal = useCallback(() => {
    setAppUpdate((prev) => ({ ...prev, modalOpen: false }));
  }, []);

  // Automatically check for new GitHub Release on app startup (and auto-download on Android)
  useEffect(() => {
    if (!settings.autoCheckUpdates) return;
    const timer = setTimeout(() => {
      void checkForUpdates({
        manual: false,
        autoDownload: Capacitor.getPlatform() === 'android',
      });
    }, 1500);
    return () => clearTimeout(timer);
    // Run once on startup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-resume APK download & install when user returns from Android "Install Unknown Apps" settings
  useEffect(() => {
    if (appUpdate.phase !== 'permission_required' || !appUpdate.release) return;
    const pendingRelease = appUpdate.release;
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void canInstallUnknownApps().then((allowed) => {
          if (allowed) {
            void startInstallUpdate(pendingRelease);
          }
        });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [appUpdate.phase, appUpdate.release, startInstallUpdate]);

  const updatePrayerHost = useCallback((patch: Partial<PrayerHostProfile>) => {
    setPrayerHost((prev) => ({ ...prev, ...patch }));
  }, []);

  const openAddEventModal = useCallback(
    (defaultDate?: SolarDate) => {
      setEventModal({ isOpen: true, defaultDate: defaultDate ?? selectedDate });
    },
    [selectedDate]
  );

  const openEditEventModal = useCallback((event: CalendarEvent) => {
    setEventModal({ isOpen: true, editingEvent: event });
  }, []);

  const closeEventModal = useCallback(() => {
    setEventModal({ isOpen: false });
  }, []);

  const openPrayerModal = useCallback(
    (params?: {
      templateId?: string;
      dayInfo?: DayInfo;
      event?: CalendarEvent;
      yearsElapsed?: number;
    }) => {
      const fallbackDay = getDayInfo(selectedDate.day, selectedDate.month, selectedDate.year);
      setPrayerModal({
        isOpen: true,
        templateId: params?.templateId ?? 'ngay_gio',
        dayInfo: params?.dayInfo ?? fallbackDay,
        event: params?.event,
        yearsElapsed: params?.yearsElapsed,
      });
    },
    [selectedDate]
  );

  const closePrayerModal = useCallback(() => {
    setPrayerModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const openQrModal = useCallback((tab: 'share' | 'import' = 'share', prefilledCode?: string) => {
    setQrModal({ isOpen: true, initialTab: tab, prefilledCode });
  }, []);

  const closeQrModal = useCallback(() => {
    setQrModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const openSpotlight = useCallback(() => setSpotlightOpen(true), []);
  const closeSpotlight = useCallback(() => setSpotlightOpen(false), []);

  const openDailyShareCard = useCallback((dayInfo: DayInfo) => {
    setShareCardModal({ isOpen: true, mode: 'daily', dayInfo });
  }, []);

  const openMemorialShareCard = useCallback(
    (event: CalendarEvent, dayInfo: DayInfo, yearsElapsed?: number) => {
      setShareCardModal({ isOpen: true, mode: 'memorial', event, dayInfo, yearsElapsed });
    },
    []
  );

  const closeShareCardModal = useCallback(() => {
    setShareCardModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      selectedDate,
      setSelectedDate,
      displayMonth,
      setDisplayMonth,
      jumpToDate,
      events,
      addEvent,
      updateEvent,
      deleteEvent,
      toggleEventChecklistItem,
      resetEventChecklist,
      importEvents,
      loadSampleEvents,
      clearAllEvents,
      settings,
      toggleTheme,
      updateSettings,
      notificationSync,
      toggleNotifications,
      triggerTestNotification,
      openExactAlarmSettings,
      appUpdate,
      checkForUpdates,
      startInstallUpdate,
      closeUpdateModal,
      prayerHost,
      updatePrayerHost,
      eventModal,
      openAddEventModal,
      openEditEventModal,
      closeEventModal,
      prayerModal,
      openPrayerModal,
      closePrayerModal,
      qrModal,
      openQrModal,
      closeQrModal,
      spotlightOpen,
      openSpotlight,
      closeSpotlight,
      shareCardModal,
      openDailyShareCard,
      openMemorialShareCard,
      closeShareCardModal,
      triggerHaptic,
    }),
    [
      activeTab,
      selectedDate,
      displayMonth,
      jumpToDate,
      events,
      addEvent,
      updateEvent,
      deleteEvent,
      toggleEventChecklistItem,
      resetEventChecklist,
      importEvents,
      loadSampleEvents,
      clearAllEvents,
      settings,
      toggleTheme,
      updateSettings,
      notificationSync,
      toggleNotifications,
      triggerTestNotification,
      openExactAlarmSettings,
      appUpdate,
      checkForUpdates,
      startInstallUpdate,
      closeUpdateModal,
      prayerHost,
      updatePrayerHost,
      eventModal,
      openAddEventModal,
      openEditEventModal,
      closeEventModal,
      prayerModal,
      openPrayerModal,
      closePrayerModal,
      qrModal,
      openQrModal,
      closeQrModal,
      spotlightOpen,
      openSpotlight,
      closeSpotlight,
      shareCardModal,
      openDailyShareCard,
      openMemorialShareCard,
      closeShareCardModal,
      triggerHaptic,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
