import { describe, expect, it } from 'vitest';
import {
  compareVersions,
  formatBytes,
  isNewerVersion,
  normalizeVersion,
  parseGithubRelease,
} from './updater';

describe('GitHub Releases Auto-Updater', () => {
  it('normalizes and compares semantic versions accurately', () => {
    expect(normalizeVersion('v3.1.0')).toBe('3.1.0');
    expect(normalizeVersion('3.2.1-beta')).toBe('3.2.1');

    expect(compareVersions('3.1.0', '3.0.0')).toBe(1);
    expect(compareVersions('3.10.0', '3.2.0')).toBe(1);
    expect(compareVersions('3.1.0', 'v3.1.0')).toBe(0);
    expect(compareVersions('2.9.9', '3.0.0')).toBe(-1);

    expect(isNewerVersion('v3.2.0', '3.1.0')).toBe(true);
    expect(isNewerVersion('v3.1.0', '3.1.0')).toBe(false);
    expect(isNewerVersion('v3.0.9', '3.1.0')).toBe(false);
  });

  it('parses GitHub release JSON and prioritizes LichVietNam.apk asset', () => {
    const parsed = parseGithubRelease({
      tag_name: 'v3.2.0',
      name: 'Lịch Việt Nam v3.2.0',
      body: '- Tự động cập nhật\n- Sửa lỗi thông báo',
      published_at: '2026-12-11T08:00:00Z',
      html_url: 'https://github.com/vuxhenry/LichVietNam/releases/tag/v3.2.0',
      assets: [
        {
          name: 'checksums.txt',
          browser_download_url: 'https://github.com/vuxhenry/LichVietNam/releases/download/v3.2.0/checksums.txt',
          size: 128,
        },
        {
          name: 'LichVietNam-debug.apk',
          browser_download_url: 'https://github.com/vuxhenry/LichVietNam/releases/download/v3.2.0/LichVietNam-debug.apk',
          size: 8_000_000,
        },
        {
          name: 'LichVietNam.apk',
          browser_download_url: 'https://github.com/vuxhenry/LichVietNam/releases/download/v3.2.0/LichVietNam.apk',
          size: 7_820_000,
        },
      ],
    });

    expect(parsed).not.toBeNull();
    expect(parsed!.version).toBe('3.2.0');
    expect(parsed!.apkName).toBe('LichVietNam.apk');
    expect(parsed!.apkUrl).toContain('LichVietNam.apk');
    expect(formatBytes(parsed!.apkSize)).toBe('7.5 MB');
  });
});
