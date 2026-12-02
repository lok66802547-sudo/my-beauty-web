import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
for (const required of ['body-balance-site/body-balance.html', 'api/body-balance-staff.js', 'vercel.json']) {
  if (!fs.existsSync(required)) throw new Error('Latest complete source required: ' + required);
}
const origin = 'https://raw.githubusercontent.com/lok66802547-sudo/my-beauty-web/15980140cc695bf0c3fff44239f5d78a5186a84b/';
const manifest = [
  {
    "path": "site-theme.css",
    "sha256": "f6de25f208d96ce0e0faec95ab280141aa9edc2a51c31181e552b339659860bf"
  },
  {
    "path": "site-brand-header.css",
    "sha256": "a64ebf2eb2e803f9657a0c00432e0886ba01793042a8eab7eddc4becd61d48c8"
  },
  {
    "path": "site-brand-header.js",
    "sha256": "a80290ffcb1e09e80b2e8993aa4c9624aa9829fc19530d287fc26ced3fd82321"
  },
  {
    "path": "scripts/apply-brand-theme.mjs",
    "sha256": "397cdda4a3d3e9406dd4776e34e6e5951af44de7a50fcd32f5ea5fe85129389e"
  },
  {
    "path": "docs/brand-theme-20261202.md",
    "sha256": "a9cce2f7dd9cde435921f5b4bce1da3d9c75faa562e11a9a4ed47dcabbb4d66a"
  }
];
for (const file of manifest) {
  const response = await fetch(origin + file.path);
  if (!response.ok) throw new Error(file.path + ': HTTP ' + response.status);
  const data = Buffer.from(await response.arrayBuffer());
  if (createHash('sha256').update(data).digest('hex') !== file.sha256) throw new Error('Digest mismatch: ' + file.path);
  fs.mkdirSync(path.dirname(file.path), { recursive: true });
  fs.writeFileSync(file.path, data);
}
await import(process.cwd() + '/scripts/apply-brand-theme.mjs');
console.log('EC BEAUTY shared branding applied; existing body source and staff API preserved.');
