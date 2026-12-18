// Liest Noten und Liedtexte aus index.html (einzige Quelle) und gibt sie als JSON aus.
// Aufruf: node tools/dump-notes.js > /tmp/notes.json   (braucht Playwright + Chromium)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const warn = []; p.on('console', m => { if (m.type() === 'warning') warn.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  const data = await p.evaluate(() => window.XSC_SONGS.map(s => ({
    idx:s.idx, title:s.title, lang:s.lang, bpm:s.bpm, pickup:s.pickup, len:s.len, words:s.words,
    al:s.P.al.map(e => ({off:e.off, dur:e.d * 60 / s.bpm, m:e.m, w:e.w})),
    ba:s.P.ba.map(e => ({off:e.off, dur:e.d * 60 / s.bpm, m:e.m, w:e.w})),
    ly:s.ly.map(x => x.ly)
  })));
  // Silbe zu jeder Gesangsnote
  const lyByNote = await p.evaluate(() => window.XSC_SONGS.map(s => s.P.al.map(e => s.ly.find(x => Math.abs(x.t - e.t) < 1e-9).ly)));
  data.forEach((s, k) => { s.syl = lyByNote[k]; delete s.ly; });
  process.stdout.write(JSON.stringify({warn, songs:data}));
  await b.close();
})();
