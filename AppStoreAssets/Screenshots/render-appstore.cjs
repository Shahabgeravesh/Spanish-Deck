#!/usr/bin/env node
/**
 * Spanish Deck — App Store marketing screenshot compositor
 *
 * Primary sizes (Apple App Store Connect screenshot specifications):
 *   iPhone 6.9"  → 1320 × 2868
 *   iPad 13"     → 2064 × 2752
 *
 * Sources: AppStoreAssets/Screenshots/_raw/{iPhone,iPad}
 * Output:  AppStoreAssets/Screenshots/{iPhone,iPad}
 * Editable HTML: AppStoreAssets/Screenshots/sources
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = '/Users/shahabgeravesh/habla-app/AppStoreAssets/Screenshots';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const SLIDES = [
  {
    id: '01',
    file: '01-welcome.png',
    title: 'Learn Spanish\none card at a time',
    accent: '#0EA5E9',
  },
  {
    id: '02',
    file: '02-learn.png',
    title: 'Build practical\nvocabulary',
    accent: '#0D9488',
  },
  {
    id: '03',
    file: '03-recall.png',
    title: 'Remember more\nwith Recall',
    accent: '#0284C7',
  },
  {
    id: '04',
    file: '04-stories.png',
    title: 'Read and listen\nto short stories',
    accent: '#14B8A6',
  },
  {
    id: '05',
    file: '05-story.png',
    title: 'All six pronouns,\nnight by night',
    accent: '#CA8A04',
  },
  {
    id: '06',
    file: '06-exam.png',
    title: 'Test yourself\nwithout hints',
    accent: '#E85A3A',
  },
  {
    id: '07',
    file: '07-progress.png',
    title: 'Keep your progress\nprivate',
    accent: '#143447',
  },
];

const DEVICES = {
  iPhone: {
    w: 1320,
    h: 2868,
    raw: path.join(ROOT, '_raw/iPhone'),
    out: path.join(ROOT, 'iPhone'),
    kind: 'phone',
  },
  iPad: {
    w: 2064,
    h: 2752,
    raw: path.join(ROOT, '_raw/iPad'),
    out: path.join(ROOT, 'iPad'),
    kind: 'ipad',
  },
};

function htmlFor({ w, h, slide, uiPath, kind }) {
  const titleHtml = slide.title.replace(/\n/g, '<br/>');
  const copyH = kind === 'phone' ? Math.round(h * 0.22) : Math.round(h * 0.20);
  const topPad = kind === 'phone' ? 88 : 72;
  const deviceW = kind === 'phone' ? 980 : 1380;
  const radius = kind === 'phone' ? 68 : 44;
  const titleSize = kind === 'phone' ? 78 : 72;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #0B1420; }
  .frame {
    width: ${w}px; height: ${h}px; position: relative;
    background:
      radial-gradient(ellipse 70% 45% at 70% 12%, ${slide.accent}33 0%, transparent 60%),
      radial-gradient(ellipse 55% 40% at 15% 80%, rgba(232,168,56,0.12) 0%, transparent 55%),
      linear-gradient(165deg, #121C2A 0%, #0B1420 52%, #081018 100%);
    display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
  }
  .mark {
    position: absolute; top: ${topPad}px; left: 0; right: 0; text-align: center;
    font-family: 'Outfit', system-ui, sans-serif; font-weight: 500;
    font-size: ${kind === 'phone' ? 26 : 28}px; letter-spacing: 0.32em;
    text-transform: uppercase; color: rgba(247,241,232,0.48);
  }
  .device {
    position: relative; z-index: 2; width: ${deviceW}px; max-height: ${h - copyH - topPad - 40}px;
    border-radius: ${radius}px; overflow: hidden;
    border: 1px solid rgba(247,241,232,0.12);
    box-shadow: 0 40px 100px rgba(0,0,0,0.55), 0 0 0 1px ${slide.accent}44;
    background: #0A1018; margin-bottom: -${kind === 'phone' ? 24 : 18}px;
  }
  .device img { display: block; width: 100%; height: auto; }
  .copy {
    position: relative; z-index: 3; width: 100%; height: ${copyH}px;
    background: linear-gradient(180deg, #141E2C 0%, #0B1420 100%);
    border-top: 1px solid ${slide.accent}66;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: ${kind === 'phone' ? '28px 64px 48px' : '32px 96px 52px'};
  }
  .rule { width: 48px; height: 2px; border-radius: 2px; background: ${slide.accent}; margin-bottom: 22px; }
  h1 {
    font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 700;
    font-size: ${titleSize}px; line-height: 1.05; letter-spacing: -0.02em;
    color: #F7F1E8; text-wrap: balance; max-width: 95%;
  }
</style>
</head>
<body>
  <div class="frame">
    <div class="mark">Spanish Deck</div>
    <div class="device"><img src="${uiPath}" alt="" /></div>
    <div class="copy">
      <div class="rule"></div>
      <h1>${titleHtml}</h1>
    </div>
  </div>
</body>
</html>`;
}

function render(htmlPath, outPath, w, h) {
  execFileSync(
    CHROME,
    [
      '--headless=new', '--disable-gpu', '--hide-scrollbars',
      '--force-device-scale-factor=1', `--window-size=${w},${h}`,
      `--screenshot=${outPath}`, `file://${htmlPath}`,
    ],
    { stdio: 'inherit' },
  );
  // Flatten alpha → no transparency for App Store
  execFileSync('sips', ['-s', 'format', 'png', '-z', String(h), String(w), outPath], {
    stdio: 'ignore',
  });
  // Ensure no alpha channel
  execFileSync(
    'magick',
    [outPath, '-background', 'white', '-alpha', 'remove', '-alpha', 'off', outPath],
    { stdio: 'ignore' },
  );
}

function runDevice(name, cfg) {
  fs.mkdirSync(cfg.out, { recursive: true });
  const srcDir = path.join(ROOT, 'sources', name);
  fs.mkdirSync(srcDir, { recursive: true });

  for (const slide of SLIDES) {
    const uiAbs = path.join(cfg.raw, slide.file);
    if (!fs.existsSync(uiAbs)) throw new Error('missing ' + uiAbs);
    const htmlPath = path.join(srcDir, `${slide.id}.html`);
    fs.writeFileSync(
      htmlPath,
      htmlFor({ w: cfg.w, h: cfg.h, slide, uiPath: `file://${uiAbs}`, kind: cfg.kind }),
    );
    const outName = `${slide.id}-${slide.file.replace(/^\d+-/, '').replace('.png', '')}.png`;
    // Numbered clear order: 01-....png matching story
    const outPath = path.join(cfg.out, `${slide.id}-${slideFileLabel(slide)}.png`);
    console.log('render', name, outPath);
    render(htmlPath, outPath, cfg.w, cfg.h);
  }
}

function slideFileLabel(slide) {
  return slide.file.replace(/\.png$/, '').replace(/^\d+-/, '');
}

for (const [name, cfg] of Object.entries(DEVICES)) {
  runDevice(name, cfg);
}
console.log('COMPOSITE_DONE');
