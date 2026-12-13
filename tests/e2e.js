// Headless smoke test with a fake microphone. Run: node tests/e2e.js  (needs playwright + a static server on :3111)
const { chromium } = require('playwright');
const SCRIPT = JSON.parse(process.env.SCRIPT); const SPEAK = Number(process.env.SPEAKMS || 5);      // transcripts the fake mic will "hear", in order
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = [], said = [], langs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(([script, SPEAK]) => {
    let i = 0; window.__langs = [];
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { window.__langs.push(this.lang); setTimeout(() => { this.onstart && this.onstart(); const t = script[i++]; if (t === undefined) return;
          setTimeout(() => { this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] }); }, 30); }, 20); }
      abort() {} stop() {} };
    const SPEAKMS = SPEAK; const spoken = window.__said = []; const real = window.speechSynthesis;
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], speak(u) { spoken.push(u.text); setTimeout(() => u.onend && u.onend(), SPEAKMS); }, cancel() {}, addEventListener() {}, onvoiceschanged: null } });
  }, [SCRIPT, SPEAK]);
  await p.goto('http://localhost:3111/?print=0'); await p.waitForTimeout(500);
  const oos0 = await p.evaluate(() => OOS.visible());
  await p.click('#start'); await p.waitForTimeout(Number(process.env.WAIT || 12000));
  const out = await p.evaluate(() => ({ said: window.__said, langs: window.__langs, oos: OOS.visible(), data: (typeof st !== 'undefined' && st) ? st.data : null }));
  console.log(JSON.stringify({ oosAtLoad: oos0, errs, ...out }, null, 1)); await b.close();
})();
