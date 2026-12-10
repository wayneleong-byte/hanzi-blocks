// 把模組來源打包成一個可以直接雙擊開啟嘅 HTML（老師 / 家長唔使起伺服器）
// 用法：node build.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const ORDER = ['data', 'core', 'analyze', 'lab', 'play', 'atlas', 'prep', 'theory', 'main'];
const VAR = { data: '__D', core: '__C', analyze: '__A', lab: '__L', play: '__P', atlas: '__T', prep: '__R', theory: '__Y', main: '__M' };

function transform(name) {
  let src = fs.readFileSync(path.join(ROOT, 'js', `${name}.js`), 'utf8');
  const exported = new Set();

  src = src.replace(/import\s*\{([\s\S]*?)\}\s*from\s*'\.\/(\w+)\.js';?/g, (_, names, mod) => {
    const list = names.split(',').map((s) => s.trim()).filter(Boolean);
    return `const { ${list.join(', ')} } = ${VAR[mod]};`;
  });

  src = src.replace(/export\s+(const|let|function)\s+([A-Za-z_$][\w$]*)/g, (_, kind, id) => {
    exported.add(id);
    return `${kind} ${id}`;
  });

  const body = src.trim();
  const ret = exported.size ? `\nreturn { ${[...exported].join(', ')} };` : '';
  return `const ${VAR[name]} = (() => {\n${body}${ret}\n})();`;
}

const css = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');
const js = ORDER.map(transform).join('\n\n');
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

html = html.replace('<link rel="stylesheet" href="css/style.css">', () => `<style>\n${css}\n</style>`);
html = html.replace('<script type="module" src="js/main.js"></script>', () => `<script>\n${js}\n</script>`);

const out = path.join(ROOT, '漢字積木.html');
fs.writeFileSync(out, html, 'utf8');
console.log(`built ${out} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);