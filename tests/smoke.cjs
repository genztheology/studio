// ব্রাউজারে আসল অ্যাপ চালিয়ে দেখা (ঐচ্ছিক — Playwright থাকলে চলে)। চালাও: node tests/smoke.cjs
// মোবাইল (Pixel 7) ও কম্পিউটার মাপে খোলে, ৪২টা টেমপ্লেট বানায়, কিবোর্ড-ওঠা অবস্থা নকল করে দেখে লেখার ঘর দেখা যায় কিনা।
const path = require('path'), http = require('http'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require(path.join(process.env.NODE_PATH || '', 'playwright')); } catch (e2) { console.log('ℹ Playwright নেই — ব্রাউজার-টেস্ট বাদ (npm i -g playwright && npx playwright install chromium)'); process.exit(0); } }
const ROOT = path.resolve(__dirname, '..');
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep) || f === ROOT) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } const ty = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }[path.extname(f)] || 'application/octet-stream'; r.writeHead(200, { 'content-type': ty }); fs.createReadStream(f).pipe(r); }).listen(0);
(async () => {
  const url = `http://localhost:${srv.address().port}/`; const fails = [];
  const exe = process.env.CHROME || undefined;
  const b = await pw.chromium.launch(exe ? { executablePath: exe } : {});
  for (const [name, opt] of [['mobile', { ...pw.devices['Pixel 7'] }], ['desktop', { viewport: { width: 1440, height: 900 } }]]) {
    const ctx = await b.newContext(opt); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(3500);
    const bad = await p.evaluate(async () => { document.querySelectorAll('.mbg.show').forEach(m => m.classList.remove('show')); GZ.openGallery(); const bad = []; for (const t of GZ.TPLS) { try { const r = GZ.buildTpl(t, tplFieldsDefault(t), t.theme, { mode: 'replace', cta: true, sfx: true }); if (!r || !(r.T > 0)) bad.push(t.id); } catch (e) { bad.push(t.id + ':' + e.message); } } return bad; });
    if (bad.length) fails.push(name + ': টেমপ্লেট ভাঙা ' + bad.join(', '));
    if (name === 'mobile') {
      const ta = (await p.$$('#tgForm textarea'))[0];
      if (ta) { await ta.focus(); await p.setViewportSize({ width: 412, height: 480 }); await p.waitForTimeout(1200); await p.keyboard.type(' টেস্ট'); await p.waitForTimeout(500);
        const r = await ta.evaluate(el => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, vh: (window.visualViewport || window).height || innerHeight, kb: document.body.classList.contains('kb') }; });
        if (!(r.top >= 0 && r.top < r.vh - 30)) fails.push('mobile: কিবোর্ড ওঠার পর লেখার ঘর দেখা যাচ্ছে না ' + JSON.stringify(r));
        if (!r.kb) fails.push('mobile: কিবোর্ড-অবস্থা (body.kb) চালু হয়নি'); }
    }
    if (errs.length) fails.push(name + ': পাতায় এরর — ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close(); srv.close();
  if (fails.length) { console.log('❌ ব্রাউজার-টেস্ট ফেল:\n - ' + fails.join('\n - ')); process.exit(1); }
  console.log('✅ ব্রাউজার-টেস্ট পাস (মোবাইল + কম্পিউটার, সব টেমপ্লেট, কিবোর্ড)');
})().catch(e => { console.log('❌ ব্রাউজার-টেস্ট চালানো গেল না: ' + e.message); srv.close(); process.exit(1); });
