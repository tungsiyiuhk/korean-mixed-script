'use strict';
module.exports = function papersSection(papers, num, esc) {
  const S = papers.summary;
  const KNOWN = {
    '리용': '利用', '이용': '利用', '방법': '方法', '영향': '影響', '연구': '硏究', '진행': '進行', '결과': '結果',
    '선행연구': '先行硏究', '기초': '基礎', '각각': '各各', '론문': '論文', '계산': '計算', '정의': '定義',
    '제기': '提起', '온도': '溫度', '합성': '合成', '제조': '製造', '표시': '表示', '측정': '測定', '변화': '變化',
    '모형': '模型', '구성': '構成', '물질량비': '物質量比', '처리': '處理', '농도': '濃度', '정보과학': '情報科學',
    '물리학': '物理學', '화학': '化學', '생명과학': '生命科學', '수학': '數學', '반응시간': '反應時間',
    '기계학습': '機械學習', '적용': '適用', '사용': '使用', '학습': '學習', '시험체': '試驗體', '성능': '性能',
    '발생': '發生', '실험': '實驗', '분석': '分析', '박리': '剝離', '기법': '技法', '분류': '分類',
    '보강': '補強', '구조': '構造', '층간변위비': '層間變位比', '정방향': '正方向', '부방향': '負方向',
    '유효강성': '有效剛性', '전기화학': '電氣化學', '최대하중': '最大荷重', '방식': '方式', '정확': '正確',
    '개선': '改善', '분야': '分野', '열전도': '熱傳導', '열전도도': '熱傳導度', '극저온': '極低溫',
    '냉동기': '冷凍機', '열유입량': '熱流入量', '계측선': '計測線', '시편': '試片', '저온부': '低溫部',
    '고온부': '高溫部', '흑연': '黑鉛', '전압': '電壓', '수율': '收率', '전극': '電極', '산화': '酸化',
    '결함': '缺陷', '생산': '生産', '인가': '印加', '극성': '極性', '변환': '變換', '전해질': '電解質',
    '특성': '特性', '품질': '品質', '산소': '酸素', '열전달': '熱傳達', '정확도': '正確度', '예측': '豫測',
    '입력': '入力', '출력': '出力', '인공신경망': '人工神經網', '응용': '應用', '향상': '向上', '단계': '段階',
    '사례': '事例', '선택': '選擇', '의학': '醫學', '공학': '工學', '논문': '論文', '교체': '交替', '도달': '到達',
    '이후': '以後', '하부': '下部', '상부': '上部', '발생': '發生', '초기': '初期', '확인': '確認', '종료': '終了',
    '전단균열': '剪斷龜裂', '균열': '龜裂', '구조물': '構造物', '내진성능': '耐震性能', '강성': '剛性',
    '강성비': '剛性比', '무보강': '無補強', '보강공법': '補強工法', '시험체': '試驗體'
  };
  function topWords(region, n) {
    const m = {};
    for (const r of papers.results.filter(x => x.region === region)) {
      for (const x of r.matched) m[x.stem] = (m[x.stem] || 0) + x.count;
    }
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
  }
  const dprkTop = topWords('DPRK', 18), rokTop = topWords('ROK', 18);
  const wordChips = arr => arr.map(([w, c]) => `<span class="pword">${KNOWN[w] ? `<b class="han">${KNOWN[w]}</b>` : ''}<span class="nk">${esc(w)}</span><em>${c}</em></span>`).join('');
  const rows = papers.results.map(p => `<tr>
    <td><span class="reg ${p.region === 'DPRK' ? 'reg-dprk' : 'reg-rok'}">${p.region === 'DPRK' ? '北韓' : '南韓'}</span></td>
    <td>${esc(p.field)}</td>
    <td><b>${esc(p.title)}</b><br><span class="mut">${esc(p.journal)}${p.issue ? ', ' + esc(p.issue) : ''} · ${esc(p.year)}</span></td>
    <td class="r">${num(p.hangulSyllables)}</td>
    <td class="r">${num(p.tokens)}</td>
    <td class="r"><b>${p.share.toFixed(1)}%</b></td>
    <td class="r">${p.sinoStemSyllableShare.toFixed(1)}%</td>
    <td class="r">${p.actualHanjaChars}</td>
  </tr>`).join('\n');
  const bars = papers.results.map(p => `<div class="bar-row"><span class="bar-lab">${p.region === 'DPRK' ? '北韓' : '南韓'}・${esc(p.field)}</span><span class="bar-track"><i class="bar-fill" style="width:${p.share.toFixed(1)}%;background:${p.region === 'DPRK' ? '#a8321f' : '#1f3a5f'}"></i></span><span class="bar-val"><b>${p.share.toFixed(1)}%</b> <em>${num(p.tokens)} 語節</em></span></div>`).join('\n');
  const gap = S.rok.share - S.dprk.share;
  const stemGap = S.rok.stemSyllableShare - S.dprk.stemSyllableShare;
  const dprkHanja = papers.results.filter(x => x.region === 'DPRK').reduce((a, x) => a + x.actualHanjaChars, 0);
  const rokHanja = papers.results.filter(x => x.region === 'ROK').reduce((a, x) => a + x.actualHanjaChars, 0);
  return `<section class="sec" id="s7">
  <div class="sec-kicker">PART VII · PAPERS · 2026-12-19 新增</div>
  <h2><span class="num">柒</span>技術論文實測：南北韓理工論文入面有幾多漢字詞？<a class="backtop" href="#s7">↑</a></h2>
  <p>為咗唔止停留喺憲法同詞彙表，本次新增 <b>${papers.results.length} 份南北韓理工文本</b>：北韓 <b>5 期</b>《김일성종합대학학보》（金日成綜合大學學報，주체108／2019 年第 65 卷第 4 號，物理、化學、資訊科學、生命科學、數學各一期，每期收多篇論文），南韓 <b>4 篇</b>單篇論文（結構工程、材料／電化學、機械／熱工、電腦科學／機器學習）。全部由 PDF 原文抽取文字；只計韓文語節，英文摘要、數字同公式唔計，並已移除頁眉頁腳等重複行。</p>
  <div class="stats">
    <div class="stat"><b>${S.dprk.share.toFixed(1)}%</b><span>北韓理工文本・漢字語語節比例</span></div>
    <div class="stat"><b>${S.rok.share.toFixed(1)}%</b><span>南韓理工文本・漢字語語節比例</span></div>
    <div class="stat"><b>+${gap.toFixed(1)} pp</b><span>南韓較北韓高（百分點）</span></div>
    <div class="stat"><b>${S.dprk.stemSyllableShare.toFixed(1)}%</b><span>北韓・漢字語詞幹音節比例</span></div>
    <div class="stat"><b>${S.rok.stemSyllableShare.toFixed(1)}%</b><span>南韓・漢字語詞幹音節比例</span></div>
    <div class="stat"><b>${papers.results.length}</b><span>樣本數（北韓 5 期／南韓 4 篇）</span></div>
  </div>
  <div class="tablewrap"><table class="tbl">
    <tr><th>地區</th><th>領域</th><th>論文／期刊</th><th class="r">諺文音節</th><th class="r">分析語節</th><th class="r">漢字語語節</th><th class="r">詞幹音節</th><th class="r">實際漢字字元</th></tr>
${rows}
  </table></div>
  <p class="muted">「漢字語語節比例」＝去除助詞／語尾後對應到「한자어」詞典嘅 2 音節以上語節 ÷ 全部可分析語節（已扣純助詞、語尾、輕動詞）。「詞幹音節比例」＝已辨識漢字語詞幹音節 ÷ 全部諺文音節。兩項都係保守估算：詞典查唔到嘅專有複合詞會當非漢字語。北韓 5 期學報合共只有 ${dprkHanja} 個實際漢字字元（全部出自中文／日文參考文獻，韓文正文 0 個），南韓 4 篇論文 ${rokHanja} 個。</p>

  <h3>每份樣本嘅漢字語語節比例</h3>
${bars}

  <div class="grid2">
    <div class="box"><b class="t">北韓理工文本・高頻漢字語（Top 18）</b><div class="pwords">${wordChips(dprkTop)}</div></div>
    <div class="box"><b class="t">南韓理工文本・高頻漢字語（Top 18）</b><div class="pwords">${wordChips(rokTop)}</div></div>
  </div>

  <div class="quote-rule"><b>觀察：</b>南韓 4 篇論文嘅漢字語語節比例介乎 <b>${Math.min(...papers.results.filter(x => x.region === 'ROK').map(x => x.share)).toFixed(1)}%–${Math.max(...papers.results.filter(x => x.region === 'ROK').map(x => x.share)).toFixed(1)}%</b>，北韓 5 期學報介乎 <b>${Math.min(...papers.results.filter(x => x.region === 'DPRK').map(x => x.share)).toFixed(1)}%–${Math.max(...papers.results.filter(x => x.region === 'DPRK').map(x => x.share)).toFixed(1)}%</b>；每一份南韓樣本都高過任何一份北韓樣本，整體差距約 <b>${gap.toFixed(1)} 個百分點</b>（詞幹音節比例差 ${stemGap.toFixed(1)} 個百分點）。就算北韓官方文本完全唔寫漢字，佢嘅理工術語仍然有超過一半係漢字語——例如 <span class="han">物理學</span> <span class="nk">물리학</span>、<span class="han">反應溫度</span> <span class="nk">반응온도</span>、<span class="han">情報科學</span> <span class="nk">정보과학</span>、<span class="han">生命科學</span> <span class="nk">생명과학</span>、<span class="han">物質量比</span> <span class="nk">물질량비</span>；南韓論文就有更多漢字語複合詞，例如 <span class="han">機械學習</span> <span class="nk">기계학습</span>、<span class="han">電氣化學</span> <span class="nk">전기화학</span>、<span class="han">層間變位比</span> <span class="nk">층간변위비</span>、<span class="han">熱傳導度</span> <span class="nk">열전도도</span>。</div>
  <div class="quote-rule teal"><b>點解北韓低啲？</b>可能同北韓「文化語」規範傾向用固有語、減少漢字式複合詞有關（北韓文本入面常見固有語 <span class="nk">그림・기둥・한가지・거둠률</span> 同外來語 <span class="nk">카드미움・그래핀・알고리즘・데이터・시스템</span>），亦可能受體裁影響：北韓樣本係整期學報（包括目錄、圖表說明、公式前後文字、參考文獻），南韓樣本係單篇論文。另外本方法係「詞典查得到先算漢字語」，北韓專有術語可能漏判，所以差距只宜視為方向性參考。</div>
  <p class="muted">新增加工檔案：<code>data/papers_analysis.json</code>（逐份樣本統計）、<code>data/ko_sino_lexicon_full.json</code>（258,972 條「한자어」詞典）、<code>analyze_papers.js</code>（分析器）、<code>build_lexicon2.js</code>（詞典建構）、<code>data/dprk/raw/</code> 同 <code>data/rok/raw/</code>（PDF 同抽取文字）。</p>
</section>`;
};
