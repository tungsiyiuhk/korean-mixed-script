'use strict';
/* 韓文技術論文漢字語密度分析器 — 2026-12-19 新增 */
const fs = require('fs');
const path = require('path');
process.chdir(path.join(__dirname, '..'));
const OUT = 'data/papers_analysis.json';
const lex = JSON.parse(fs.readFileSync('data/ko_sino_lexicon_full.json', 'utf8'));

/* 固有語／外來語 stoplist：避免標準字典入面冷僻嘅同音漢字詞造成誤判 */
const NATIVE_STOP = new Set(`우리 저희 나 너 그 이 저 것 수 데 곳 때 줄 바 듯 뿐 채 척 만큼 대로 때문 동안 사이 속 위 아래 앞 뒤 옆 안 밖 가운데 먼저 이제 아까 나중 함께 모두 따로 서로 바로 조금 많이 적게 너무 아주 가장 매우 다시 일찍 늦게 비록 그러나 그러면 그러므로 따라서 또한 그리고 또는 하지만 그런데 예를 들어 이러한 그러한 이런 그런 저런 어떤 무슨 어느 몇 얼마 이와 그와 저와 이는 다음과 같다 같은 같이 처럼 하다 있다 없다 되다 이다 아니다 다르다 크다 작다 높다 낮다 많다 적다 좋다 나쁘다 새롭다 쉽다 어렵다 빠르다 느리다 그림 기둥 나무 물 불 빛 소리 힘 일 마음 생각 사람 사랑 집 길 밥 옷 손 발 눈 귀 입 코 얼굴 몸 하늘 땅 바다 산 개 소 말 새 꽃 풀 흙 돌 쇠 콘크리트 브레이스 그래핀 데이터 알고리즘 컴퓨터 시스템 에네르기 인테리 나노 펌프 센서 로봇 네트워크 모델 에너지 프로그램 소프트웨어 인터넷 스마트 폰 카메라 배터리 엔진 모터 필터 코팅 테스트 체크 스캔 러시아 로씨야 다음 모든 여러 새로운 이것 그것 저것 이때 여기서 거기서 저기서 높은 낮은 큰 작은 많은 적은 좋은 나쁜 새로운 쉬운 어려운 빠른 느린 지금 이제 폴수학학교 서울여자대학교 한국과학기술연구원 한국공간구조학회지`.split(/\s+/));

/* 純助詞・語尾・輕動詞・連接詞：唔計入分子同分母 */
const FUNCTION = new Set(`에서 으로 로 의 에 은 는 이 가 을 를 과 와 도 만 까지 부터 및 등 또 또는 그리고 그러나 그러면 그러므로 따라서 또한 하지만 그런데 하다 한다 하였다 합니다 하며 하고 하여 해 하지 한 할 하는 되는 된다 되었다 되고 되어 된 될 이다 이었다 이며 이고 이지만 이므로 있 있다 있었다 있는 없는 없다 같다 같이 처럼 보다 위해 통해 대해 관해 관한 위한 통한 대한 위하여 대하여 관하여 있어 있으며 되며 이며 하고서 하면서 되면서 의한 의하여 통하여 비하여 따라 따르는 따랐다 위해 통해 대해 관해 에서는 으로는 으로서 로서 에게 에서의 으로의 와의 과의 하고서 하므로 함으로써 됨으로써`.split(/\s+/));

function nkToSk(w) {
  if (!w) return w;
  const c = w.charCodeAt(0);
  if (c < 0xAC00 || c > 0xD7A3) return w;
  const idx = c - 0xAC00;
  const cho = Math.floor(idx / 588), jung = Math.floor((idx % 588) / 28), jong = idx % 28;
  let ncho = cho;
  const yVowels = new Set([2, 6, 7, 12, 17, 20]); // ㅑ ㅕ ㅖ ㅛ ㅠ ㅣ
  if (cho === 5) ncho = yVowels.has(jung) ? 11 : 2; // ㄹ → ㅇ / ㄴ
  else if (cho === 2 && yVowels.has(jung)) ncho = 11; // ㄴ → ㅇ
  if (ncho === cho) return w;
  return String.fromCharCode(0xAC00 + ncho * 588 + jung * 28 + jong) + w.slice(1);
}

const SUF = ['에서는','에서도','에서의','에게서는','에게서','에게도','에게','으로부터','로부터','으로써','로써','으로서','로서','으로는','로는','으로도','로도','으로','로의','에서','에의','에는','에도','에','의','은','는','이','가','을','를','과의','와의','과는','와는','과도','와도','과','와','도','만','까지','부터','조차','마저','이나','나','라도','라서','이라서','이라','라고','이라는','이란','란','이다','이고','이며','이지만','이므로','이라면','이면','처럼','같이','보다','께','께서','한테','들의','들을','들도','들에','들에서','들로','들만','들',
'하였다','합니다','했으며','하였다가','하였고','하였으며','하였으므로','하였기','하였음','하였고서','하였다.','하며','하고','하지','한다','한','할','해','하여','해서','되었으며','되었고','되었으나','되었다','되였다','된다','되는','된','될','되고','되지','되어','되여','시키는','시킨다','시키다','시키고','시켰다','시킨','시켜','시키며','시킴','하기','하여서','하고서','하는','있는','있다','있었다','없는','없다','이었다','였다','적인','적으로','적이며','적이다','적','화','성','함','됨','인','이었고','이었으며','이었다'];
const SUF_SORTED = [...new Set(SUF)].sort((a, b) => b.length - a.length);
const SINGLE_PRE = new Set('무비불재최초대소중신구고저다전반친탈순정부측상하내외전후양쌍단복준열충특'.split(''));
const SINGLE_POST = new Set('체비성적화자기법론설도량력률율면층형식품물질용제학업계단과장실원부가금액년월일선점회차호배명종건편'.split(''));

function exactMatch(w) {
  if (!w || w.length < 2 || NATIVE_STOP.has(w)) return null;
  if (lex[w] !== undefined) return { hanja: lex[w] || '' };
  const sk = nkToSk(w);
  if (sk !== w && lex[sk] !== undefined) return { hanja: lex[sk] || '' };
  return null;
}
function inLex(w) {
  if (!w || w.length < 2 || NATIVE_STOP.has(w)) return false;
  return exactMatch(w) !== null;
}
function segmentSino(s) {
  const n = s.length;
  if (n < 2) return false;
  const dp = new Array(n + 1).fill(false);
  dp[0] = true;
  for (let i = 0; i < n; i++) {
    if (!dp[i]) continue;
    for (let j = i + 2; j <= n; j++) if (inLex(s.slice(i, j))) dp[j] = true;
    if ((i === 0 && SINGLE_PRE.has(s[i])) || (i === n - 1 && SINGLE_POST.has(s[i]))) dp[i + 1] = true;
  }
  return dp[n];
}
function classify(tok) {
  if (!tok || tok.length < 2) return { sino: false, stem: tok };
  if (NATIVE_STOP.has(tok)) return { sino: false, stem: tok };
  // 若去除助詞後係固有語 stoplist（例如 다음+과、우리+는），直接判非漢字語
  for (const suf of SUF_SORTED) {
    if (tok.length > suf.length + 1 && tok.endsWith(suf)) {
      const base = tok.slice(0, -suf.length);
      if (NATIVE_STOP.has(base)) return { sino: false, stem: base };
    }
  }
  // 1) 去除助詞／語尾後，直接查「한자어」詞典（含北韓→南韓正字對應）
  const cands = [[tok, 0]];
  const seen = new Set([tok]);
  for (let idx = 0; idx < cands.length; idx++) {
    const [w, d] = cands[idx];
    if (NATIVE_STOP.has(w)) continue;
    const ex = exactMatch(w);
    if (ex) return { sino: true, stem: w, hanja: ex.hanja };
    if (d >= 4) continue;
    for (const suf of SUF_SORTED) {
      if (w.length > suf.length + 1 && w.endsWith(suf)) {
        const v = w.slice(0, -suf.length);
        if (!seen.has(v)) { seen.add(v); cands.push([v, d + 1]); }
      }
    }
  }
  // 2) 複合漢字語：把詞幹切開成幾個已知漢字語（或邊界單音節漢字語素）
  for (const [w] of cands) {
    if (NATIVE_STOP.has(w) || w.length < 2) continue;
    if (segmentSino(w)) return { sino: true, stem: w, hanja: '' };
  }
  return { sino: false, stem: tok };
}
function cleanStemKey(stem) {
  // 再移除一次殘留常用助詞，主要用於展示
  let w = stem;
  for (const s of ['에서는','에서','으로','로','의','은','는','이','가','을','를','과','와','도','만','에게','부터','까지']) {
    if (w.length > s.length + 1 && w.endsWith(s)) { w = w.slice(0, -s.length); break; }
  }
  return w;
}
function stripBoilerplate(text) {
  const lines = text.split(/\n/);
  const freq = {};
  for (const l of lines) { const t = l.trim(); if (t) freq[t] = (freq[t] || 0) + 1; }
  return lines.filter(l => {
    const t = l.trim();
    if (!t) return false;
    if (/김일성종합대학학보|제\d+권\s*제\d+호|루계\s*제\d+호|원고접수|^주체\s*\d+\(\d+\)년/.test(t)) return false;
    if (/^(물 리 학|화 학|정 보 과 학|생 명 과 학|수 학)$/.test(t)) return false;
    if (freq[t] >= 4 && t.length <= 100 && !/[.。]$/.test(t)) return false;
    return true;
  }).join('\n');
}
const PARTS = { '／': '', '·': '' };
function analyzeText(text) {
  const hangulSyl = (text.match(/[가-힣]/g) || []).length;
  const actualHanja = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  const rawTokens = text.split(/\s+/);
  let total = 0, sino = 0, fnSkipped = 0, matchedSyll = 0;
  const matched = new Map(), unmatched = new Map();
  for (const rt of rawTokens) {
    const t = rt.replace(/[^가-힣]/g, '');
    if (!t || t.length < 2) continue;
    if (FUNCTION.has(t)) { fnSkipped++; continue; }
    total++;
    const r = classify(t);
    if (r.sino) {
      sino++;
      const key = cleanStemKey(r.stem) || r.stem;
      matchedSyll += key.length;
      const cur = matched.get(key) || { count: 0, hanja: r.hanja || '' };
      cur.count++;
      if (!cur.hanja && r.hanja) cur.hanja = r.hanja;
      matched.set(key, cur);
    } else {
      unmatched.set(t, (unmatched.get(t) || 0) + 1);
    }
  }
  const matchedArr = [...matched.entries()].map(([stem, v]) => ({ stem, count: v.count, hanja: v.hanja })).sort((a, b) => b.count - a.count);
  const unmatchedArr = [...unmatched.entries()].map(([t, c]) => ({ token: t, count: c })).sort((a, b) => b.count - a.count);
  return {
    hangulSyllables: hangulSyl, actualHanjaChars: actualHanja, latinLetters: latin,
    tokens: total, sinoTokens: sino, fnSkipped, share: total ? sino / total * 100 : 0,
    sinoStemSyllableShare: hangulSyl ? matchedSyll / hangulSyl * 100 : 0,
    matched: matchedArr, unmatched: unmatchedArr
  };
}

const samples = [
  { id: 'dprk-physics', region: 'DPRK', field: '物理學', title: '김일성종합대학학보・물리학', journal: '김일성종합대학학보 (Journal of Kim Il Sung University)', issue: '제65권 제4호', year: '2019（주체108）', file: 'data/dprk/raw/Vol65-Physics-04_text.txt', source: 'https://archive.org/details/KISU_journal', note: '整期期刊（多篇論文）' },
  { id: 'dprk-chemistry', region: 'DPRK', field: '化學', title: '김일성종합대학학보・화학', journal: '김일성종합대학학보 (Journal of Kim Il Sung University)', issue: '제65권 제4호', year: '2019（주체108）', file: 'data/dprk/raw/Vol65-Chemistry-04_text.txt', source: 'https://archive.org/details/KISU_journal', note: '整期期刊（多篇論文）' },
  { id: 'dprk-info', region: 'DPRK', field: '資訊科學', title: '김일성종합대학학보・정보과학', journal: '김일성종합대학학보 (Journal of Kim Il Sung University)', issue: '제65권 제4호', year: '2019（주체108）', file: 'data/dprk/raw/Vol65-Information_Science-04_text.txt', source: 'https://archive.org/details/KISU_journal', note: '整期期刊（多篇論文）' },
  { id: 'dprk-life', region: 'DPRK', field: '生命科學', title: '김일성종합대학학보・생명과학', journal: '김일성종합대학학보 (Journal of Kim Il Sung University)', issue: '제65권 제4호', year: '2019（주체108）', file: 'data/dprk/raw/Vol65-Life_Science-04_text.txt', source: 'https://archive.org/details/KISU_journal', note: '整期期刊（多篇論文）' },
  { id: 'dprk-math', region: 'DPRK', field: '數學', title: '김일성종합대학학보・수학', journal: '김일성종합대학학보 (Journal of Kim Il Sung University)', issue: '제65권 제4호', year: '2019（주체108）', file: 'data/dprk/raw/Vol65-Mathmatics-04_text.txt', source: 'https://archive.org/details/KISU_journal', note: '整期期刊（多篇論文）' },
  { id: 'rok-civil', region: 'ROK', field: '結構工程', title: '교체 가능한 강재 브레이스 시스템으로 보강한 철근 콘크리트 보-기둥 구조물의 내진성능에 관한 실험적 연구', journal: '한국공간구조학회지', issue: '2024', year: '2024', file: 'data/rok/raw/JAKO202408039603343_text.txt', source: 'https://koreascience.kr/article/JAKO202408039603343.page', note: '單篇論文' },
  { id: 'rok-material', region: 'ROK', field: '材料／電化學', title: '극성 변환 전압을 이용한 전기화학 박리 그래핀의 품질 개선', journal: 'Composites Research', issue: '37(6), 499–505', year: '2024', file: 'data/rok/raw/JAKO202405256700571_text.txt', source: 'https://koreascience.kr/article/JAKO202405256700571.page', note: '單篇論文' },
  { id: 'rok-mech', region: 'ROK', field: '機械／熱工', title: '극저온 냉동기를 이용한 열전도도 측정 시스템 개발', journal: '대한기계학회논문집 B', issue: '35(1), 93–100', year: '2011', file: 'data/rok/raw/JAKO201107049670304_text.txt', source: 'https://koreascience.kr/article/JAKO201107049670304.page', note: '單篇論文' },
  { id: 'rok-cs', region: 'ROK', field: '電腦科學／機器學習', title: '기계학습 응용 및 학습 알고리즘 성능 개선방안 사례연구', journal: 'Journal of Digital Convergence', issue: '14(2), 245–', year: '2016', file: 'data/rok/raw/JAKO201609562998505_text.txt', source: 'https://koreascience.kr/article/JAKO201609562998505.page', note: '單篇論文' }
];

if (require.main === module) {
  const results = [];
  for (const s of samples) {
    const text = stripBoilerplate(fs.readFileSync(s.file, 'utf8'));
    const r = analyzeText(text);
    results.push({ ...s, ...r });
    console.log(`${s.region.padEnd(4)} ${s.id.padEnd(14)} syl ${String(r.hangulSyllables).padStart(6)} | tokens ${String(r.tokens).padStart(5)} | Sino ${String(r.sinoTokens).padStart(5)} = ${r.share.toFixed(1)}% | stem-syl ${r.sinoStemSyllableShare.toFixed(1)}% | actualHanja ${r.actualHanjaChars}`);
    console.log('     top matched:', r.matched.slice(0, 12).map(x => x.stem + ':' + x.count).join(' '));
    console.log('     top unmatched:', r.unmatched.slice(0, 12).map(x => x.token + ':' + x.count).join(' '));
  }
  const agg = region => {
    const arr = results.filter(r => r.region === region);
    const tokens = arr.reduce((a, r) => a + r.tokens, 0);
    const sino = arr.reduce((a, r) => a + r.sinoTokens, 0);
    const syl = arr.reduce((a, r) => a + r.hangulSyllables, 0);
    const stemSyl = arr.reduce((a, r) => a + r.sinoStemSyllableShare / 100 * r.hangulSyllables, 0);
    return { samples: arr.length, tokens, sino, share: sino / tokens * 100, hangulSyllables: syl, stemSyllableShare: stemSyl / syl * 100 };
  };
  const summary = { generatedAt: new Date().toISOString(), dprk: agg('DPRK'), rok: agg('ROK'), overall: agg('XXX') };
  summary.overall = (() => { const t = summary.dprk.tokens + summary.rok.tokens, s = summary.dprk.sino + summary.rok.sino; const sy = summary.dprk.hangulSyllables + summary.rok.hangulSyllables; return { samples: results.length, tokens: t, sino: s, share: s / t * 100, hangulSyllables: sy, stemSyllableShare: (summary.dprk.stemSyllableShare / 100 * summary.dprk.hangulSyllables + summary.rok.stemSyllableShare / 100 * summary.rok.hangulSyllables) / sy * 100 }; })();
  fs.writeFileSync(OUT, JSON.stringify({ summary, results }, null, 1));
  console.log('\nDPRK:', JSON.stringify(summary.dprk));
  console.log('ROK :', JSON.stringify(summary.rok));
  console.log('ALL :', JSON.stringify(summary.overall));
  console.log('saved', OUT);
}
module.exports = { analyzeText, classify, nkToSk, stripBoilerplate };
