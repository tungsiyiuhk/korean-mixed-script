import fs from 'node:fs';
import { extractText, getDocumentProxy } from 'unpdf';
for (const file of process.argv.slice(2)) {
  const buf = fs.readFileSync(file);
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const res = await extractText(pdf, { mergePages: true });
  const text = Array.isArray(res.text) ? res.text.join('\n') : res.text;
  const out = file.replace(/\.pdf$/i, '_text.txt');
  fs.writeFileSync(out, text);
  const han = (text.match(/[\uac00-\ud7a3]/g) || []).length;
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  console.log(file, 'pages', res.totalPages, '| chars', text.length, '| hangul', han, '| hanja', cjk, '| latin', latin);
  console.log('--- preview ---\n' + text.slice(0, 700).replace(/\n+/g, '\n'));
}
