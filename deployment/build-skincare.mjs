import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const deploymentDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(deploymentDir);
const source = path.join(root, 'skincare-immersive');
const output = path.join(deploymentDir, 'skincare-site', 'dist');
const assets = path.join(source, 'assets');
const sourceHtml = await readFile(path.join(source, 'index.html'), 'utf8');
const entryUrls = [...sourceHtml.matchAll(/(?:src|href)="(\/skincare-immersive\/assets\/[^"?#]+\.(?:js|css))"/g)]
  .map(match => match[1]);
if (!entryUrls.some(url => url.endsWith('.js')) || !entryUrls.some(url => url.endsWith('.css'))) {
  throw new Error('Cannot identify the current showroom JS and CSS entry points.');
}
const entries = await Promise.all(entryUrls.map(async url => ({
  url,
  text: await readFile(path.join(root, url.slice(1)), 'utf8'),
})));
const entryText = entries.map(entry => entry.text).join('\n');
const entryJs = entries.filter(entry => entry.url.endsWith('.js')).map(entry => entry.text).join('\n');
if (/(?:["'`])\/api\//.test(entryJs)) {
  throw new Error('Showroom now references a backend API; review migration dependencies first.');
}

async function filesUnder(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await filesUnder(full));
    else if (entry.isFile()) result.push(full);
    else throw new Error(`Unexpected non-file resource: ${full}`);
  }
  return result;
}

const selected = new Set(entryUrls.map(url => path.join(root, url.slice(1))));
// Current media references include image galleries and all responsive candidates.
// Do not include old entry bundles, unrelated pages, staff resources or API files.
for (const file of await filesUnder(assets)) {
  if (!/\.(?:png|webp|jpe?g|svg)$/i.test(file)) continue;
  if (entryText.includes(path.basename(file)) || path.relative(assets, file).startsWith(`responsive-preview${path.sep}`)) {
    selected.add(file);
  }
}

const guideVersion = /scriptVersion:`([^`]+)`/.exec(entryJs)?.[1];
const clipBlocks = entryJs.split(/(?=scriptKey:`)/).slice(1);
if (!guideVersion || !clipBlocks.length) throw new Error('Cannot identify the current voice catalogue.');
for (const block of clipBlocks) {
  const key = /^scriptKey:`([^`]+)`/.exec(block)?.[1];
  for (const [field, language] of [['Cantonese', 'cantonese'], ['Mandarin', 'mandarin']]) {
    const explicit = new RegExp(`audio${field}Url:\x60([^\x60]+)\x60`).exec(block)?.[1];
    const relative = explicit ?? `${guideVersion}/${key}-${language}.mp3`;
    if (relative.includes('..') || path.isAbsolute(relative)) throw new Error('Unsafe audio resource path.');
    selected.add(path.join(assets, 'guide', relative));
  }
}
const musicUrls = [...entryJs.matchAll(/`(\/skincare-immersive\/assets\/music\/[^`]+\.mp3)`/g)].map(match => match[1]);
if (!musicUrls.length) throw new Error('Cannot identify the background music.');
for (const url of musicUrls) selected.add(path.join(root, url.slice(1)));
selected.add(path.join(assets, 'music', 'SOURCE.md'));

// Verify every selected file before replacing any previous generated output.
for (const file of selected) {
  if (!(await stat(file)).isFile()) throw new Error(`Missing dependency: ${file}`);
}
const fontDir = path.join(deploymentDir, 'skincare-fonts');
for (const name of ['Imprima-OFL.txt', 'ViaodaLibre-OFL.txt', 'skincare-fonts.css']) {
  if (!(await stat(path.join(fontDir, name))).isFile()) throw new Error(`Missing bundled font: ${name}`);
}
const fontCss = await readFile(path.join(fontDir, 'skincare-fonts.css'), 'utf8');
const fontUrls = [...fontCss.matchAll(/url\(([^)]+)\)/g)].map(match => match[1].replace(/^['"]|['"]$/g, ''));
if (!fontUrls.length) throw new Error('No bundled fonts declared.');
for (const url of fontUrls) {
  if (!/^\.\/[^/]+\.woff2$/.test(url)) throw new Error(`Non-local font URL: ${url}`);
  if (!(await stat(path.join(fontDir, url))).isFile()) throw new Error(`Missing bundled font: ${url}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const manifest = [];
async function copyResource(file, relative) {
  const destination = path.join(output, relative);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(file, destination);
  const bytes = await readFile(destination);
  manifest.push({ path: relative.split(path.sep).join('/'), bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex') });
}
for (const file of [...selected].sort()) await copyResource(file, path.relative(root, file));
for (const file of await filesUnder(fontDir)) {
  await copyResource(file, path.join('skincare-immersive', 'assets', 'fonts', path.relative(fontDir, file)));
}
await copyResource(path.join(root, 'favicon.ico'), 'favicon.ico');

const html = sourceHtml
  .replace(/^.*<link\b[^>]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>\s*$/gm, '')
  .replace('</head>', '    <link rel="stylesheet" href="/skincare-immersive/assets/fonts/skincare-fonts.css">\n  </head>');
if (/fonts\.(?:googleapis|gstatic)\.com/.test(html)) throw new Error('External font dependency remains.');
for (const relative of ['index.html', 'skincare/index.html', 'skincare-immersive/index.html']) {
  await mkdir(path.dirname(path.join(output, relative)), { recursive: true });
  await writeFile(path.join(output, relative), html);
}
await writeFile(path.join(output, '_redirects'), '/skincare /skincare-immersive/index.html 200\n');
await writeFile(path.join(output, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Cache-Control: public, max-age=0, must-revalidate\n');
// This is a candidate deployment; keep it out of search results until accepted.
await writeFile(path.join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
const summary = {
  sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  entries: entryUrls,
  audioCatalogueEntries: clipBlocks.length,
  backgroundMusic: musicUrls,
  originalRuntimePreserved: true,
  googleFontRequestsRemoved: true,
  files: manifest,
  totalAssetBytes: manifest.reduce((sum, item) => sum + item.bytes, 0),
};
await writeFile(path.join(deploymentDir, 'skincare-site', 'build-manifest.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ sourceCommit: summary.sourceCommit, copiedAssets: manifest.length,
  totalAssetBytes: summary.totalAssetBytes, audioCatalogueEntries: clipBlocks.length, output }, null, 2));
