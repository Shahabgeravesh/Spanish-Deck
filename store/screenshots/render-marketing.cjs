#!/usr/bin/env node
/**
 * Adult / premium App Store marketing screenshots.
 * Editorial dark frames — not playful kids-education chrome.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = '/Users/shahabgeravesh/habla-app/store/screenshots';
const CROPPED = path.join(ROOT, 'en-US/cropped');
const HTML_DIR = path.join(ROOT, 'marketing/html');
const OUT_PHONE = path.join(ROOT, 'marketing/iphone67');
const OUT_IPAD = path.join(ROOT, 'marketing/ipad13');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const PHONE = {
  w: 1290,
  h: 2796,
  slides: [
    {
      id: '01-welcome',
      ui: '02-welcome.png',
      title: 'A quieter way\nto learn Spanish',
      sub: 'Designed for adults who want depth.',
    },
    {
      id: '02-home',
      ui: '01-home.png',
      title: 'Mastery you\ncan measure',
      sub: 'Private progress. Saved on your device.',
    },
    {
      id: '03-practice',
      ui: '03-practice.png',
      title: 'Full decks.\nReal vocabulary.',
      sub: 'Grammar · verbs · daily life · more',
    },
    {
      id: '04-stories',
      ui: '04-stories.png',
      title: 'Stories worth\nreading aloud',
      sub: 'Thirty-one short nights in Spanish.',
    },
    {
      id: '05-exam',
      ui: '05-exam.png',
      title: 'Test yourself\nhonestly',
      sub: 'No hints. Just recall.',
    },
  ],
};

const IPAD = {
  w: 2064,
  h: 2752,
  slides: [
    {
      id: '01-welcome',
      ui: 'ipad-welcome.png',
      title: 'A quieter way to learn Spanish',
      sub: 'Designed for adults who want depth.',
    },
    {
      id: '02-home',
      ui: 'ipad-home.png',
      title: 'Mastery you can measure',
      sub: 'Private progress. Saved on your device.',
    },
    {
      id: '03-practice',
      ui: 'ipad-practice.png',
      title: 'Full decks. Real vocabulary.',
      sub: 'Grammar · verbs · daily life · more',
    },
    {
      id: '04-stories',
      ui: 'ipad-stories.png',
      title: 'Stories worth reading aloud',
      sub: 'Thirty-one short nights in Spanish.',
    },
    {
      id: '05-exam',
      ui: 'ipad-exam.png',
      title: 'Test yourself honestly',
      sub: 'No hints. Just recall.',
    },
  ],
};

function htmlFor({ w, h, slide, uiPath, kind }) {
  const titleHtml = slide.title.replace(/\n/g, '<br/>');
  const copyH = kind === 'phone' ? Math.round(h * 0.26) : Math.round(h * 0.24);
  const uiMaxH = h - copyH - (kind === 'phone' ? 110 : 120);
  const deviceW = kind === 'phone' ? 920 : 1220;
  const radius = kind === 'phone' ? 64 : 40;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Outfit:wght@400;500&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${w}px;
    height: ${h}px;
    overflow: hidden;
    background: #0E1620;
  }
  .frame {
    width: ${w}px;
    height: ${h}px;
    position: relative;
    background:
      radial-gradient(ellipse 80% 50% at 50% 18%, rgba(201, 162, 99, 0.14) 0%, transparent 55%),
      linear-gradient(165deg, #121C28 0%, #0E1620 48%, #0A1018 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    color: #F4EDE3;
  }
  .eyebrow {
    position: absolute;
    top: ${kind === 'phone' ? 78 : 70}px;
    left: 0; right: 0;
    text-align: center;
    font-family: 'Outfit', system-ui, sans-serif;
    font-weight: 500;
    font-size: ${kind === 'phone' ? 28 : 30}px;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: rgba(244, 237, 227, 0.55);
  }
  .device {
    position: relative;
    z-index: 2;
    width: ${deviceW}px;
    max-height: ${uiMaxH}px;
    border-radius: ${radius}px;
    overflow: hidden;
    border: 1px solid rgba(244, 237, 227, 0.14);
    box-shadow:
      0 36px 90px rgba(0, 0, 0, 0.55),
      0 0 0 1px rgba(201, 162, 99, 0.18);
    background: #0A1018;
    margin-bottom: -${kind === 'phone' ? 28 : 22}px;
  }
  .device img {
    display: block;
    width: 100%;
    height: auto;
  }
  .copy {
    position: relative;
    z-index: 3;
    width: 100%;
    height: ${copyH}px;
    background: linear-gradient(180deg, #151F2C 0%, #0E1620 100%);
    border-top: 1px solid rgba(201, 162, 99, 0.28);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: ${kind === 'phone' ? '40px 72px 56px' : '48px 110px 64px'};
  }
  .rule {
    width: 56px;
    height: 1px;
    background: #C9A263;
    margin-bottom: ${kind === 'phone' ? 28 : 30}px;
    opacity: 0.9;
  }
  .copy h1 {
    font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
    font-weight: 700;
    font-size: ${kind === 'phone' ? 86 : 88}px;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: #F7F1E8;
    text-wrap: balance;
  }
  .copy p {
    margin-top: ${kind === 'phone' ? 18 : 20}px;
    font-family: 'Outfit', system-ui, sans-serif;
    font-weight: 400;
    font-size: ${kind === 'phone' ? 30 : 32}px;
    line-height: 1.35;
    color: rgba(244, 237, 227, 0.68);
    letter-spacing: 0.01em;
    max-width: 92%;
  }
</style>
</head>
<body>
  <div class="frame">
    <div class="eyebrow">Spanish Deck</div>
    <div class="device"><img src="${uiPath}" alt="" /></div>
    <div class="copy">
      <div class="rule"></div>
      <h1>${titleHtml}</h1>
      <p>${slide.sub}</p>
    </div>
  </div>
</body>
</html>`;
}

function render(htmlPath, outPath, w, h) {
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${w},${h}`,
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'inherit' }
  );
  execFileSync('sips', ['-z', String(h), String(w), outPath], { stdio: 'ignore' });
}

function runSet(cfg, kind, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(HTML_DIR, { recursive: true });
  for (const slide of cfg.slides) {
    const uiAbs = path.join(CROPPED, slide.ui);
    if (!fs.existsSync(uiAbs)) throw new Error('missing ' + uiAbs);
    const htmlPath = path.join(HTML_DIR, `${kind}-${slide.id}.html`);
    fs.writeFileSync(
      htmlPath,
      htmlFor({ w: cfg.w, h: cfg.h, slide, uiPath: `file://${uiAbs}`, kind })
    );
    const outPath = path.join(outDir, `${slide.id}.png`);
    console.log('render', kind, slide.id);
    render(htmlPath, outPath, cfg.w, cfg.h);
  }
}

runSet(PHONE, 'phone', OUT_PHONE);
runSet(IPAD, 'ipad', OUT_IPAD);
console.log('ADULT_MARKETING_DONE');
