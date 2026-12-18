'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const dir = path.join(ROOT, 'vendor', 'stdict');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xml'));
const lex = {};
let items = 0, sinoItems = 0, added = 0;
const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
for (const f of files) {
  const xml = fs.readFileSync(path.join(dir, f), 'utf8');
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = re.exec(xml))) {
    items++;
    const block = m[1];
    const wm = /<word><!\[CDATA\[([\s\S]*?)\]\]><\/word>/.exec(block);
    if (!wm) continue;
    const wt = (/<word_type><!\[CDATA\[([\s\S]*?)\]\]><\/word_type>/.exec(block) || [])[1] || '';
    const origs = [...block.matchAll(/<original_language><!\[CDATA\[([\s\S]*?)\]\]><\/original_language>/g)].map(x => decode(x[1]));
    const hanjaList = origs.filter(x => /^[\u4e00-\u9fff]+$/.test(x.replace(/\s/g, '')));
    if (wt.includes('한자어') || hanjaList.length) {
      sinoItems++;
      const word = decode(wm[1]).replace(/[^가-힣]/g, '');
      if (word.length >= 1 && word.length <= 15) {
        const hanja = hanjaList.map(x => x.replace(/\s/g, '')).join('/');
        if (!lex[word] || (hanja && !lex[word])) { lex[word] = hanja; added++; }
      }
    }
  }
}
// merge Kaikki lexicon (for additional North Korean variants etc.)
try {
  const k = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'ko_sino_lexicon.json'), 'utf8'));
  let kadd = 0;
  for (const [w, h] of Object.entries(k)) {
    if (lex[w] === undefined) { lex[w] = h.replace(/\s+/g, ''); kadd++; }
  }
  console.log('Kaikki additions:', kadd);
} catch (e) {}
fs.writeFileSync(path.join(ROOT, 'data', 'ko_sino_lexicon_full.json'), JSON.stringify(lex));
console.log('files', files.length, 'items', items, 'sino items', sinoItems, 'lexicon size', Object.keys(lex).length);
const test = ['보강', '방향', '변위', '강성', '층간', '시험체', '철근', '내진', '구조물', '응력', '균열', '전기화학', '그래핀', '박리', '열전도도', '정보과학', '생명과학', '알고리즘', '데이터', '기계학습', '인공지능', '로동', '력사', '려행', '강냉이', '에네르기', '인테리', '연구', '실험', '결과', '분석', '물리학', '화학', '수학', '론문', '론설'];
for (const w of test) console.log(w, lex[w] !== undefined ? ('✓ ' + lex[w]) : '—');
