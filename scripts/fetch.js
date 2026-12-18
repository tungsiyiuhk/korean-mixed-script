#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const OUT = process.env.OUT_DIR || path.join(__dirname, '..', 'data');
const UA = { 'User-Agent': 'DSH-mixed-script-research/1.0 (educational corpus study; contact: via local app)' };
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function apiGet(host, params, tries) {
  const u = new URL('https://' + host + '/w/api.php');
  params.format = 'json'; params.formatversion = '2';
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  for (let i = 0; i < (tries || 6); i++) {
    let r;
    try { r = await fetch(u, { headers: UA }); } catch (e) { await sleep(4000 * (i + 1)); continue; }
    const txt = await r.text();
    if (r.status === 429 || /too many requests/i.test(txt)) {
      const wait = 15000 * (i + 1);
      console.log('rate-limited on', params.titles || params.srsearch, 'waiting', wait / 1000 + 's');
      await sleep(wait);
      continue;
    }
    try { return JSON.parse(txt); } catch (e) { await sleep(5000 * (i + 1)); }
  }
  throw new Error('failed: ' + (params.titles || params.srsearch));
}

async function fetchPages(host, titles) {
  const out = {};
  for (const title of titles) {
    const j = await apiGet(host, { action: 'query', prop: 'revisions', titles: title, rvprop: 'content|timestamp|user|size', rvslots: 'main', redirects: '1' });
    const pg = j.query && j.query.pages && j.query.pages[0];
    if (!pg || pg.missing) { console.log('missing', host, title); out[title] = null; }
    else {
      const rev = pg.revisions && pg.revisions[0];
      out[title] = { title: pg.title, ts: rev ? rev.timestamp : '', user: rev ? rev.user : '', content: rev ? rev.slots.main.content : '' };
      console.log('got', host, title, '->', out[title].content.length, 'chars');
    }
    await sleep(2500);
  }
  return out;
}
async function fetchExtract(host, titles) {
  const out = {};
  for (const title of titles) {
    const j = await apiGet(host, { action: 'query', prop: 'extracts', explaintext: '1', titles: title, redirects: '1' });
    const pg = j.query && j.query.pages && j.query.pages[0];
    out[title] = pg && !pg.missing ? { title: pg.title, text: pg.extract || '' } : null;
    console.log('extract', host, title, '->', out[title] ? out[title].text.length : 'missing');
    await sleep(2500);
  }
  return out;
}

(async () => {
  const sources = await fetchPages('ko.wikisource.org', [
    '조선민주주의인민공화국 사회주의헌법',
    '조선민주주의인민공화국 사회주의헌법 (제14호)',
    '선전원수책/1948년 제1호',
    '선전원수책/1948년 제5호',
    '선전원수책/1948년 제6호',
    '조선말 규범집 (2010년)'
  ]);
  fs.writeFileSync(OUT + '/source_pages.json', JSON.stringify(sources));
  const extracts = await fetchExtract('zh.wikipedia.org', ['漢諺混寫', '朝鮮漢字', '諺文']);
  const extractsKo = await fetchExtract('ko.wikipedia.org', ['한글전용과 국한문혼용', '한국어의 한자']);
  fs.writeFileSync(OUT + '/encyclopedia.json', JSON.stringify({ zh: extracts, ko: extractsKo }));
  console.log('ALL DONE');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
