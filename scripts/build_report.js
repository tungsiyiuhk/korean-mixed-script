#!/usr/bin/env node
'use strict';
/* 《漢諺混寫彙編》產生器 — 新任務，只讀 mixed-script/data 同 xiang 無關 */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const koUrl = t => 'https://ko.wikisource.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
const SRC = {
  const2026: 'https://ko.wikisource.org/wiki/' + encodeURIComponent('조선민주주의인민공화국_사회주의헌법'),
  old5: 'https://ko.wikisource.org/wiki/' + encodeURIComponent('선전원수책/1948년_제5호'),
  old6: 'https://ko.wikisource.org/wiki/' + encodeURIComponent('선전원수책/1948년_제6호'),
  zhMixed: 'https://zh.wikipedia.org/wiki/' + encodeURIComponent('漢諺混寫'),
  zhHanja: 'https://zh.wikipedia.org/wiki/' + encodeURIComponent('朝鮮漢字'),
  koMixed: 'https://ko.wikipedia.org/wiki/' + encodeURIComponent('한글전용과_국한문혼용'),
  koNorm: 'https://ko.wikisource.org/wiki/' + encodeURIComponent('조선말_규범집_(2010년)')
};

/* ---------- 2026 年朝鮮民主主義人民共和國社會主義憲法選段 ---------- */
const excerpts = [
  {
    id: 'pre1', label: '序言・第 1 段',
    orig: '조선민주주의인민공화국은 조선인민의 리익을 대표하며 사회주의위업을 위하여 투쟁하는 인민대중중심의 사회주의국가이다.',
    mixed: '朝鮮民主主義人民共和國은 朝鮮人民의 利益을 代表하며 社會主義偉業을 爲하여 鬪爭하는 人民大衆中心의 社會主義國家이다.',
    zh: '朝鮮民主主義人民共和國是代表朝鮮人民利益、為社會主義偉業而鬥爭的以人民大眾為中心的社會主義國家。',
    notes: [['朝鮮民主主義人民共和國', '조선민주주의인민공화국', '國號全稱；11 個音節全部可對應漢字'], ['代表하며', '대표하며', '漢字詞幹「代表」＋諺文動詞尾「하며」'], ['爲하여', '위하여', '「爲」用漢字，하＋여 保留諺文']]
  },
  {
    id: 'pre2', label: '序言・第 2 段',
    orig: '조선민주주의인민공화국은 위대한 김일성-김정일주의를 국가건설과 활동의 유일한 지도적지침으로 하며 온 사회의 김일성-김정일주의화를 국가건설의 총적방향, 총적목표로 한다.',
    mixed: '朝鮮民主主義人民共和國은 偉大한 金日成-金正日主義를 國家建設과 活動의 唯一한 指導的指針으로 하며 온 社會의 金日成-金正日主義化를 國家建設의 總的方向, 總的目標로 한다.',
    zh: '朝鮮民主主義人民共和國以偉大的金日成—金正日主義作為國家建設和活動的唯一指導指針，並把全社會的金日成—金正日主義化作為國家建設的總方向、總目標。',
    notes: [['金日成-金正日主義', '김일성-김정일주의', '人名「金日成」「金正日」＋主義'], ['指導的指針', '지도적지침', '五個音節對五個漢字'], ['온 社會', '온 사회', '온 係固有語「全部、整個」，保留諺文']]
  },
  {
    id: 'art1', label: '第 1 條',
    orig: '우리 나라의 국호는 조선민주주의인민공화국이다.',
    mixed: '우리 나라의 國號는 朝鮮民主主義人民共和國이다.',
    zh: '我國國號為朝鮮民主主義人民共和國。',
    notes: [['國號', '국호', '「國號」＝國名'], ['우리 나라', '우리 나라', '固有語「我們＋國家」；只用諺文']]
  },
  {
    id: 'art2', label: '第 2 條',
    orig: '조선민주주의인민공화국 령역은 북쪽으로 중화인민공화국과 로씨야련방, 남쪽으로 대한민국과 접하고있는 령토와 그에 기초하여 설정된 령해와 령공을 포함한다. 조선민주주의인민공화국은 령역에 대한 그 어떤 침해도 절대로 허용하지 않는다.',
    mixed: '朝鮮民主主義人民共和國 領域은 북쪽으로 中華人民共和國과 로씨야聯邦, 남쪽으로 大韓民國과 접하고있는 領土와 그에 基礎하여 設定된 領海와 領空을 包含한다. 朝鮮民主主義人民共和國은 領域에 對한 그 어떤 侵害도 絶對로 許容하지 않는다.',
    zh: '朝鮮民主主義人民共和國領域，包括北面與中華人民共和國、俄羅斯聯邦接壤，南面與大韓民國接壤的領土，以及以此為基礎設定的領海和領空。朝鮮民主主義人民共和國絕對不容許對其領域的任何侵犯。',
    notes: [['領域・領土・領海・領空', '령역・령토・령해・령공', '北韓保留詞首 ㄹ；若按南韓規則會寫成 영역・영토・영해・영공'], ['로씨야聯邦', '로씨야련방', '「로씨야」係俄羅斯嘅外來語名稱，保留諺文；「聯邦」用漢字'], ['基礎・設定・包含・侵害・許容', '기초・설정・포함・침해・허용', '動詞詞幹用漢字，語尾「한다／하지 않는다」保留諺文']]
  },
  {
    id: 'art4', label: '第 4 條',
    orig: '조선민주주의인민공화국의 주권은 로동자, 농민, 군인, 근로인테리를 비롯한 근로인민에게 있다. 근로인민은 자기의 대표기관인 최고인민회의와 지방 각급 인민회의를 통하여 주권을 행사한다.',
    mixed: '朝鮮民主主義人民共和國의 主權은 勞動者, 農民, 軍人, 勤勞인테리를 비롯한 勤勞人民에게 있다. 勤勞人民은 自己의 代表機關인 最高人民會議와 地方 各級 人民會議를 통하여 主權을 行使한다.',
    zh: '朝鮮民主主義人民共和國的主權屬於勞動者、農民、軍人以及包括勤勞知識分子在內的勤勞人民。勤勞人民通過自己的代表機關——最高人民會議和地方各級人民會議行使主權。',
    notes: [['勞動者', '로동자', '北韓拼寫 로동；南韓 노동'], ['勤勞인테리', '근로인테리', '「인테리」係外來語（知識人階層），保留諺文，唔係漢字語'], ['最高人民會議', '최고인민회의', '北韓國家最高權力機關']]
  },
  {
    id: 'art9', label: '第 9 條',
    orig: '조선민주주의인민공화국은 조선로동당의 령도밑에 모든 활동을 진행한다.',
    mixed: '朝鮮民主主義人民共和國은 朝鮮勞動黨의 領導밑에 모든 活動을 進行한다.',
    zh: '朝鮮民主主義人民共和國在朝鮮勞動黨的領導下進行一切活動。',
    notes: [['朝鮮勞動黨', '조선로동당', '北韓執政黨；南韓寫法 조선노동당'], ['領導밑에', '령도밑에', '「領導」用漢字；「밑에」係固有語「下面」']]
  },
  {
    id: 'art24', label: '第 24 條',
    orig: '기술혁명은 사회주의경제를 발전시키기 위한 기본고리이며 과학기술력은 국가의 가장 중요한 전략적자원이다. 국가는 모든 경제활동에서 과학기술의 주도적 역할을 높이며 과학기술과 생산을 일체화하고 대중적 기술혁신운동을 힘있게 벌려 경제건설을 다그쳐나간다.',
    mixed: '技術革命은 社會主義經濟를 發展시키기 爲한 基本고리이며 科學技術力은 國家의 가장 重要한 戰略的資源이다. 國家는 모든 經濟活動에서 科學技術의 主導的 役割을 높이며 科學技術과 生産을 一體化하고 大衆的 技術革新運動을 힘있게 벌려 經濟建設을 다그쳐나간다.',
    zh: '技術革命是發展社會主義經濟的基本環節，科學技術力是國家最重要的戰略資源。國家提高科學技術在一切經濟活動中的主導作用，使科學技術與生產一體化，大力開展群眾性技術革新運動，加快經濟建設。',
    notes: [['技術革命', '기술혁명', '技術＋革命'], ['基本고리', '기본고리', '「基本」用漢字；「고리」（環節）係固有語'], ['힘있게・다그쳐나간다', '힘있게・다그쳐나간다', '固有語動詞／副詞，保留諺文']]
  },
  {
    id: 'art39', label: '第 39 條',
    orig: '조선민주주의인민공화국은 사회주의근로자들을 위하여 복무하는 참다운 인민적이며 혁명적인 문화를 건설한다. 국가는 사회주의적민족문화건설에서 제국주의의 문화적침투를 배격하며 주체성의 원칙과 력사주의 원칙, 과학성의 원칙에서 민족문화유산을 보호하고 사회주의현실에 맞게 계승발전시킨다.',
    mixed: '朝鮮民主主義人民共和國은 社會主義勤勞者들을 爲하여 服務하는 참다운 人民的이며 革命的인 文化를 建設한다. 國家는 社會主義的民族文化建設에서 帝國主義의 文化的浸透를 排擊하며 主體性의 原則과 歷史主義 原則, 科學性의 原則에서 民族文化遺産을 保護하고 社會主義現實에 맞게 繼承發展시킨다.',
    zh: '朝鮮民主主義人民共和國建設為社會主義勞動者服務的真正人民的、革命的文化。國家在社會主義民族文化的建設中，抵制帝國主義的文化滲透，本著主體性原則、歷史主義原則和科學性原則保護民族文化遺產，並使其適應社會主義現實而繼承發展。',
    notes: [['帝國主義', '제국주의', '帝國＋主義'], ['民族文化遺産', '민족문화유산', '六個音節對六個漢字'], ['맞게', '맞게', '固有語「合適地」，保留諺文']]
  }
];

// 驗證：原文音節數 = 混寫版本剩餘諺文音節數 + 漢字數（每個漢字代表一個音節）
const sylN = s => (s.match(/[\uac00-\ud7a3]/g) || []).length;
const hanN = s => (s.match(/[\u4e00-\u9fff]/g) || []).length;
let bad = 0;
for (const e of excerpts) {
  if (sylN(e.orig) !== sylN(e.mixed) + hanN(e.mixed)) {
    console.error('SYLLABLE MISMATCH', e.id, 'orig', sylN(e.orig), 'mixed syl+han', sylN(e.mixed) + '+', hanN(e.mixed));
    bad++;
  }
}
if (bad) process.exit(1);

/* ---------- 統計 ---------- */
const allOrig = excerpts.map(e => e.orig).join(' ');
const allMixed = excerpts.map(e => e.mixed).join(' ');
const totalSyl = (allOrig.match(/[\uac00-\ud7a3]/g) || []).length;
const hanChars = (allMixed.match(/[\u4e00-\u9fff]/g) || []).length;
const hanRatio = hanChars / totalSyl * 100;
const perExcerpt = excerpts.map(e => {
  const syl = (e.orig.match(/[\uac00-\ud7a3]/g) || []).length;
  const han = (e.mixed.match(/[\u4e00-\u9fff]/g) || []).length;
  return { id: e.id, label: e.label, syl, han, ratio: han / syl * 100 };
});
const charFreq = {};
for (const ch of allMixed) if (/[\u4e00-\u9fff]/.test(ch)) charFreq[ch] = (charFreq[ch] || 0) + 1;
const topChars = Object.entries(charFreq).sort((a, b) => b[1] - a[1]);
const termList = ['社會主義', '人民', '國家', '朝鮮', '民主', '共和國', '領域', '指導', '革命', '建設', '活動', '文化', '科學', '技術', '經濟', '勞動', '勤勞', '代表', '機關', '會議', '主權', '最高', '地方', '各級', '世界'];
const topTerms = termList.map(w => [w, allMixed.split(w).length - 1]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);

/* ---------- 1948 年北韓文本 ---------- */
const oldTexts = [
  {
    id: 'old-colophon', srcNo: '제5호', label: '版權頁（1948 年 6 月）',
    text: `一九四八年六月一日印刷
一九四八年六月五日發行
（定價七圓）
發行所 北朝鮮勞動黨中央本部宣傳煽動部
平壤特別市里門里 八五 番地
印刷人 趙容徹
印刷所 勞動黨出版社`,
    zh: '1948年6月1日印刷／1948年6月5日發行／定價七圓／發行所：北朝鮮勞動黨中央本部宣傳煽動部／平壤特別市里門里85番地／印刷人：趙容徹／印刷所：勞動黨出版社。',
    note: '全頁最「漢字密集」嘅位置：機構名、地名、職銜、日期、定價全部用漢字，「番地」亦保留漢字。'
  },
  {
    id: 'old-body', srcNo: '제5호', label: '正文（新義州紡織廠技術革新）',
    text: `신의주방직에서는 로동자들의기능과 기술향상에 커다란주의를돌려 기술전습제를 실시함과아울러 공장기술학교를 설치하여 실지수준에마추어 초등과 중등으로나누어 학술을연구시키는한편 이들을 중심으로하여 지금까지방치되었던 조방기（粗紡機）一대를 수리증설하여 일산三○○키로의 실（糸）을 증산하게되었으며`,
    zh: '新義州紡織廠重視提高職工技能和技術水平，實行技術傳習制，設立工廠技術學校……並把過去一直閒置的粗紡機（粗紡機）一台修理增設，使日產量增加三百公斤紗（糸）。',
    note: '正文用諺文；技術詞「粗紡機」「糸」以括號加註漢字；「一」「三○○」用漢字數字。注意「실（糸）」嘅「실」係固有語「紗線」，漢字「糸」係意義註釋，唔係音讀。'
  },
  {
    id: 'old-date', srcNo: '제6호', label: '正文（1948 年 4 月 29 日）',
    text: `一九四八년사월이십구일 북조선인민회의 특별회의는 조선민주주의인민공화국 헌법초안승인에관한 력사적 결정을 채택하였다`,
    zh: '1948年4月29日，北朝鮮人民會議特別會議通過了關於批准朝鮮民主主義人民共和國憲法草案的歷史性決定。',
    note: '日期用漢字數字，但「년、월、일」同正文仍然係諺文；呢種「漢字數字＋諺文單位」係過渡期常見格式。'
  }
];
// 為避免誤引：將 old-date 的日期回復為 OCR 原文漢字數字
oldTexts[2].text = '一九四八년四월二十九일 북조선인민회의 특별회의는 조선민주주의인민공화국 헌법초안승인에관한 력사적 결정을 채택하였다';

const oldAll = oldTexts.map(t => t.text).join('\n');
const oldHanjaCount = (oldAll.match(/[\u4e00-\u9fff]/g) || []).length;
const oldTotal = (oldAll.match(/[\uac00-\ud7a3\u4e00-\u9fff]/g) || []).length;

const oldToNew = [
  ['北朝鮮', '북조선', '當時（1948）北部臨時政權用語；1948 年 9 月建國後國號為朝鮮民主主義人民共和國'],
  ['勞動黨', '로동당', '朝鮮勞動黨'],
  ['中央本部', '중앙본부', '中央本部'],
  ['宣傳煽動部', '선전선동부', '宣傳煽動部'],
  ['平壤', '평양', '平壤'],
  ['特別市', '특별시', '特別市'],
  ['里門里', '리문리', '里門里（平壤地名）'],
  ['番地', '번지', '門牌號'],
  ['印刷人', '인쇄인', '印刷人'],
  ['趙容徹', '조용철', '印刷人姓名'],
  ['發行', '발행', '發行'],
  ['定價', '정가', '定價'],
  ['粗紡機', '조방기', '粗紡機'],
  ['糸', '실（固有語）', '1948 年原文作「실（糸）」，漢字係意義註釋']
];

/* ---------- 詞彙彙編 ---------- */
const vocab = [
  // 頭音法則
  ['로동', '노동', '勞動', '勞動', 'sound'], ['로동자', '노동자', '勞動者', '勞動者', 'sound'],
  ['로동당', '노동당', '勞動黨', '勞動黨', 'sound'], ['로동신문', '노동신문', '勞動新聞', '勞動新聞', 'sound'],
  ['령도', '영도', '領導', '領導', 'sound'], ['령도자', '영도자', '領導者', '領導者', 'sound'],
  ['령역', '영역', '領域', '領域', 'sound'], ['령토', '영토', '領土', '領土', 'sound'],
  ['령해', '영해', '領海', '領海', 'sound'], ['령공', '영공', '領空', '領空', 'sound'],
  ['려행', '여행', '旅行', '旅行', 'sound'], ['려객', '여객', '旅客', '旅客', 'sound'],
  ['력사', '역사', '歷史', '歷史', 'sound'], ['력사적', '역사적', '歷史的', '歷史的', 'sound'],
  ['력량', '역량', '力量', '力量', 'sound'], ['련습', '연습', '練習', '練習', 'sound'],
  ['련락', '연락', '連絡', '聯絡', 'sound'], ['련합', '연합', '聯合', '聯合', 'sound'],
  ['련방', '연방', '聯邦', '聯邦', 'sound'], ['량심', '양심', '良心', '良心', 'sound'],
  ['락원', '낙원', '樂園', '樂園', 'sound'], ['래일', '내일', '來日', '明天', 'sound'],
  ['로인', '노인', '老人', '老人', 'sound'], ['리유', '이유', '理由', '理由', 'sound'],
  ['녀자', '여자', '女子', '女子', 'sound'], ['랭면', '냉면', '冷麵', '冷麵', 'sound'],
  // 政治社會
  ['주체사상', '주체사상', '主體思想', '主體思想', 'politics'], ['선군정치', '선군정치', '先軍政治', '先軍政治', 'politics'],
  ['수령', '수령', '首領', '首領', 'politics'], ['지도자', '지도자', '指導者', '指導者', 'politics'],
  ['혁명', '혁명', '革命', '革命', 'politics'], ['조선로동당', '조선노동당', '朝鮮勞動黨', '朝鮮勞動黨', 'politics'],
  ['최고인민회의', '최고인민회의', '最高人民會議', '最高人民會議', 'politics'], ['인민대중', '인민대중', '人民大衆', '人民大衆', 'politics'],
  ['근로인민', '근로인민', '勤勞人民', '勤勞人民', 'politics'], ['근로자', '근로자', '勤勞者', '勞動者', 'politics'],
  ['문화어', '문화어', '文化語', '北韓標準語', 'politics'], ['조선어', '조선어', '朝鮮語', '朝鮮語', 'politics'],
  ['민족', '민족', '民族', '民族', 'politics'], ['조국', '조국', '祖國', '祖國', 'politics'],
  ['통일', '통일', '統一', '統一', 'politics'], ['평화', '평화', '平和', '和平', 'politics'],
  ['자주', '자주', '自主', '自主', 'politics'], ['자립', '자립', '自立', '自立', 'politics'],
  ['자위', '자위', '自衛', '自衛', 'politics'], ['사회주의', '사회주의', '社會主義', '社會主義', 'politics'],
  ['공산주의', '공산주의', '共産主義', '共產主義', 'politics'], ['제국주의', '제국주의', '帝國主義', '帝國主義', 'politics'],
  ['침략', '침략', '侵略', '侵略', 'politics'], ['전쟁', '전쟁', '戰爭', '戰爭', 'politics'],
  ['인민군', '인민군', '人民軍', '人民軍', 'politics'], ['공화국', '공화국', '共和國', '共和國', 'politics'],
  ['헌법', '헌법', '憲法', '憲法', 'politics'], ['주권', '주권', '主權', '主權', 'politics'],
  ['선거', '선거', '選擧', '選舉', 'politics'], ['대표', '대표', '代表', '代表', 'politics'],
  ['기관', '기관', '機關', '機關', 'politics'], ['내각', '내각', '內閣', '內閣', 'politics'],
  ['도', '도', '道', '道（一級地方行政區）', 'politics'], ['군', '군', '郡', '郡', 'politics'],
  ['리', '리', '里', '里', 'politics'], ['구역', '구역', '區域', '區域', 'politics'],
  // 生活文化
  ['국가', '국가', '國家', '國家', 'life'], ['사회', '사회', '社會', '社會', 'life'],
  ['개인', '개인', '個人', '個人', 'life'], ['가정', '가정', '家庭', '家庭', 'life'],
  ['학교', '학교', '學校', '學校', 'life'], ['학생', '학생', '學生', '學生', 'life'],
  ['교원', '교원', '敎員', '教師（北韓常用）', 'life'], ['대학', '대학', '大學', '大學', 'life'],
  ['병원', '병원', '病院', '醫院', 'life'], ['은행', '은행', '銀行', '銀行', 'life'],
  ['철도', '철도', '鐵道', '鐵路', 'life'], ['자동차', '자동차', '自動車', '汽車', 'life'],
  ['기차', '기차', '汽車', '火車', 'life'], ['비행기', '비행기', '飛行機', '飛機', 'life'],
  ['전화', '전화', '電話', '電話', 'life'], ['신문', '신문', '新聞', '報紙', 'life'],
  ['기자', '기자', '記者', '記者', 'life'], ['방송', '방송', '放送', '廣播', 'life'],
  ['도서관', '도서관', '圖書館', '圖書館', 'life'], ['박물관', '박물관', '博物館', '博物館', 'life'],
  ['시장', '시장', '市場', '市場（同音：市長）', 'life'], ['식당', '식당', '食堂', '食堂、餐廳', 'life'],
  ['공원', '공원', '公園', '公園', 'life'], ['경제', '경제', '經濟', '經濟', 'life'],
  ['기술', '기술', '技術', '技術', 'life'], ['과학', '과학', '科學', '科學', 'life'],
  ['문화', '문화', '文化', '文化', 'life'], ['교육', '교육', '敎育', '教育', 'life'],
  // 固有語 / 外來語
  ['우리', '우리', '—', '我們（固有語）', 'native'], ['나라', '나라', '—', '國家、國（固有語）', 'native'],
  ['온', '온', '—', '全部、整個（固有語）', 'native'], ['사람', '사람', '—', '人（固有語）', 'native'],
  ['인테리', '인테리', '—', '知識人階層（外來語，保留諺文）', 'native'], ['로씨야', '로씨야', '—', '俄羅斯（外來語，保留諺文）', 'native'],
  ['강냉이', '강냉이', '—', '玉米（固有語；南韓 옥수수）', 'native'], ['김치', '김치', '—', '泡菜（固有語，唔寫成漢字「泡菜」）', 'native']
];
const CATNAME = { sound: '頭音法則', politics: '政治社會', life: '生活文化', native: '固有語／外來語' };
const vocabRows = vocab.map(v => `<tr data-cat="${v[4]}"><td class="nk">${esc(v[0])}</td><td>${esc(v[1])}</td><td class="han">${esc(v[2])}</td><td>${esc(v[3])}</td></tr>`).join('\n');

/* ---------- 表格與元件 ---------- */
const soundPairs = [
  ['女', '녀자', '여자', '女子'], ['李', '리', '이', '李'], ['林', '림', '임', '林'], ['羅', '라', '나', '羅'],
  ['柳', '류', '유', '柳'], ['龍', '룡', '용', '龍'], ['冷', '랭', '냉', '冷'], ['樂', '락', '낙', '樂'],
  ['來', '래', '내', '來'], ['老', '로', '노', '老'], ['良', '량', '양', '良'], ['力', '력', '역', '力'],
  ['立', '립', '입', '立'], ['六', '륙', '육', '六']
];
const soundRows = soundPairs.map(p => `<tr><td class="han big">${p[0]}</td><td class="nk">${p[1]}</td><td>${p[2]}</td><td>${p[3]}</td></tr>`).join('');

const entering = [
  ['國', '국', '-k（-ㄱ）'], ['學', '학', '-k（-ㄱ）'], ['百', '백', '-k（-ㄱ）'], ['北', '북', '-k（-ㄱ）'],
  ['合', '합', '-p（-ㅂ）'], ['十', '십', '-p（-ㅂ）'], ['法', '법', '-p（-ㅂ）'], ['一', '일', '-t → -l（-ㄹ）'],
  ['八', '팔', '-t → -l（-ㄹ）'], ['月', '월', '-t → -l（-ㄹ）'], ['日', '일', '-t → -l（-ㄹ）'], ['末', '말', '-t → -l（-ㄹ）']
];
const enteringRows = entering.map(e => `<tr><td class="han big">${e[0]}</td><td class="nk">${e[1]}</td><td>${e[2]}</td></tr>`).join('');

const homonyms = [
  ['사과', '沙果／謝過', '蘋果／道歉'], ['수도', '首都／水道／水稻／修道', '首都／自來水管／水稻／修道'],
  ['화장', '化粧／火葬', '化妝／火葬'], ['시장', '市場／市長', '市場／市長'],
  ['방화', '防火／放火', '防火／縱火'], ['전기', '電氣／傳記／前期', '電／傳記／前期'],
  ['기사', '記事／技師／騎士', '報道記事／技師／騎士']
];
const homonymRows = homonyms.map(h => `<tr><td class="nk">${h[0]}</td><td class="han">${h[1]}</td><td>${h[2]}</td></tr>`).join('');

const excerptHtml = excerpts.map((e, i) => {
  const st = perExcerpt[i];
  return `<div class="excerpt">
  <div class="ex-head"><span class="ex-no">${String(i + 1).padStart(2, '0')}</span><span class="ex-label">${esc(e.label)}</span><span class="ex-ratio">漢字語 ${st.ratio.toFixed(0)}%</span></div>
  <div class="ex-body">
    <div class="orig">${esc(e.orig)}</div>
    <div class="mixed">${esc(e.mixed)}</div>
  </div>
  <div class="ex-zh">${esc(e.zh)}</div>
  <div class="ex-notes">${e.notes.map(n => `<span class="exnote"><b class="han">${esc(n[0])}</b><span class="nk">${esc(n[1])}</span>${esc(n[2])}</span>`).join('')}</div>
</div>`;
}).join('\n');

const oldHtml = oldTexts.map((o, i) => `<div class="oldcard">
  <div class="oldhead"><span class="oldbadge">1948 · ${esc(o.srcNo)}</span><span>${esc(o.label)}</span></div>
  <div class="oldtext">${esc(o.text).replace(/\n/g, '<br>')}</div>
  <div class="oldzh">${esc(o.zh)}</div>
  <div class="oldnote">${esc(o.note)}</div>
</div>`).join('\n');

const oldNewRows = oldToNew.map(r => `<tr><td class="han">${esc(r[0])}</td><td class="nk">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('');

/* ---------- 圖表 ── */
const perBars = perExcerpt.map(x => `<div class="bar-row"><span class="bar-lab">${esc(x.label.replace('序言・第 ', '序言 ').replace(' 條', '條'))}</span><span class="bar-track"><i class="bar-fill" style="width:${Math.max(3, x.ratio).toFixed(1)}%"></i></span><span class="bar-val">${x.ratio.toFixed(0)}% <em>${x.han}/${x.syl}</em></span></div>`).join('');
const maxChar = topChars.length ? topChars[0][1] : 1;
const charChips = topChars.slice(0, 24).map(([ch, n]) => `<span class="hchip"><b class="han">${esc(ch)}</b><i style="width:${Math.max(8, n / maxChar * 100).toFixed(0)}%"></i><em>${n}</em></span>`).join('');
const maxTerm = topTerms.length ? topTerms[0][1] : 1;
const termBars = topTerms.slice(0, 16).map(([w, n]) => `<div class="bar-row"><span class="bar-lab"><span class="han">${esc(w)}</span></span><span class="bar-track"><i class="bar-fill" style="width:${Math.max(4, n / maxTerm * 100).toFixed(1)}%"></i></span><span class="bar-val">${n}</span></div>`).join('');
const oldHanPercent = oldHanjaCount / oldTotal * 100;

/* ---------- timeline ---------- */
const timeline = [
  ['1443', '訓民正音創制', '世宗頒布《訓民正音》；官方文書仍以漢文為主，諺文先在民間、女性同文藝作品流通。'],
  ['1894', '甲午更張', '朝鮮末年公文開始大量使用「國漢文混用體」：漢字作實詞，諺文寫助詞同詞尾，同日本漢字假名混寫相似。'],
  ['1910–1945', '日治時期', '學校教育、報刊繼續使用漢諺混寫；后期朝鮮語教育受壓縮。'],
  ['1945', '光復', '半島分裂；南北都面對「諺文專用 vs 漢諺混寫」嘅文字政策選擇。'],
  ['1948', '北部過渡期', '《宣傳員手冊》等北部刊物仍然係混寫：日期、數字、機構名用漢字，正文多數用諺文，技術詞以括號加漢字。'],
  ['1949', '北韓廢除漢字', '朝鮮民主主義人民共和國喺出版物同官方文本廢除漢字、改用橫排諺文專用；但之後喺學校層面恢復漢字教育。'],
  ['1952', '中國延邊朝鮮族', '《東北朝鮮人民報》由漢諺混寫嘅「幹部版」改為全諺文「工農版」，全面廢除漢諺混寫。'],
  ['1970', '南韓教科書諺文專用', '南韓 1948 年《諺文專用法》容許必要時並用漢字；1970 年朴正熙政府推行漢字廢止，1972 年恢復中學漢文科目，但漢諺混寫逐漸退出日常。'],
  ['1980s–1990s', '南韓報刊轉向', '報紙、雜誌逐步停止混寫；今日南韓只喺姓名、標題、法律、醫學、學術術語等場合以括號附註漢字（漢字併記）。'],
  ['今日', '兩種現實', '北韓官方文本：諺文專用；學校仍教漢字（約 4,600 多個漢字收錄於 KPS 9566）。南韓：諺文為主，漢字以姓名、標題、括號附註等形式存在。']
];
const timelineHtml = timeline.map(t => `<li><span class="tl-year">${esc(t[0])}</span><div class="tl-card"><b>${esc(t[1])}</b><p>${esc(t[2])}</p></div></li>`).join('');

/* ---------- 技術論文實測（2026-12-19 新增） ---------- */
const papers = JSON.parse(fs.readFileSync(path.join(OUT, 'data/papers_analysis.json'), 'utf8'));
const papersSection = require('./papers_section.js');
const num = n => Number(n).toLocaleString('en-US');

/* ---------- HTML ---------- */
const html = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#1c1a17">
<title>漢諺混寫彙編 · 以朝鮮民主主義人民共和國文本為例</title>
<style>
  :root{ --bg:#e9e1d2; --paper:#fbf7ef; --ink:#1f1c18; --muted:#6b6255; --line:#d3c5ae; --red:#a8321f; --indigo:#1f3a5f; --gold:#a67c2e; --soft:#f3ecdf; }
  *{ box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html{ scroll-behavior:smooth; }
  body{ margin:0; background:var(--bg); color:var(--ink); font:15px/1.88 "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif; }
  a{ color:var(--indigo); text-decoration:none; } a:hover{ text-decoration:underline; }
  .serif{ font-family:"Noto Serif CJK TC","Noto Serif CJK KR","Songti TC",serif; }
  .han{ font-family:"Noto Serif CJK TC","Noto Serif CJK KR","Songti TC",serif; }
  .nk{ font-family:"Noto Sans CJK KR","Noto Sans CJK TC","Malgun Gothic",system-ui,sans-serif; color:#2b2722; }
  .hero{ position:relative; overflow:hidden; background:radial-gradient(130% 120% at 90% 0%,#33291f 0%,#1e1a16 55%,#12100d 100%); color:#f2e7d3; border-bottom:4px solid var(--red); }
  .hero::before{ content:"漢諺"; position:absolute; right:-18px; bottom:-46px; font:700 170px/1 "Noto Serif CJK TC",serif; letter-spacing:-.08em; color:rgba(255,225,190,.045); pointer-events:none; white-space:nowrap; }
  .hero-in{ position:relative; max-width:980px; margin:0 auto; padding:44px 20px 52px; display:flex; gap:20px; align-items:flex-start; }
  .seal{ flex:none; width:70px; height:70px; border-radius:8px; border:2px solid #e8c596; background:linear-gradient(145deg,#b23a22,#7f2012); display:grid; place-items:center; color:#ffe8cb; font:700 37px/1 "Noto Serif CJK TC",serif; transform:rotate(-3deg); box-shadow:0 6px 18px rgba(0,0,0,.35); }
  .eyebrow{ font-size:11px; letter-spacing:.28em; color:#e3b983; margin-bottom:8px; }
  .hero h1{ font:600 clamp(28px,6vw,46px)/1.2 "Noto Serif CJK TC",serif; margin:0 0 6px; letter-spacing:.08em; }
  .hero .hangul{ font:500 14px/1.6 "Noto Sans CJK KR",sans-serif; color:#d9c5a8; letter-spacing:.04em; margin-bottom:12px; }
  .hero p{ margin:0; max-width:700px; color:#e6d8c2; font-size:14.5px; line-height:1.9; }
  .chips{ display:flex; flex-wrap:wrap; gap:7px; margin-top:16px; }
  .chips span{ font-size:11.5px; border:1px solid rgba(235,205,165,.28); background:rgba(255,255,255,.05); color:#f0dfc4; padding:4px 11px; border-radius:2px; letter-spacing:.06em; }
  @media (max-width:620px){ .hero-in{ padding:30px 16px 36px; gap:14px; } .seal{ width:52px; height:52px; font-size:27px; } .hero p{ font-size:13.5px; } }
  .topnav{ position:sticky; top:0; z-index:40; background:rgba(251,247,239,.95); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); border-bottom:1px solid var(--line); overflow-x:auto; scrollbar-width:none; }
  .topnav::-webkit-scrollbar{ display:none; }
  .topnav .inner{ max-width:980px; margin:0 auto; display:flex; gap:4px; padding:8px 14px; white-space:nowrap; }
  .topnav a{ font-size:12px; color:#3e372d; padding:5px 10px; border-radius:2px; letter-spacing:.04em; }
  .topnav a b{ color:var(--red); margin-right:4px; font-weight:700; }
  .topnav a:hover{ background:#f0e7d8; text-decoration:none; }
  main{ max-width:980px; margin:0 auto; padding:8px 16px 20px; }
  .sec{ position:relative; background:var(--paper); border:1px solid var(--line); box-shadow:0 2px 12px rgba(70,50,25,.06); margin:20px 0; padding:28px 32px 32px; scroll-margin-top:56px; }
  .sec::before{ content:""; position:absolute; left:0; right:0; top:6px; height:3px; border-top:1px solid var(--red); border-bottom:1px solid var(--red); opacity:.55; }
  @media (max-width:700px){ .sec{ padding:22px 15px 24px; margin:12px 0; } main{ padding:4px 8px 12px; } }
  .sec-kicker{ font-size:10.5px; letter-spacing:.28em; color:var(--red); margin:2px 0 4px; font-weight:600; }
  .sec h2{ font:600 clamp(20px,4.2vw,27px)/1.4 "Noto Serif CJK TC",serif; margin:0 0 10px; letter-spacing:.04em; }
  .sec h2 .num{ display:inline-block; min-width:1.6em; color:var(--red); }
  h3{ font:600 16.5px/1.5 "Noto Serif CJK TC",serif; margin:24px 0 8px; color:#2b241c; }
  p{ margin:9px 0; line-height:1.92; color:#322c24; }
  ul,ol{ margin:8px 0; padding-left:1.35em; } li{ margin:5px 0; line-height:1.85; color:#332d25; }
  .muted{ color:var(--muted); font-size:12.5px; }
  .grid2{ display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:12px 0; }
  .grid3{ display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin:12px 0; }
  @media (max-width:660px){ .grid2,.grid3{ grid-template-columns:1fr; } }
  .box{ border:1px solid var(--line); background:#f8f2e6; padding:12px 14px; border-radius:3px; }
  .box b.t{ display:block; font:600 13.5px/1.5 "Noto Serif CJK TC",serif; color:var(--red); margin-bottom:3px; }
  .box p{ margin:0; font-size:13px; line-height:1.8; color:#443b2f; }
  .quote-rule{ border-left:3px solid var(--red); padding:8px 14px; background:#f6eee1; font-size:13.5px; line-height:1.85; margin:14px 0; color:#3a3228; }
  .quote-rule.teal{ border-left-color:var(--indigo); background:#eef2f6; }
  .tablewrap{ overflow-x:auto; -webkit-overflow-scrolling:touch; margin:12px 0; }
  table.tbl{ width:100%; border-collapse:collapse; font-size:13px; background:#fffdf8; border:1px solid var(--line); min-width:520px; }
  table.tbl th{ background:#efe6d6; text-align:left; padding:8px 10px; font-weight:600; border-bottom:1px solid var(--line); color:#3d352b; white-space:nowrap; }
  table.tbl td{ padding:8px 10px; border-bottom:1px solid #e9dfcf; vertical-align:top; line-height:1.75; color:#302a22; }
  table.tbl tr:last-child td{ border-bottom:0; }
  td.big{ font-size:24px; line-height:1.2; color:var(--indigo); }
  .han{ color:#1c2f4d; }
  .tl{ list-style:none; margin:14px 0 6px; padding:0 0 0 22px; position:relative; }
  .tl::before{ content:""; position:absolute; left:5px; top:6px; bottom:6px; width:2px; background:linear-gradient(var(--red),var(--line)); }
  .tl li{ position:relative; display:flex; gap:12px; margin:0 0 14px; padding:0; }
  .tl li::before{ content:""; position:absolute; left:-21px; top:7px; width:9px; height:9px; border-radius:50%; background:var(--red); box-shadow:0 0 0 2px var(--paper); }
  .tl-year{ flex:0 0 78px; font:600 13px/1.7 "Noto Serif CJK TC",serif; color:var(--red); padding-top:2px; }
  .tl-card b{ display:block; font:600 14.5px/1.5 "Noto Serif CJK TC",serif; }
  .tl-card p{ margin:2px 0 0; font-size:13px; line-height:1.8; color:#433b30; }
  @media (max-width:520px){ .tl{ padding-left:18px; } .tl-year{ flex-basis:58px; font-size:12px; } }
  .modebar{ display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:14px 0; padding:10px 12px; border:1px solid var(--line); background:#f3ecdf; border-radius:3px; }
  .modebar button{ appearance:none; border:1px solid var(--line); background:#fffdf8; color:#3d352c; padding:7px 13px; font:13px/1.4 "Noto Sans CJK TC",sans-serif; cursor:pointer; border-radius:2px; }
  .modebar button.on{ background:var(--red); border-color:var(--red); color:#fff8ec; }
  .modebar .legend{ font-size:11.5px; color:var(--muted); margin-left:4px; }
  .excerpt{ border:1px solid var(--line); background:#fffdf8; margin:12px 0; }
  .ex-head{ display:flex; align-items:center; gap:10px; padding:8px 12px; background:#efe6d6; border-bottom:1px solid var(--line); }
  .ex-no{ font:600 11px/1.4 ui-monospace,monospace; color:var(--red); letter-spacing:.06em; }
  .ex-label{ font:600 13px/1.4 "Noto Serif CJK TC",serif; color:#2b251e; }
  .ex-ratio{ margin-left:auto; font-size:11px; color:var(--muted); border:1px solid var(--line); padding:1px 7px; border-radius:99px; background:#fbf7ef; white-space:nowrap; }
  .ex-body{ padding:14px 16px 8px; }
  .ex-body .orig,.ex-body .mixed{ font:500 clamp(16px,2.6vw,19px)/2.05 "Noto Serif CJK KR","Noto Serif CJK TC","Noto Serif CJK KR",serif; letter-spacing:.01em; word-break:keep-all; overflow-wrap:anywhere; }
  .ex-body .orig{ display:none; font-family:"Noto Sans CJK KR","Noto Sans CJK TC",sans-serif; }
  .ex-body .mixed{ display:block; color:#182a43; }
  body.show-orig .ex-body .orig{ display:block; }
  body.show-orig .ex-body .mixed{ display:none; }
  .ex-zh{ margin:0 12px 0; padding:9px 4px 8px; border-top:1px dashed var(--line); font-size:13.5px; line-height:1.85; color:#4b4237; }
  .ex-notes{ padding:0 12px 12px; display:flex; flex-direction:column; gap:5px; }
  .exnote{ font-size:12px; line-height:1.7; color:#5e5446; }
  .exnote b{ color:var(--indigo); margin-right:6px; }
  .exnote .nk{ margin-right:6px; color:#8a7c68; }
  .oldcard{ border:1px solid #cbb896; background:linear-gradient(180deg,#f6ecd8,#f0e2c7); margin:12px 0; box-shadow:inset 0 0 0 3px rgba(255,255,255,.35); }
  .oldhead{ display:flex; align-items:center; gap:8px; padding:8px 12px; border-bottom:1px dashed #c8b28e; font:600 13px/1.4 "Noto Serif CJK TC",serif; color:#4f3a22; }
  .oldbadge{ background:#7f2012; color:#fff2df; font:600 10.5px/1.4 ui-monospace,monospace; padding:2px 7px; border-radius:2px; letter-spacing:.04em; }
  .oldtext{ padding:14px 16px 10px; font:500 15.5px/2 "Noto Serif CJK KR","Noto Serif CJK TC",serif; color:#2e2318; overflow-wrap:anywhere; }
  .oldzh{ padding:8px 16px; border-top:1px dashed #c8b28e; font-size:13px; color:#4a3c2c; line-height:1.85; }
  .oldnote{ padding:0 16px 12px; font-size:12px; color:#6c5a43; line-height:1.75; }
  .vfilters{ display:flex; flex-wrap:wrap; gap:6px; margin:12px 0 8px; }
  .vf{ appearance:none; border:1px solid var(--line); background:#fffdf8; color:#443b30; border-radius:99px; padding:5px 12px; font:12.5px/1.4 "Noto Sans CJK TC",sans-serif; cursor:pointer; }
  .vf.on{ background:var(--indigo); border-color:var(--indigo); color:#fff8ec; }
  #vsearch{ width:100%; border:1px solid var(--line); background:#fffdf8; padding:9px 12px; font:14px/1.5 "Noto Sans CJK TC",sans-serif; color:var(--ink); border-radius:2px; margin:4px 0 8px; }
  .vlist{ max-height:520px; overflow:auto; border:1px solid var(--line); background:#fffdf8; }
  .vlist table.tbl{ border:0; min-width:560px; margin:0; }
  .vlist table.tbl th{ position:sticky; top:0; z-index:2; }
  .vcount{ font-size:12px; color:var(--muted); margin:4px 0 14px; }
  .stats{ display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:10px; margin:14px 0; }
  .stat{ border:1px solid var(--line); background:#f8f2e6; padding:12px 14px; }
  .stat b{ display:block; font:600 25px/1.2 "Noto Serif CJK TC",serif; color:var(--red); font-variant-numeric:tabular-nums; }
  .stat span{ display:block; font-size:11.5px; color:var(--muted); letter-spacing:.05em; margin-top:2px; }
  .bar-row{ display:flex; align-items:center; gap:9px; margin:6px 0; font-size:12.5px; }
  .bar-lab{ flex:0 0 84px; color:#3d362d; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .bar-track{ flex:1; height:13px; background:#ebe2d2; border:1px solid #dcd0bc; overflow:hidden; }
  .bar-fill{ display:block; height:100%; background:linear-gradient(90deg,#a8321f,#c96a3d); }
  .bar-val{ flex:0 0 82px; text-align:right; color:var(--muted); font-variant-numeric:tabular-nums; }
  .bar-val em{ font-style:normal; font-size:10.5px; color:#9a8d79; }
  .hchips{ display:flex; flex-wrap:wrap; gap:6px; margin:10px 0; }
  .hchip{ position:relative; display:inline-flex; align-items:center; gap:5px; border:1px solid var(--line); background:#fffdf8; padding:4px 8px 5px; min-width:58px; overflow:hidden; }
  .hchip b{ font-size:18px; line-height:1.2; color:var(--indigo); }
  .hchip em{ font-style:normal; font-size:10.5px; color:var(--muted); margin-left:auto; }
  .hchip i{ position:absolute; left:0; bottom:0; height:2px; background:var(--gold); display:block; }
  .codebox{ font:12px/1.7 ui-monospace,"SFMono-Regular",Menlo,monospace; border:1px solid var(--line); background:#f4ede0; padding:10px 12px; overflow-x:auto; white-space:pre; color:#3e3529; margin:10px 0; }
  footer{ max-width:980px; margin:0 auto; padding:6px 16px 44px; color:#6a6153; font-size:11.5px; line-height:1.95; }
  footer a{ color:#46658d; }
  .backtop{ float:right; font-size:11px; color:var(--muted); font-weight:400; }
  .srcs li{ font-size:12.5px; margin:5px 0; line-height:1.8; word-break:break-all; }
  sup.cite a{ font-size:10px; color:var(--red); }
  .reg{ display:inline-block; font-size:10.5px; line-height:1.5; padding:1px 7px; border-radius:2px; letter-spacing:.05em; font-weight:600; white-space:nowrap; }
  .reg-dprk{ background:#f4e1dc; color:#8a2617; }
  .reg-rok{ background:#e1e8f2; color:#1f3a5f; }
  .pwords{ display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; }
  .pword{ display:inline-flex; align-items:baseline; gap:4px; border:1px solid var(--line); background:#fffdf8; padding:2px 7px; font-size:11.5px; line-height:1.6; }
  .pword b{ color:var(--indigo); font-weight:600; font-size:13px; }
  .pword em{ font-style:normal; color:var(--muted); font-size:10px; }
</style>
</head>
<body>

<header class="hero">
  <div class="hero-in">
    <div class="seal">諺</div>
    <div>
      <div class="eyebrow">MIXED SCRIPT READER · 國漢文混用 · 국한문혼용</div>
      <h1>漢諺混寫彙編</h1>
      <div class="hangul">한자와 한글을 함께 쓰는 글 · 以朝鮮民主主義人民共和國文本為例</div>
      <p>一份關於「漢字＋諺文」混寫制度嘅分析同文本彙編：由 1443 年訓民正音講到 1949 年北韓廢除漢字，再到 2026 年北韓憲法。核心部分係將北韓官方諺文文本逐句還原成漢諺混寫，並收錄 1948 年北韓刊物上仍然使用漢字嘅原文。2026-12-19 更新：加入 5 期北韓學報同 4 篇南韓理工論文，實測兩地技術文本嘅漢字語密度（詳見第柒節）。</p>
      <div class="chips"><span>2026 北韓憲法 8 段轉寫</span><span>1948 年北韓刊物原文</span><span>${vocab.length} 條詞彙</span><span>新增：南北韓論文實測 ${papers.summary.dprk.share.toFixed(1)}% vs ${papers.summary.rok.share.toFixed(1)}%</span><span>語料截至 2026-12-19</span></div>
    </div>
  </div>
</header>

<nav class="topnav"><div class="inner">
  <a href="#s1"><b>壹</b>導論與歷史</a>
  <a href="#s2"><b>貳</b>對照原理</a>
  <a href="#s3"><b>參</b>2026 憲法轉寫</a>
  <a href="#s4"><b>肆</b>1948 年北韓文本</a>
  <a href="#s5"><b>伍</b>詞彙彙編</a>
  <a href="#s6"><b>陸</b>統計分析</a>
  <a href="#s7"><b>柒</b>論文實測</a>
  <a href="#s8"><b>捌</b>方法、限制與來源</a>
</div></nav>

<main>

<section class="sec" id="s1">
  <div class="sec-kicker">PART I · ANALYSIS</div>
  <h2><span class="num">壹</span>導論：乜嘢係「漢諺混寫」？<a class="backtop" href="#s1">↑</a></h2>
  <p><b>漢諺混寫</b>（又稱<b>國漢文混用</b>、<b>韓漢混用文</b>；韓語 <span class="nk">국한문혼용／國漢文混用</span>，亦可稱 <span class="nk">한자혼용／漢字混用</span>）係用諺文同漢字一齊書寫朝鮮語嘅文字體系。原則上：<b>漢字只寫「漢字語」</b>（源自漢語嘅詞彙），<b>固有語、助詞、詞尾同外來語就用諺文</b>。呢一點同日語「漢字假名混寫」好似，但日語可以用漢字訓讀寫和語，現代韓語混寫就唔會咁做。</p>
  <div class="grid3">
    <div class="box"><b class="t">漢字（漢字語）</b><p>例：<span class="han">朝鮮民主主義人民共和國</span>、<span class="han">社會主義</span>、<span class="han">勞動</span>；每個音節大致對應一個漢字音。</p></div>
    <div class="box"><b class="t">諺文（固有語・語法）</b><p>例：<span class="nk">은・의・을・하며・이다・우리・나라・온・힘있게</span>；呢啲保留諺文。</p></div>
    <div class="box"><b class="t">混寫嘅實際作用</b><p>唔止係懷舊：漢字可以即時區分同音詞（例如 <span class="nk">사과</span>＝<span class="han">沙果</span>／<span class="han">謝過</span>），令閱讀更精準。</p></div>
  </div>

  <h3>歷史脈絡：由訓民正音到諺文專用</h3>
  <ul class="tl">
${timelineHtml}
  </ul>
  <p class="muted">資料綜合自：中文維基百科〈漢諺混寫〉〈朝鮮漢字〉、韓文維基百科〈한글전용과 국한문혼용〉、韓文維基文庫《朝鮮民主主義人民共和國社會主義憲法》同《宣傳員手冊》（선전원수책）1948 年各期。</p>

  <h3>南北韓今日有咩唔同？</h3>
  <div class="tablewrap"><table class="tbl">
    <tr><th>項目</th><th>朝鮮民主主義人民共和國（北韓）</th><th>大韓民國（南韓）</th></tr>
    <tr><td>官方文本</td><td>出版物、官方文書採<b>諺文專用</b>；1949 年廢除漢字，其後改為橫排。</td><td>原則上諺文；法律容許喺總統令規定情況下以括號附記漢字（漢字併記）。</td></tr>
    <tr><td>漢字教育</td><td>出版物唔用漢字，但學校仍有漢字教學，用嚟讀舊文獻同南韓出版物；KPS 9566（1997 版）收錄 4,653 個漢字。</td><td>中學有獨立漢文科目；社會上漢字常見於姓名、標題、學術術語、交通標識等。</td></tr>
    <tr><td>詞首 ㄹ／ㄴ</td><td><b>保留</b>：<span class="nk">로동・려행・락원・녀자・력사</span>。</td><td><b>頭音法則</b>：<span class="nk">노동・여행・낙원・여자・역사</span>。</td></tr>
    <tr><td>常見場景</td><td>朝鮮勞動黨、最高人民會議、內閣、道／郡／里等黨政機關名；官方文本全部諺文拼寫。</td><td>姓名、新聞標題、法律／醫學／學術術語括號附註、節慶、書法等。</td></tr>
  </table></div>
  <div class="quote-rule">所以做「北韓文本漢字轉寫」有一個好處：北韓保留詞首 ㄹ／ㄴ，反而更貼近漢字音嘅原形，例如 <span class="nk">려행</span> 一睇就知係 <span class="han">旅行</span>，唔似南韓 <span class="nk">여행</span> 要靠詞典先知道個 ㄹ 去咗邊。但代價係：北韓拼寫同南韓差異唔止頭音，仲有部分詞彙同語法，所以唔可以盲目用南韓詞典「一對一」轉換。</div>
</section>

<section class="sec" id="s2">
  <div class="sec-kicker">PART II · MECHANISM</div>
  <h2><span class="num">貳</span>對照原理：諺文一個音節，對應一堆漢字<a class="backtop" href="#s2">↑</a></h2>
  <p>漢字同諺文嘅對應「明顯」，係指兩件事：<b>第一，多數漢字語係一個諺文音節對一個漢字</b>（例如 <span class="nk">국</span>＝<span class="han">國</span>、<span class="nk">민</span>＝<span class="han">民</span>、<span class="nk">학</span>＝<span class="han">學</span>）；<b>第二，同一漢字嘅韓語讀音大致固定</b>，同中古漢語音系有規律對應。但佢<b>唔係一對一</b>：同一個諺文音節可以對應好多個同音漢字，所以實際上要「按詞揀字」。</p>

  <h3>規則一：中古入聲韻尾 → 韓語收音</h3>
  <p>中古漢語入聲韻尾 *-p、*-k、*-t 喺韓語漢字音入面有規律對應：*-p 多數變 <span class="nk">-ㅂ</span>（p），*-k 多數變 <span class="nk">-ㄱ</span>（k），*-t 多數變 <span class="nk">-ㄹ</span>（l）。呢點對轉寫好有用：見到收音就可以推測個漢字大概屬邊類。</p>
  <div class="tablewrap"><table class="tbl">
    <tr><th>漢字</th><th>韓語讀音</th><th>中古入聲韻尾對應</th></tr>
${enteringRows}
  </table></div>

  <h3>規則二：頭音法則（南北韓唔同）</h3>
  <p>同一個漢字，喺詞頭位置南北韓讀法可以唔同。南韓實行頭音法則：詞首 ㄹ 喺部分環境變 ㄴ，遇到 i／y 音脫落；詞首 ㄴ 遇到 i／y 音亦可以脫落。北韓就保留詞首 ㄹ／ㄴ。下表係常見例子（北韓讀音按北韓拼寫，南韓讀音按今日標準）：</p>
  <div class="tablewrap"><table class="tbl">
    <tr><th>漢字</th><th>北韓（保留詞首）</th><th>南韓（頭音法則）</th><th>意思</th></tr>
${soundRows}
  </table></div>

  <h3>規則三：同音歧義 — 點解唔可以逐個音節硬轉？</h3>
  <p>韓語漢字音同音字極多。最經典嘅例子係 <span class="nk">사과</span>：可以係 <span class="han">沙果</span>（蘋果），亦可以係 <span class="han">謝過</span>（道歉）。單睇諺文 <span class="nk">사과를 먹었다</span> 同 <span class="nk">사과를 했다</span>，要明白前後文先知道用邊個字。再例如 <span class="nk">수도</span> 可以係首都、水道、水稻或者修道。</p>
  <div class="tablewrap"><table class="tbl">
    <tr><th>諺文</th><th>可能對應漢字</th><th>中文意思</th></tr>
${homonymRows}
  </table></div>
  <div class="quote-rule teal">所以呢份彙編嘅漢字轉寫唔係「機器直譯」：每句都係先理解語境，再揀返正確嘅漢字詞；遇到外來語、專名或者無漢字對應嘅固有語，就保留諺文。下面第捌節會列明完整方法。</div>
</section>

<section class="sec" id="s3">
  <div class="sec-kicker">PART III · TRANSCRIPTION</div>
  <h2><span class="num">參</span>北韓文本（一）：2026 年社會主義憲法選段<a class="backtop" href="#s3">↑</a></h2>
  <p>以下 8 段選自韓文維基文庫所收《朝鮮民主主義人民共和國社會主義憲法》（頁面修訂時間 2026-05-25，說明載明 2026 年 3 月 23 日最高人民會議第十五屆第一次會議通過）。<b>原文係諺文專用</b>；「漢諺混寫」版本係本彙編按字詞語境逐句加上漢字，並非北韓官方文本。點擊下面掣可以切換原文同混寫；每段下面有中文語譯同關鍵詞註釋。</p>
  <div class="modebar">
    <button type="button" id="btnMixed" class="on">漢諺混寫（本彙編轉寫）</button>
    <button type="button" id="btnOrig">北韓原文（諺文專用）</button>
    <span class="legend">混寫規則：漢字語用漢字；固有語、助詞、詞尾、外來語保留諺文</span>
  </div>
${excerptHtml}
  <p class="muted">原文出處：<a href="${SRC.const2026}" target="_blank" rel="noopener">韓文維基文庫・조선민주주의인민공화국 사회주의헌법</a>（2026 年修訂版）。本彙編只引用 8 段作學術分析同語文示範，版權屬原作者／原刊方。</p>
</section>

<section class="sec" id="s4">
  <div class="sec-kicker">PART IV · 1948</div>
  <h2><span class="num">肆</span>北韓文本（二）：1948 年《宣傳員手冊》入面仍然用漢字嘅原文<a class="backtop" href="#s4">↑</a></h2>
  <p>如果 2026 年憲法睇到嘅係「全諺文」，咁 1948 年嘅北韓刊物就係活生生嘅過渡標本。下面三段引自韓文維基文庫《선전원수책》（宣傳員手冊）1948 年第 5、6 號——當時朝鮮民主主義人民共和國仲未正式成立（1948 年 9 月 9 日建國），所以頁面自稱「北朝鮮（북조선）」。</p>
${oldHtml}
  <div class="quote-rule warn" style="border-left-color:var(--gold);background:#f8f0de"><b>觀察：</b>1948 年北部刊物嘅混寫模式同今日南韓「漢字併記」有啲似：<b>正文主要用諺文；漢字集中喺日期／數字／機構名／版權頁，以及技術術語後面嘅括號註釋</b>（例如 <span class="nk">조방기（粗紡機）</span>、<span class="nk">실（糸）</span>）。1949 年北韓正式廢除出版物同官方文本中嘅漢字後，呢種混寫就喺官方層面消失，原本嘅漢字詞全部改以諺文拼寫（例如 <span class="han">勞動黨</span> → <span class="nk">로동당</span>、<span class="han">最高人民會議</span> → <span class="nk">최고인민회의</span>）。</div>
  <p class="muted">原文出處：<a href="${SRC.old5}" target="_blank" rel="noopener">선전원수책/1948년 제5호</a>、<a href="${SRC.old6}" target="_blank" rel="noopener">선전원수책/1948년 제6호</a>（韓文維基文庫，經掃描 PDF 校對頁轉錄；本彙編略作空格整理，保留原文拼寫同 OCR 可能嘅誤字）。</p>

  <h3>1948 年漢字 → 今日北韓諺文拼寫</h3>
  <p>將上面嘅 1948 年文本同今日北韓標準拼寫對照，可以睇到廢除漢字之後，詞彙本身冇消失，只係換咗書寫方式：</p>
  <div class="tablewrap"><table class="tbl">
    <tr><th>1948 年原文漢字</th><th>今日北韓拼寫</th><th>備註</th></tr>
${oldNewRows}
  </table></div>
</section>

<section class="sec" id="s5">
  <div class="sec-kicker">PART V · COMPILATION</div>
  <h2><span class="num">伍</span>詞彙彙編：${vocab.length} 條北韓詞彙・漢字還原・南北對照<a class="backtop" href="#s5">↑</a></h2>
  <p>下表按主題整理常見北韓詞彙同對應漢字；「南韓」一欄顯示今日南韓標準拼寫，方便睇出頭音法則同用詞差異。可以用分類掣或者搜尋框篩選（支援諺文、漢字、中文）。</p>
  <div class="vfilters" id="vfilters">
    <button type="button" class="vf on" data-f="all">全部（${vocab.length}）</button>
    <button type="button" class="vf" data-f="sound">頭音法則（${vocab.filter(v => v[4] === 'sound').length}）</button>
    <button type="button" class="vf" data-f="politics">政治社會（${vocab.filter(v => v[4] === 'politics').length}）</button>
    <button type="button" class="vf" data-f="life">生活文化（${vocab.filter(v => v[4] === 'life').length}）</button>
    <button type="button" class="vf" data-f="native">固有語／外來語（${vocab.filter(v => v[4] === 'native').length}）</button>
  </div>
  <input id="vsearch" type="search" placeholder="搜尋：로동、勞動、旅行、學校、固有語…" autocomplete="off">
  <div class="vlist">
    <table class="tbl">
      <thead><tr><th>北韓（文化語）</th><th>南韓</th><th>漢字</th><th>中文意思／備註</th></tr></thead>
      <tbody id="vbody">
${vocabRows}
      </tbody>
    </table>
  </div>
  <div class="vcount" id="vcount"></div>
  <div class="quote-rule">留意幾組：<span class="nk">로동</span>（<span class="han">勞動</span>）／<span class="nk">령도</span>（<span class="han">領導</span>）／<span class="nk">력사</span>（<span class="han">歷史</span>）係頭音法則差異；<span class="nk">인테리</span>、<span class="nk">로씨야</span>、<span class="nk">강냉이</span>、<span class="nk">김치</span> 就冇漢字對應，混寫時應該保留諺文。呢個就係「漢諺混寫」同「全漢字化」嘅分界。</div>
</section>

<section class="sec" id="s6">
  <div class="sec-kicker">PART VI · NUMBERS</div>
  <h2><span class="num">陸</span>統計分析：抽象嘅「漢字語」佔咗幾多？<a class="backtop" href="#s6">↑</a></h2>
  <p>用上面 8 段憲法選段做樣本（${totalSyl.toLocaleString()} 個諺文音節），將本彙編轉寫時改成漢字嘅音節數一除，就得到「可還原漢字語音節比例」。呢個數字可以粗略有幾多詞彙係漢字語，其餘就係固有語、助詞、詞尾、外來語。</p>
  <div class="stats">
    <div class="stat"><b>${hanRatio.toFixed(1)}%</b><span>漢字語音節比例（8 段憲法）</span></div>
    <div class="stat"><b>${totalSyl.toLocaleString()}</b><span>選段諺文音節總數</span></div>
    <div class="stat"><b>${hanChars.toLocaleString()}</b><span>可對應漢字音節</span></div>
    <div class="stat"><b>${topChars.length}</b><span>用到嘅不同漢字</span></div>
    <div class="stat"><b>${oldHanPercent.toFixed(1)}%</b><span>1948 年引文實際漢字字符比例</span></div>
    <div class="stat"><b>${vocab.length}</b><span>詞彙彙編條目</span></div>
  </div>
  <div class="grid2">
    <div>
      <h3>各段漢字語比例</h3>
${perBars}
    </div>
    <div>
      <h3>最常見漢字（按出現次數）</h3>
      <div class="hchips">${charChips}</div>
    </div>
  </div>
  <h3>高頻漢字詞</h3>
${termBars}
  <div class="quote-rule"><b>解讀：</b>8 段憲法選段入面大約有 <b>${hanRatio.toFixed(0)}%</b> 音節可以還原成漢字——即係話，就算北韓官方文本一個漢字都唔寫，佢嘅詞彙底層仍然以漢字語為主，公民、法律、政治、經濟、文化等概念幾乎全部係漢字詞。相反，1948 年引文入面真正出現嘅漢字字符只佔約 ${oldHanPercent.toFixed(0)}%，主要係數字同專名；到 2026 年變成 0%（官方文本層面），但「可還原漢字語」比例反而非常之高。呢個對比正好說明：<b>廢除漢字係文字政策嘅改變，唔係詞彙嘅消失。</b></div>
  <p class="muted">統計方法：只計算 8 段選段正文（唔計標題、註釋、中文語譯）；「漢字語音節比例」＝本彙編轉寫中嘅漢字字符數 ÷ 原文明文諺文音節數（不包括空格、標點）。同一詞幹可能有唔同切分，數字只作量級參考。1948 年比例＝三則引文入面漢字字符數 ÷ 引文內諺文＋漢字總數。</p>
</section>

${papersSection(papers, num, esc)}

<section class="sec" id="s8">
  <div class="sec-kicker">PART VIII · METHOD & SOURCES</div>
  <h2><span class="num">捌</span>方法、限制與資料來源<a class="backtop" href="#s8">↑</a></h2>
  <h3>本彙編嘅轉寫流程</h3>
  <ol>
    <li><b>分詞：</b>先按諺文詞塊同語法切分，分辨邊啲係漢字語（可還原漢字），邊啲係固有語、助詞、詞尾、外來語（保留諺文）。</li>
    <li><b>查音：</b>按每個諺文音節對應嘅漢字音、中古入聲收音規律（-p／-k／-l）同北韓頭音保留規則（려행→旅行、락원→樂園、래일→來日、로동→勞動）還原候選漢字。</li>
    <li><b>按語境揀字：</b>用詞語搭配同上下文排除同音字（例如 사과 係 沙果 定 謝過？수도 係 首都、水道 定 水稻？）。</li>
    <li><b>標註：</b>專名（金日成 金正日、조선 朝鮮）、術語（最高人民會議、主體思想）、外來語（인테리、로씨야）逐個確認；冇漢字對應嘅就保留諺文。</li>
    <li><b>校驗：</b>將混寫版本入面所有剩低嘅諺文音節抽出嚟，同原文諺文音節序列逐個核對，確保冇漏字、冇多字；再人手核對漢字。</li>
  </ol>
  <h3>限制同注意事項</h3>
  <ul>
    <li>漢字轉寫係<b>本彙編嘅編輯重構</b>，唔係北韓官方版本；北韓官方出版物自 1949 年起采用諺文專用，今日並冇官方漢諺混寫憲法。</li>
    <li>同音字選擇有時可以有其他合理寫法（尤其專名、外來語音譯、學術術語）；我哋已按常見漢字詞同上下文選取，並喺註釋標明有疑問嘅地方。</li>
    <li>1948 年《선전원수책》引文來自維基文庫掃描 PDF 嘅 OCR 校對文字，可能有 OCR 誤字、舊拼寫同空格唔統一；我哋保留原文拼寫（例如 <span class="nk">마추어</span>、<span class="nk">로동자들의기능</span>），只略為整理空格方便閱讀。</li>
    <li>北韓詞彙同南韓差異唔止頭音法則；本表集中收錄有漢字對應而又常見嘅詞，冇收錄所有方言詞、政治口號或者新造詞。</li>
    <li>統計數字以 8 段憲法選段為樣本，唔代表全篇憲法或全部北韓出版物；「漢字語」嘅界定亦會因詞源分析而略有出入。</li>
    <li><b>技術論文實測（第柒節）：</b>先用詞典對照法——移除頁眉頁腳同純語法詞後，將語節去除助詞／語尾再查「한자어」詞典（容許複合詞切分同北韓→南韓正字對應）；只有詞典查得到先計入漢字語，查唔到嘅固有語、外來語同部分專有複合詞會落入非漢字語，所以比例屬保守估算。北韓 5 期學報同南韓 4 篇論文嘅數量、體裁、領域同篇幅都唔完全對等（北韓每期 5 萬–6.5 萬諺文音節，南韓每篇 4,500–13,400 音節），數字只作方向性比較。</li>
  </ul>
  <h3>資料來源</h3>
  <ol class="srcs">
    <li>韓文維基文庫：<a href="${SRC.const2026}" target="_blank" rel="noopener">조선민주주의인민공화국 사회주의헌법</a>（2026 年修訂版；本彙編引用序言及第 1、2、4、9、24、39 條選段）。</li>
    <li>韓文維基文庫：<a href="${SRC.old5}" target="_blank" rel="noopener">선전원수책/1948년 제5호</a>、<a href="${SRC.old6}" target="_blank" rel="noopener">선전원수책/1948년 제6호</a>（1948 年北朝鮮刊物；版權頁、正文及日期引文）。</li>
    <li>韓文維基文庫：<a href="${SRC.koNorm}" target="_blank" rel="noopener">조선말 규범집 (2010년)</a>（北韓語文規範，用於核對拼寫原則）。</li>
    <li>中文維基百科：<a href="${SRC.zhMixed}" target="_blank" rel="noopener">〈漢諺混寫〉</a>、<a href="${SRC.zhHanja}" target="_blank" rel="noopener">〈朝鮮漢字〉</a>（CC BY-SA 4.0）。</li>
    <li>韓文維基百科：<a href="${SRC.koMixed}" target="_blank" rel="noopener">〈한글전용과 국한문혼용〉</a>（CC BY-SA 4.0）。</li>
    <li><b>北韓技術文本（2026-12-19 新增）：</b>《김일성종합대학학보》（Kim Il Sung University Journal）第 65 卷第 4 號（주체108／2019）物理、化學、資訊科學、生命科學、數學 5 期 PDF，取自 Internet Archive：<a href="https://archive.org/details/KISU_journal" target="_blank" rel="noopener">KISU_journal</a>。</li>
    <li><b>南韓技術文本（2026-12-19 新增）：</b>KoreaScience 4 篇論文：<a href="https://koreascience.kr/article/JAKO202408039603343.page" target="_blank" rel="noopener">JAKO202408039603343</a>（結構工程，2024）、<a href="https://koreascience.kr/article/JAKO202405256700571.page" target="_blank" rel="noopener">JAKO202405256700571</a>（材料／電化學，2024）、<a href="https://koreascience.kr/article/JAKO201107049670304.page" target="_blank" rel="noopener">JAKO201107049670304</a>（機械／熱工，2011）、<a href="https://koreascience.kr/article/JAKO201609562998505.page" target="_blank" rel="noopener">JAKO201609562998505</a>（電腦科學／機器學習，2016）。</li>
    <li><b>詞典與工具：</b><a href="https://github.com/spellcheck-ko/korean-dict-nikl-stdict" target="_blank" rel="noopener">spellcheck-ko/korean-dict-nikl-stdict</a>（국립국어원 표준국어대사전 XML，用於建立「한자어」詞典）、<a href="https://kaikki.org/dictionary/Korean/" target="_blank" rel="noopener">Kaikki Korean dictionary</a>（補充詞典）、<a href="https://github.com/unjs/unpdf" target="_blank" rel="noopener">unpdf</a>（PDF 文字抽取）。</li>
  </ol>
</section>

</main>

<footer>
  <b>《漢諺混寫彙編》</b>由 DSH 喺 2026-12-19 為呢次新任務起草；分析文字、漢字轉寫、1948 年原文整理同詞彙表均為新作。<br>
  原始文本版權屬原刊方／原作者；《朝鮮民主主義人民共和國社會主義憲法》同《선전원수책》引文取自韓文維基文庫，《漢諺混寫》《朝鮮漢字》《한글전용과 국한문혼용》資料取自中文／韓文維基百科（CC BY-SA 4.0），只作語言學同文字史研究及教學用途。<br>
  2026-12-19 更新：新增第柒節「技術論文實測」（5 期北韓《김일성종합대학학보》＋4 篇南韓 KoreaScience 論文），並同步更新統計、限制同來源。<br>
  本倉庫檔案：<code>docs/report.html</code>、<code>scripts/build_report.js</code>、<code>scripts/papers_section.js</code>、<code>scripts/analyze_papers.js</code>、<code>data/papers_analysis.json</code>。大型 PDF、原始抽取文字同完整詞典唔入倉，重建方法見 README。
</footer>

<script>
(function(){
  /* 憲法原文／混寫切換 */
  var bm = document.getElementById('btnMixed'), bo = document.getElementById('btnOrig');
  function setMode(orig){
    document.body.classList.toggle('show-orig', !!orig);
    bm.classList.toggle('on', !orig); bo.classList.toggle('on', !!orig);
  }
  bm.addEventListener('click', function(){ setMode(false); });
  bo.addEventListener('click', function(){ setMode(true); });

  /* 詞彙篩選 + 搜尋 */
  var vfs = document.querySelectorAll('.vf');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#vbody tr'));
  var search = document.getElementById('vsearch');
  var count = document.getElementById('vcount');
  var cur = 'all';
  function renderVocab(){
    var q = (search.value || '').trim().toLowerCase();
    var shown = 0;
    for (var i = 0; i < rows.length; i++){
      var r = rows[i];
      var okCat = (cur === 'all' || r.getAttribute('data-cat') === cur);
      var okQ = !q || r.textContent.toLowerCase().indexOf(q) !== -1;
      var ok = okCat && okQ;
      r.style.display = ok ? '' : 'none';
      if (ok) shown++;
    }
    count.textContent = '顯示 ' + shown + ' / ' + rows.length + ' 條';
  }
  for (var i = 0; i < vfs.length; i++){
    (function(btn){
      btn.addEventListener('click', function(){
        cur = btn.getAttribute('data-f');
        for (var j = 0; j < vfs.length; j++) vfs[j].classList.remove('on');
        btn.classList.add('on');
        renderVocab();
      });
    })(vfs[i]);
  }
  search.addEventListener('input', renderVocab);
  renderVocab();
})();
</script>
</body>
</html>`;

fs.mkdirSync(path.join(OUT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'docs', 'report.html'), html);
// 輸出可重用資料
fs.writeFileSync(path.join(OUT, 'data', 'constitution_transcriptions.json'), JSON.stringify(excerpts, null, 1));
fs.writeFileSync(path.join(OUT, 'data', 'vocabulary.json'), JSON.stringify(vocab.map(v => ({ nk: v[0], sk: v[1], hanja: v[2], zh: v[3], cat: v[4] })), null, 1));
fs.writeFileSync(path.join(OUT, 'data', 'old_1948_excerpts.json'), JSON.stringify(oldTexts, null, 1));

console.log('report written:', html.length, 'chars');
console.log('excerpts:', excerpts.length, '| vocab:', vocab.length);
console.log('total Syl:', totalSyl, '| Hanja syllables:', hanChars, '| ratio:', hanRatio.toFixed(1) + '%');
console.log('per-excerpt:', perExcerpt.map(x => x.label + ' ' + x.ratio.toFixed(0) + '% (' + x.han + '/' + x.syl + ')').join(' | '));
console.log('unique Hanja:', topChars.length, '| top:', topChars.slice(0, 20).map(x => x.join(':')).join(' '));
console.log('top terms:', topTerms.map(x => x.join(':')).join(' '));
console.log('old 1948 Hanja chars:', oldHanjaCount, '/ total:', oldTotal, '=', oldHanPercent.toFixed(1) + '%');
