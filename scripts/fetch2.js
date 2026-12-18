'use strict';
const fs = require('fs');
const path = require('path');
const OUT = process.env.OUT_DIR || path.join(__dirname, '..', 'data');
const UA = { 'User-Agent': 'DSH-mixed-script-research/1.0 (educational corpus study; contact: via local app)' };
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJson(url, tries) {
  for (let i = 0; i < (tries || 6); i++) {
    let r; try { r = await fetch(url, { headers: UA }); } catch (e) { await sleep(4000 * (i + 1)); continue; }
    const txt = await r.text();
    if (r.status === 429 || /too many requests/i.test(txt)) { console.log('rate-limited, wait', 15 * (i + 1)); await sleep(15000 * (i + 1)); continue; }
    try { return JSON.parse(txt); } catch (e) { await sleep(5000 * (i + 1)); }
  }
  throw new Error('failed ' + url);
}
(async () => {
  // 1) parse rendered HTML of the 1948 magazine issue to get transcluded OCR pages
  for (const title of ['선전원수책/1948년 제6호', '선전원수책/1948년 제5호']) {
    const u = new URL('https://ko.wikisource.org/w/api.php');
    u.searchParams.set('action', 'parse'); u.searchParams.set('page', title); u.searchParams.set('prop', 'text|revid'); u.searchParams.set('format', 'json'); u.searchParams.set('formatversion', '2');
    const j = await getJson(u);
    if (j.parse) {
      const html = j.parse.text;
      const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<br\s*\/?>/g, '\n').replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, '');
      fs.writeFileSync(OUT + '/1948_' + (title.includes('제6호') ? '6' : '5') + '.html', html);
      fs.writeFileSync(OUT + '/1948_' + (title.includes('제6호') ? '6' : '5') + '.txt', text);
      console.log(title, 'html', html.length, 'text', text.length);
    } else console.log('parse failed', title, JSON.stringify(j).slice(0, 200));
    await sleep(4000);
  }
  // 2) 조선말 규범집 subpage 맞춤법
  for (const title of ['조선말 규범집 (2010년)/맞춤법', '조선말 규범집 (2010년)/문화어발음법']) {
    const u = new URL('https://ko.wikisource.org/w/api.php');
    u.searchParams.set('action', 'query'); u.searchParams.set('prop', 'revisions'); u.searchParams.set('titles', title); u.searchParams.set('rvprop', 'content|timestamp'); u.searchParams.set('rvslots', 'main'); u.searchParams.set('format', 'json'); u.searchParams.set('formatversion', '2'); u.searchParams.set('redirects', '1');
    const j = await getJson(u);
    const pg = j.query && j.query.pages && j.query.pages[0];
    if (pg && !pg.missing) {
      const c = pg.revisions[0].slots.main.content;
      fs.writeFileSync(OUT + '/' + title.replace(/[^\w가-힣]/g, '_') + '.txt', c);
      console.log(title, 'len', c.length);
    } else console.log('missing', title, JSON.stringify(j).slice(0, 150));
    await sleep(4000);
  }
  console.log('DONE');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
