#!/usr/bin/env node
/**
 * Upload AppStoreAssets screenshots to App Store Connect.
 *
 * DESTRUCTIVE: replaces existing screenshots in the listing sets.
 * Do NOT run unless the user explicitly approved replacement.
 *
 * Usage:
 *   CONFIRM_REPLACE=YES node AppStoreAssets/Screenshots/upload-to-asc.cjs
 */
const path = require('path');
const fs = require('fs');
const { Auth, App } = require('/opt/homebrew/lib/node_modules/eas-cli/node_modules/@expo/apple-utils');

if (process.env.CONFIRM_REPLACE !== 'YES') {
  console.error('Refusing to run. Set CONFIRM_REPLACE=YES after explicit approval.');
  process.exit(1);
}

const ROOT = '/Users/shahabgeravesh/habla-app/AppStoreAssets/Screenshots';
const MAP = {
  APP_IPHONE_67: {
    // 1320×2868 also accepted under 6.9"; ASC set type used previously was APP_IPHONE_67
    // If Apple maps 6.9" separately, prefer creating APP_IPHONE_69 when available.
    dir: path.join(ROOT, 'iPhone'),
  },
  APP_IPAD_PRO_3GEN_129: {
    dir: path.join(ROOT, 'iPad'),
  },
};

(async () => {
  const restored = await Auth.tryRestoringAuthStateFromUserCredentialsAsync(
    { username: 'Shahabgeravesh@gmail.com', providerId: 127592642, teamId: 'K8ZK9C85FY' },
    {},
  );
  const ctx = restored.context;
  const app = await App.findAsync(ctx, { bundleId: 'com.habla.spanish' });
  const version = (await app.getAppStoreVersionsAsync())[0];
  const vEn = (await version.getLocalizationsAsync()).find((l) => l.attributes?.locale === 'en-US');

  const cookiePath = `/Users/shahabgeravesh/.app-store/auth/Shahabgeravesh@gmail.com/cookie`;
  const cookieData = fs.readFileSync(cookiePath, 'utf8');
  let cookieHeader = '';
  try {
    const parsed = JSON.parse(cookieData);
    const list = Array.isArray(parsed) ? parsed : parsed.cookies || parsed;
    if (Array.isArray(list)) cookieHeader = list.map((c) => `${c.key || c.name}=${c.value}`).join('; ');
  } catch {
    const matches = [...cookieData.matchAll(/(?:key|name):\s*['"]?([^'"\n]+)['"]?[\s\S]*?value:\s*['"]?([^'"\n]+)['"]?/g)];
    cookieHeader = matches.map((m) => `${m[1]}=${m[2]}`).join('; ');
  }

  async function irisGet(p) {
    const res = await fetch(`https://appstoreconnect.apple.com/iris/v1/${p}`, {
      headers: { Cookie: cookieHeader, Accept: 'application/vnd.api+json' },
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }
  async function irisDelete(p) {
    const res = await fetch(`https://appstoreconnect.apple.com/iris/v1/${p}`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader, Accept: 'application/vnd.api+json' },
    });
    if (!res.ok && res.status !== 204) throw new Error(await res.text());
  }

  const sets = await vEn.getAppScreenshotSetsAsync();
  for (const set of sets) {
    const type = set.attributes.screenshotDisplayType;
    const cfg = MAP[type];
    if (!cfg) {
      console.log('skip set', type);
      continue;
    }
    const existing = await irisGet(`appScreenshotSets/${set.id}/appScreenshots?limit=50`);
    for (const shot of existing.data || []) {
      await irisDelete(`appScreenshots/${shot.id}`);
      console.log('deleted', type, shot.id);
    }
    const files = fs.readdirSync(cfg.dir).filter((f) => f.endsWith('.png')).sort();
    for (const name of files) {
      const filePath = path.join(cfg.dir, name);
      const shot = await set.uploadScreenshot({ filePath, waitForProcessing: true });
      console.log('uploaded', type, name, shot.id);
    }
  }
  console.log('UPLOAD_DONE');
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
