# 漢諺混寫彙編 · Hanja–Hangul Mixed Script Compendium
**以朝鮮民主主義人民共和國文本為例的分析與彙編**  
*Analysis and compilation of Korean mixed script (국한문혼용 / 國漢文混用), with North Korean texts and a South/North Korean technical-paper study*

[![Korean](https://img.shields.io/badge/language-한국어%20%2F%20漢字-1f3a5f)](#)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey)](https://creativecommons.org/licenses/by-nc-sa/4.0/)
[![Original work: DeepSeek](https://img.shields.io/badge/original%20work-DeepSeek-4d6bfe)](#授權與來源)

一份關於「漢字＋諺文」混寫制度嘅原創分析同文本彙編：

1. **導論與歷史**：1443 訓民正音 → 1894 甲午更張 → 1948 北部過渡期 → 1949 北韓廢除漢字 → 南韓 1970 教科書政策 → 今日南北韓對比。
2. **對照原理**：諺文音節 ↔ 漢字音、中古入聲 *-p／*-k／*-t → 韓語收音 -ㅂ／-ㄱ／-ㄹ、南北韓頭音法則、同音歧義（사과＝沙果／謝過）。
3. **2026 年北韓社會主義憲法選段**：8 段（序言第 1、2 段＋第 1、2、4、9、24、39 條）由諺文專用原文轉寫成漢諺混寫；593 個音節中有 **399 個可還原漢字（67.3%）**、用到 132 個不同漢字；附中文語譯、關鍵詞註釋，網頁可一鍵切換「原文／混寫」。
4. **1948 年北韓《선전원수책》（宣傳員手冊）**：第 5、6 號原文，包括全漢字版權頁同正文嘅漢字數字、括號漢字技術詞（粗紡機、糸…），同今日北韓拼寫對照。
5. **98 條詞彙彙編**：分頭音法則（26）、政治社會（36）、生活文化（28）、固有語／外來語（8），可搜尋、可分類篩選。
6. **技術論文實測（2026-12-19 新增）**：5 期北韓《김일성종합대학학보》（2019 年第 65 卷第 4 號，物理／化學／資訊科學／生命科學／數學）＋4 篇南韓 KoreaScience 理工論文，量度漢字語密度。
7. **方法、限制與完整來源**。

> 📖 **閱讀報告：[\`docs/report.html\`](docs/report.html)**（單一 HTML，可離線開；GitHub Pages 入口 `docs/index.html`）

## 核心數字
| 分析 | 結果 |
|---|---:|
| 2026 憲法 8 段選段 | 593 個諺文音節 → 399 個漢字語音節（**67.3%**） |
| 1948 年引文實際漢字字符佔比 | 約 33.2%（主要係版權頁、漢字數字、專名） |
| 詞彙彙編 | 98 條（另有 1948→今日拼寫對照 14 條） |
| 北韓 5 期理工學報・漢字語語節比例 | **56.9%**（54.6%–61.8%） |
| 南韓 4 篇理工論文・漢字語語節比例 | **67.7%**（66.1%–72.0%） |
| 兩地差距 | 約 10.8 個百分點（每一篇南韓論文都高過任何一期北韓學報） |
| 北韓樣本實際漢字字元 | 480 個（全部喺中文／日文參考文獻，韓文正文 0 個） |
| 南韓樣本實際漢字字元 | 0 個 |

### 技術論文樣本
- **北韓（5 期）**：《김일성종합대학학보》（Journal of Kim Il Sung University）第 65 卷第 4 號，주체108／2019：물리학（物理）、화학（化學）、정보과학（資訊科學）、생명과학（生命科學）、수학（數學）。
- **南韓（4 篇，KoreaScience）**：
  - `JAKO202408039603343` — 구조공학（結構工程，2024）
  - `JAKO202405256700571` — 재료／전기화학（材料／電化學，2024）
  - `JAKO201107049670304` — 기계／열공학（機械／熱工，2011）
  - `JAKO201609562998505` — 컴퓨터과학／기계학습（電腦科學／機器學習，2016）

## 目錄結構
```
korean-mixed-script/
├── README.md · LICENSE · NOTICE.md · .gitignore
├── docs/
│   ├── index.html               # GitHub Pages 入口
│   └── report.html              # 完整彙編（由 scripts/build_report.js 產生）
├── scripts/
│   ├── fetch.js                 # 由 Wikisource／Wikipedia API 抓取原始文本 → data/
│   ├── fetch2.js                # 抓取 1948 年刊物 OCR 文本＋조선말 규범집 子頁
│   ├── build_lexicon.js         # 由 Kaikki Korean jsonl.gz 建「한자어」詞典 A
│   ├── build_lexicon2.js        # 由 표준국어대사전 XML 建完整詞典 B（258,972 條）
│   ├── extract_pdf_text.mjs     # 以 unpdf 抽取 PDF 文字（需 npm install unpdf）
│   ├── analyze_papers.js        # 技術論文漢字語密度分析器
│   ├── papers_section.js        # 報告第柒節「技術論文實測」HTML 產生模組
│   └── build_report.js          # 主報告產生器 → docs/report.html
├── data/
│   ├── constitution_transcriptions.json  # 2026 憲法 8 段：原文／混寫／語譯／註釋
│   ├── old_1948_excerpts.json            # 1948 年 선전원수책 引文
│   ├── 1948_5.txt、1948_6.txt            # 《선전원수책》1948 年第 5、6 號 Wikisource OCR 全文
│   ├── vocabulary.json                   # 98 條詞彙彙編
│   ├── papers_analysis.json              # 9 份論文樣本統計、高頻詞、未匹配詞
│   ├── source_pages.json                 # Wikisource 原始頁面 wikitext（憲法、1948 刊物、규범집）
│   ├── encyclopedia.json                 # 中文／韓文維基百科背景條目摘要
│   ├── ko_sino_lexicon.json              # 14,006 條 Sin-Korean 詞典（來自 Kaikki／Wiktionary）
│   ├── ko_sino_lexicon_full.json         # 258,972 條完整詞典（표준국어대사전 + Kaikki）
│   ├── dprk/                             # 北韓《김일성종합대학학보》5 期 PDF + 抽取文字
│   └── rok/                              # 南韓 KoreaScience 5 篇 PDF + 抽取文字
└── vendor/
    ├── stdict.tar.gz                     # 표준국어대사전 XML 壓縮檔（45MB；解壓即 vendor/stdict/）
    ├── kaikki-ko.jsonl.gz                # Kaikki Korean Wiktionary dump
    ├── stdict_sample.xml                 # 표준국어대사전 樣本
    └── unpdf/                            # PDF 文字抽取工具（MIT）
```

### 為咩有啲檔案唔入倉？
完整第三方資料（論文 PDF、完整詞典、辭典壓縮檔）而家**已收入 repo**。唯一仍然排除嘅係
`vendor/stdict/` 解壓後嘅 XML 資料夾（約 442MB）——因為 `vendor/stdict.tar.gz`（45MB）已經
包含同一批 XML，解壓即可還原，冇必要重複存放。

| 排除檔案 | 原因 | 重建方法 |
|---|---|---|
| `vendor/stdict/`（약 442MB XML） | 同 `vendor/stdict.tar.gz` 重複，體積大 | `tar -xzf vendor/stdict.tar.gz -C vendor/stdict --strip-components=1` |

## 重建步驟
要求：**Node.js 24+**；處理論文 PDF 需要 `npm install unpdf`（需網絡）；重新抓取原始文本（`fetch.js`／`fetch2.js`）需連線 Wikimedia。

### A. 只重新產生報告（資料已包含喺 `data/`）
```bash
node scripts/build_report.js
# 輸出 docs/report.html；同時重寫 data/constitution_transcriptions.json 等衍生 JSON
```

### B. 重新抓取原始文本
```bash
node scripts/fetch.js    # → data/source_pages.json, data/encyclopedia.json
node scripts/fetch2.js   # → data/1948_5.txt, data/1948_6.txt
# Wikimedia API 有速率限制；腳本已加延遲／退避，請唔好高頻重試
```

### C. 重建詞典
`vendor/` 已包含 `kaikki-ko.jsonl.gz` 同 `stdict.tar.gz`，直接重建即可：

```bash
node scripts/build_lexicon.js        # → data/ko_sino_lexicon.json（14,006 條；讀 vendor/kaikki-ko.jsonl.gz）

# 解壓 표준국어대사전 XML 到 vendor/stdict/（已 gitignore）
mkdir -p vendor/stdict
tar -xzf vendor/stdict.tar.gz -C vendor/stdict --strip-components=1
node scripts/build_lexicon2.js       # → data/ko_sino_lexicon_full.json（258,972 條）
```

### D. 重跑技術論文實測
論文 PDF 已收入 `data/dprk/raw/` 同 `data/rok/raw/`，只需抽文字再分析：

```bash
npm install unpdf
node scripts/extract_pdf_text.mjs data/dprk/raw/*.pdf data/rok/raw/*.pdf
# 每個 PDF 會生成同名 *_text.txt（已收入 repo）
node scripts/analyze_papers.js   # → data/papers_analysis.json
node scripts/build_report.js     # → docs/report.html
```

## 方法與注意事項
### 漢字轉寫（第參、肆節）
- 轉寫係**本彙編嘅編輯重構**，唔係北韓官方版本。北韓官方出版物自 1949 年起採用諺文專用，今日並冇官方漢諺混寫憲法。
- 流程：分詞 → 查音（漢字音、入聲收音規律、北韓頭音保留）→ 按語境揀同音字 → 標註專名／術語／外來語 → 校驗（原文音節數＝混寫剩餘諺文音節＋漢字數）。
- 1948 年《선전원수책》引文來自維基文庫掃描 PDF 嘅 OCR 校對文字，可能有 OCR 誤字；保留原文拼寫（如 `마추어`、`로동자들의기능`），只略為整理空格。
- 同音字選擇可能有其他合理寫法（尤其專名）；有疑問嘅地方已喺報告註釋標明。

### 技術論文漢字語密度（第柒節）
- **定義**：「漢字語語節比例」＝去除助詞／語尾後對應到「한자어」詞典嘅 2 音節以上語節 ÷ 全部可分析語節（已扣純助詞、語尾、輕動詞）。「詞幹音節比例」＝已辨識漢字語詞幹音節 ÷ 全部諺文音節。
- **詞典**：국립국어원 표준국어대사전 XML（321,128 條「한자어」條目 → 258,972 個詞形）＋ Kaikki Korean 補充；以 `analyze_papers.js` 入面嘅 stoplist 排除固有語／外來語冷僻同音漢字詞，並支援北韓→南韓頭音對應同複合詞切分。
- **清除雜訊**：移除頁眉頁腳等重複行；只計韓文語節，英文摘要、數字、公式同英文參考文獻唔計。
- **限制**：詞典查唔到嘅專有複合詞會當非漢字語，所以比例屬保守估算；北韓 5 期學報（每期 5.0–6.5 萬諺文音節，包含多篇論文同目錄、圖表說明）同南韓 4 篇單篇論文（每篇 4,500–13,400 音節）嘅數量、體裁、領域唔完全對等；差距只宜作方向性比較。北韓文本中少量實際漢字全部出自中文／日文參考文獻，韓文正文 0 個漢字。

## 原始語料保留情況
- **已收入 GitHub repo**：
  - `data/source_pages.json`（118,763 B）：2026 年憲法全文（26,437 字元）、2016 年憲法全文（26,019 字元）、1948 年《선전원수책》第 5、6 號 Wikisource 頁面同《조선말 규범집》目錄（合共 6 頁原始 wikitext）。
  - `data/1948_5.txt`、`data/1948_6.txt`（約 50 KB + 48 KB）：1948 年《선전원수책》第 5、6 號 Wikisource OCR 全文。
  - `data/encyclopedia.json`（62 KB）：中文／韓文維基百科 6 篇背景條目全文 extract（CC BY-SA）。
  - `data/ko_sino_lexicon.json`（327 KB）：由 Kaikki／Wiktionary 衍生嘅 14,006 條「한자어」詞典。
  - `data/ko_sino_lexicon_full.json`（6.6 MB）：由 표준국어대사전 + Kaikki 衍生嘅 258,972 條完整詞典。
  - `data/dprk/`（約 71 MB）：北韓《김일성종합대학학보》5 期 PDF + 抽取文字。
  - `data/rok/`（約 9.6 MB）：南韓 KoreaScience 5 篇 PDF + 抽取文字（其中 4 篇用於分析）。
  - `vendor/`（約 75 MB）：`stdict.tar.gz`（45 MB）、`kaikki-ko.jsonl.gz`（21 MB）、`stdict_sample.xml`、`unpdf/`。
- **仍然排除**：`vendor/stdict/` 解壓後 XML（442 MB，可由 `stdict.tar.gz` 還原）、1948 年頁面渲染 HTML（約 150 KB，`.txt` 已收入）、更舊版本 Wikisource 歷史修訂全文、其他年份期刊、原始掃描 PDF 以外嘅圖像。

## 授權與來源
- **原創工作（代碼、報告文字、漢字轉寫、彙編整理）**：均由 **DeepSeek** 生成，依 **CC BY-NC-SA 4.0**（https://creativecommons.org/licenses/by-nc-sa/4.0/）授權；詳見 `LICENSE`。
- **授權範圍聲明**：本協議**僅適用於原創工作**；第三方資料（論文 PDF、詞典、辭典壓縮檔等）**不受 CC BY-NC-SA 覆蓋**，其著作權／資料庫權利仍屬原權利人，僅供學術／語言學分析與復現用途收錄（版權法律避險）。詳見 `LICENSE` 末段及 `NOTICE.md`。
- **引文來源**：韓文維基文庫《조선민주주의인민공화국 사회주의헌법》（2026 年修訂版）、《선전원수책》1948 年第 5、6 號（只引用短段作學術分析）；中文維基百科〈漢諺混寫〉〈朝鮮漢字〉、韓文維基百科〈한글전용과 국한문혼용〉（CC BY-SA 4.0）。
- **詞典使用**：`data/ko_sino_lexicon.json` 由 Kaikki.org／English Wiktionary 資料衍生（CC BY-SA 4.0，署名歸 Wiktionary 貢獻者）；`data/ko_sino_lexicon_full.json` 由 국립국어원 표준국어대사전 XML 衍生（經 `spellcheck-ko/korean-dict-nikl-stdict` 鏡像），底層辭典資料權利歸原權利人。
- **技術論文**：`data/dprk/`、`data/rok/` 已收入完整 PDF 同抽取文字（供復現用）；論文版權屬各刊／作者，請遵守各刊版權條款。
- 完整來源清單見 `NOTICE.md` 及報告第捌節。
