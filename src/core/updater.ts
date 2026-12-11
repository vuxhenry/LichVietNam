/**
 * In-App Auto-Updater powered by GitHub Releases (vuxhenry/LichVietNam).
 * - Checks `https://api.github.com/repos/vuxhenry/LichVietNam/releases/latest` on startup & manually.
 * - Compares installed Android native versionName (via AppUpdaterPlugin) against latest GitHub Release tag.
 * - On Android: downloads LichVietNam.apk directly with live progress and launches Android Package Installer.
 * - On Web / iOS: displays update info and links directly to the GitHub Release page.
 */

import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export const APP_VERSION = '3.2.0';
export const GITHUB_REPO = 'vuxhenry/LichVietNam';
export const GITHUB_LATEST_RELEASE_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
export const GITHUB_RELEASES_PAGE = `https://github.com/${GITHUB_REPO}/releases`;

export interface DownloadProgressEvent {
  percent: number;
  downloadedBytes: number;
  totalBytes: number;
}

interface AppUpdaterPlugin {
  getAppVersion(): Promise<{ versionName: string; versionCode: number }>;
  canRequestPackageInstalls(): Promise<{ allowed: boolean }>;
  openInstallPermissionSettings(): Promise<{ opened: boolean }>;
  downloadAndInstall(options: {
    url: string;
    fileName?: string;
  }): Promise<{ status: 'installing' | 'permission_required'; filePath?: string }>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (event: DownloadProgressEvent) => void
  ): Promise<PluginListenerHandle>;
}

const AppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

export interface GithubReleaseInfo {
  version: string;
  tagName: string;
  title: string;
  notes: string;
  publishedAt: string;
  htmlUrl: string;
  apkUrl: string | null;
  apkName: string;
  apkSize: number;
}

export interface UpdateCheckResult {
  status: 'up_to_date' | 'update_available' | 'no_release' | 'error';
  currentVersion: string;
  latestVersion?: string;
  release?: GithubReleaseInfo;
  errorMessage?: string;
}

export function normalizeVersion(raw: string): string {
  return raw.trim().replace(/^v/i, '').split('-')[0] || '0.0.0';
}

/**
 * Semantic version comparator: returns 1 if a > b, -1 if a < b, 0 if equal.
 */
export function compareVersions(a: string, b: string): -1 | 0 | 1 {
  const pa = normalizeVersion(a)
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  const pb = normalizeVersion(b)
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

export function isNewerVersion(remoteVersion: string, currentVersion: string): boolean {
  return compareVersions(remoteVersion, currentVersion) > 0;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

interface RawGithubAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface RawGithubRelease {
  tag_name?: string;
  name?: string;
  body?: string;
  published_at?: string;
  html_url?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: RawGithubAsset[];
}

export function parseGithubRelease(data: unknown): GithubReleaseInfo | null {
  if (!data || typeof data !== 'object') return null;
  const rel = data as RawGithubRelease;
  if (!rel.tag_name) return null;

  const assets = Array.isArray(rel.assets) ? rel.assets : [];
  const apkAssets = assets.filter(
    (a) =>
      typeof a?.name === 'string' &&
      a.name.toLowerCase().endsWith('.apk') &&
      typeof a.browser_download_url === 'string'
  );

  // Prefer LichVietNam.apk if multiple APKs exist
  const preferredApk =
    apkAssets.find((a) => a.name!.toLowerCase() === 'lichvietnam.apk') ?? apkAssets[0];

  return {
    version: normalizeVersion(rel.tag_name),
    tagName: rel.tag_name,
    title: rel.name?.trim() || `Lịch Việt Nam ${rel.tag_name}`,
    notes: rel.body?.trim() || 'Cải tiến hiệu năng, sửa lỗi và nâng cao trải nghiệm.',
    publishedAt: rel.published_at || '',
    htmlUrl: rel.html_url || GITHUB_RELEASES_PAGE,
    apkUrl: preferredApk?.browser_download_url ?? null,
    apkName: preferredApk?.name ?? 'LichVietNam.apk',
    apkSize: preferredApk?.size ?? 0,
  };
}

export async function getInstalledAppVersion(): Promise<string> {
  if (Capacitor.getPlatform() === 'android') {
    try {
      const info = await AppUpdater.getAppVersion();
      if (info?.versionName) {
        return normalizeVersion(info.versionName);
      }
    } catch {
      // Fallback to bundled constant
    }
  }
  return APP_VERSION;
}

export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  const currentVersion = await getInstalledAppVersion();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (response.status === 404) {
      return { status: 'no_release', currentVersion };
    }
    if (!response.ok) {
      return {
        status: 'error',
        currentVersion,
        errorMessage: `Không thể kiểm tra cập nhật (HTTP ${response.status}).`,
      };
    }

    const json = await response.json();
    const release = parseGithubRelease(json);
    if (!release) {
      return { status: 'no_release', currentVersion };
    }

    if (isNewerVersion(release.version, currentVersion)) {
      return {
        status: 'update_available',
        currentVersion,
        latestVersion: release.version,
        release,
      };
    }

    return {
      status: 'up_to_date',
      currentVersion,
      latestVersion: release.version,
      release,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      status: 'error',
      currentVersion,
      errorMessage: isAbort
        ? 'Hết thời gian kết nối tới máy chủ cập nhật.'
        : 'Không có kết nối mạng để kiểm tra cập nhật.',
    };
  }
}

export async function canInstallUnknownApps(): Promise<boolean> {
  if (Capacitor.getPlatform() !== 'android') return false;
  try {
    const res = await AppUpdater.canRequestPackageInstalls();
    return Boolean(res?.allowed);
  } catch {
    return false;
  }
}

export async function downloadAndInstallApk(
  release: GithubReleaseInfo,
  onProgress?: (event: DownloadProgressEvent) => void
): Promise<{ status: 'installing' | 'permission_required' | 'opened_browser'; message: string }> {
  const targetUrl = release.apkUrl || release.htmlUrl;

  if (Capacitor.getPlatform() !== 'android') {
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    return {
      status: 'opened_browser',
      message: 'Đã mở trang tải bản cập nhật mới nhất trên GitHub.',
    };
  }

  if (!release.apkUrl) {
    window.open(release.htmlUrl, '_blank', 'noopener,noreferrer');
    return {
      status: 'opened_browser',
      message: 'Bản phát hành chưa đính kèm tệp APK. Đã mở trang GitHub Releases.',
    };
  }

  let listener: PluginListenerHandle | null = null;
  try {
    if (onProgress) {
      listener = await AppUpdater.addListener('downloadProgress', onProgress);
    }

    const res = await AppUpdater.downloadAndInstall({
      url: release.apkUrl,
      fileName: release.apkName || 'LichVietNam.apk',
    });

    if (res.status === 'permission_required') {
      return {
        status: 'permission_required',
        message:
          'Vui lòng bật "Cho phép cài đặt từ nguồn này" cho Lịch Việt Nam rồi quay lại ứng dụng để tự động cài đặt.',
      };
    }

    return {
      status: 'installing',
      message: 'Đã tải xong bản cập nhật! Hãy bấm "Cập nhật" trên hộp thoại hệ thống.',
    };
  } finally {
    if (listener) {
      await listener.remove().catch(() => {});
    }
  }
}
