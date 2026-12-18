'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const zlib = require('zlib');
const readline = require('readline');
(async () => {
  const rl = readline.createInterface({ input: fs.createReadStream(path.join(ROOT, 'vendor', 'kaikki-ko.jsonl.gz')).pipe(zlib.createGunzip()), crlfDelay: Infinity });
  const lex = {};
  let total = 0, sino = 0, hangulSino = 0, withHanja = 0;
  for await (const line of rl) {
    total++;
    let j;
    try { j = JSON.parse(line); } catch (e) { continue; }
    const w = j.word || '';
    const etym = j.etymology_text || '';
    if (!/Sino-Korean/.test(etym)) continue;
    if (!/^[가-힣]+$/.test(w)) continue;
    if (/Sino-Korean word from|Sino-Korean origin|Sino-Korean borrowing|Sino-Korean compound/i.test(etym)) {
      sino++;
      const first = etym.split('\n')[0];
      let hanja = '';
      const m = /Sino-Korean word from\s+([^\n]+)/i.exec(first);
      if (m) {
        const clause = m[1].split(/[.;]/)[0];
        hanja = (clause.match(/[\u4e00-\u9fff]+/g) || []).join(' ');
        if (hanja) withHanja++;
      }
      if (!lex[w]) lex[w] = hanja;
    }
  }
  fs.writeFileSync(path.join(ROOT, 'data', 'ko_sino_lexicon.json'), JSON.stringify(lex));
  const keys = Object.keys(lex);
  console.log('total entries', total, '| Sino-Korean entries', sino, '| unique Hangul Sino words', keys.length, '| with Hanja', withHanja);
  console.log('sample:', keys.slice(0, 30).map(k => k + '→' + (lex[k] || '?')).join('  '));
  for (const w of ['노동', '로동', '연구', '실험', '결과', '분석', '방법', '물질', '함수', '정리', '데이터', '에네르기', '압력', '전류', '구조', '측정', '이용', '증가', '감소', '관계', '영향', '특성', '현상', '조건', '과정', '원리', '이론', '모형', '해석', '비교', '평가', '효율', '최적화', '알고리즘', '신호', '처리', '속도', '오차', '통계', '확률', '분포']) {
    console.log(w, lex[w] !== undefined ? ('✓ ' + (lex[w] || '')) : '—');
  }
})();
