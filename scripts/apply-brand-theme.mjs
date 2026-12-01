// Run in the latest complete EC Beauty source checkout after copying the three
// shared site-brand-header.css / site-brand-header.js / site-theme.css files.
// This only adds the shared presentation layer; routes and staff access stay intact.
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
for (const relative of ['body-balance-site/body-balance.html', 'skincare-immersive/index.html']) {
  const filename = path.join(root, relative);
  if (!fs.existsSync(filename)) { console.log(`Not present in this checkout: ${relative}`); continue; }
  let html = fs.readFileSync(filename, 'utf8');
  const tags = [];
  if (!html.includes('/site-brand-header.css')) tags.push('<link rel="stylesheet" href="/site-brand-header.css?v=20261202">');
  if (!html.includes('/site-brand-header.js')) tags.push('<script src="/site-brand-header.js?v=20261202" defer></script>');
  if (tags.length) {
    if (!html.includes('</head>')) throw new Error(`Missing head: ${relative}`);
    html = html.replace('</head>', tags.join('\n') + '\n</head>');
    fs.writeFileSync(filename, html);
  }
  console.log(`Shared brand connected: ${relative}`);
}
