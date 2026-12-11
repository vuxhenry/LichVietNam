#!/usr/bin/env node
/**
 * Build signed Android Release APK (LichVietNam.apk) and publish it to GitHub Releases.
 *
 * Usage:
 *   npm run release:apk                         # Build tests + web + APK and upload to GitHub Releases
 *   npm run release:upload                      # Upload existing release/LichVietNam.apk without rebuilding
 *   node scripts/publish-release.mjs --notes "Ghi chú phát hành..."
 *
 * Auth:
 *   Uses GITHUB_TOKEN / GH_TOKEN env var if set, otherwise reads the saved GitHub token
 *   automatically from Git Credential Manager (`git credential fill`).
 */

import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REPO = 'vuxhenry/LichVietNam';
const APK_NAME = 'LichVietNam.apk';
const GRADLE_APK_PATH = path.join(ROOT, 'android', 'app', 'build', 'outputs', 'apk', 'release', APK_NAME);
const RELEASE_APK_PATH = path.join(ROOT, 'release', APK_NAME);

const args = process.argv.slice(2);
const skipBuild = args.includes('--skip-build');
const notesIdx = args.indexOf('--notes');
const customNotes = notesIdx >= 0 && args[notesIdx + 1] ? args[notesIdx + 1] : null;

function readPackageVersion() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  return String(pkg.version).trim();
}

function findJdk21Home() {
  if (process.env.JAVA_HOME && fs.existsSync(path.join(process.env.JAVA_HOME, 'bin', 'java.exe'))) {
    try {
      const out = execSync(`"${path.join(process.env.JAVA_HOME, 'bin', 'java.exe')}" -version 2>&1`, {
        encoding: 'utf8',
      });
      if (/version "21\./.test(out) || /version "17\./.test(out)) {
        return process.env.JAVA_HOME;
      }
    } catch {
      // Fall through to search ~/.jdks
    }
  }
  const jdksDir = path.join(os.homedir(), '.jdks');
  if (fs.existsSync(jdksDir)) {
    const entries = fs.readdirSync(jdksDir).filter((d) => d.startsWith('jdk-21'));
    if (entries.length > 0) {
      return path.join(jdksDir, entries[0]);
    }
  }
  return process.env.JAVA_HOME || '';
}

function findAndroidHome() {
  if (process.env.ANDROID_HOME && fs.existsSync(process.env.ANDROID_HOME)) {
    return process.env.ANDROID_HOME;
  }
  const winDefault = path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
  if (fs.existsSync(winDefault)) return winDefault;
  const macDefault = path.join(os.homedir(), 'Library', 'Android', 'sdk');
  if (fs.existsSync(macDefault)) return macDefault;
  return '';
}

function runStep(cmd, cwd = ROOT, extraEnv = {}) {
  console.log(`\n▶ ${cmd}`);
  const result = spawnSync(cmd, {
    cwd,
    shell: true,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  });
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${cmd}`);
  }
}

function getGithubToken() {
  const fromEnv = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();

  const res = spawnSync('git', ['credential', 'fill'], {
    input: 'protocol=https\nhost=github.com\n\n',
    encoding: 'utf8',
    cwd: ROOT,
  });
  if (res.status === 0 && res.stdout) {
    for (const line of res.stdout.split(/\r?\n/)) {
      if (line.startsWith('password=')) {
        const token = line.slice('password='.length).trim();
        if (token) return token;
      }
    }
  }
  throw new Error(
    'Không tìm thấy GitHub token. Hãy thiết lập biến môi trường GITHUB_TOKEN hoặc đăng nhập git credential manager.'
  );
}

async function githubFetch(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'LichVietNam-Release-Publisher',
      ...(options.headers || {}),
    },
  });
  return res;
}

async function ensureRelease(token, tagName, title, body) {
  const getRes = await githubFetch(
    `https://api.github.com/repos/${REPO}/releases/tags/${encodeURIComponent(tagName)}`,
    token
  );
  if (getRes.ok) {
    const existing = await getRes.json();
    console.log(`ℹ Release ${tagName} đã tồn tại — đang cập nhật thông tin & APK...`);
    const patchRes = await githubFetch(
      `https://api.github.com/repos/${REPO}/releases/${existing.id}`,
      token,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: title, body, draft: false, prerelease: false }),
      }
    );
    if (!patchRes.ok) {
      throw new Error(`Cập nhật release thất bại: HTTP ${patchRes.status} ${await patchRes.text()}`);
    }
    return await patchRes.json();
  }

  console.log(`▶ Đang tạo GitHub Release ${tagName}...`);
  const createRes = await githubFetch(`https://api.github.com/repos/${REPO}/releases`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tag_name: tagName,
      target_commitish: 'main',
      name: title,
      body,
      draft: false,
      prerelease: false,
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Tạo release thất bại: HTTP ${createRes.status} ${await createRes.text()}`);
  }
  return await createRes.json();
}

async function uploadApkAsset(token, release, apkPath) {
  const existingAssets = Array.isArray(release.assets) ? release.assets : [];
  for (const asset of existingAssets) {
    if (asset.name === APK_NAME) {
      console.log(`▶ Xóa tệp ${APK_NAME} cũ trên release ${release.tag_name}...`);
      const delRes = await githubFetch(
        `https://api.github.com/repos/${REPO}/releases/assets/${asset.id}`,
        token,
        { method: 'DELETE' }
      );
      if (!delRes.ok) {
        throw new Error(`Không thể xóa asset cũ: HTTP ${delRes.status}`);
      }
    }
  }

  const apkBuffer = fs.readFileSync(apkPath);
  const uploadBase = String(release.upload_url).replace(/\{.*$/, '');
  const uploadUrl = `${uploadBase}?name=${encodeURIComponent(APK_NAME)}`;

  console.log(`▶ Đang tải ${APK_NAME} (${(apkBuffer.length / (1024 * 1024)).toFixed(2)} MB) lên GitHub...`);
  const upRes = await githubFetch(uploadUrl, token, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Length': String(apkBuffer.length),
    },
    body: apkBuffer,
  });

  if (!upRes.ok) {
    throw new Error(`Upload APK thất bại: HTTP ${upRes.status} ${await upRes.text()}`);
  }
  return await upRes.json();
}

async function main() {
  const version = readPackageVersion();
  const tagName = `v${version}`;
  const title = `Lịch Việt Nam ${tagName}`;
  const body =
    customNotes ||
    [
      `### Lịch Việt Nam ${tagName}`,
      '- Tự động kiểm tra bản cập nhật mới mỗi khi khởi động, tự tải và mở cài đặt APK trên Android.',
      '- Nhắc nhở sự kiện đúng giờ xác định theo số ngày trước & nhắc hằng ngày cho đến ngày diễn ra.',
      '- Sửa hiển thị tên tháng 11, tháng 12 Âm lịch rõ ràng trên tờ lịch ngày.',
      '- Khóa hướng màn hình dọc trên thiết bị di động.',
    ].join('\n');

  if (!skipBuild) {
    runStep('npm test');
    runStep('npm run build');
    runStep('npx cap sync android');

    const javaHome = findJdk21Home();
    const androidHome = findAndroidHome();
    const gradlew = process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew';
    runStep(`${gradlew} assembleRelease --no-daemon`, path.join(ROOT, 'android'), {
      ...(javaHome ? { JAVA_HOME: javaHome } : {}),
      ...(androidHome ? { ANDROID_HOME: androidHome } : {}),
    });

    if (!fs.existsSync(GRADLE_APK_PATH)) {
      throw new Error(`Không tìm thấy file APK sau khi build: ${GRADLE_APK_PATH}`);
    }
    fs.mkdirSync(path.dirname(RELEASE_APK_PATH), { recursive: true });
    fs.copyFileSync(GRADLE_APK_PATH, RELEASE_APK_PATH);
    console.log(`✔ Đã sao chép APK sang ${RELEASE_APK_PATH}`);
  }

  if (!fs.existsSync(RELEASE_APK_PATH)) {
    throw new Error(`Không tìm thấy file ${RELEASE_APK_PATH}. Hãy chạy không có --skip-build.`);
  }

  const token = getGithubToken();
  const release = await ensureRelease(token, tagName, title, body);
  const asset = await uploadApkAsset(token, release, RELEASE_APK_PATH);

  console.log('\n✅ PHÁT HÀNH THÀNH CÔNG!');
  console.log(`• Release:  ${release.html_url}`);
  console.log(`• Tải APK:  ${asset.browser_download_url}`);
  console.log(`• Dung lượng: ${(asset.size / (1024 * 1024)).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error('\n❌ Lỗi phát hành:', err.message || err);
  process.exit(1);
});
