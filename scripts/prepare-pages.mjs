import { access, writeFile } from 'node:fs/promises';
import path from 'node:path';

const output = path.resolve('dist');
const base = process.env.GITHUB_ACTIONS === 'true' ? '/cronicas-negro-dourado/' : '/';
const origin = 'https://caiolopesdalmeida-cyber.github.io';
const routes = [
  '',
  'biblioteca/',
  'biblioteca/cinzas-do-passado/',
  'arquivo/',
  'arquivo/registro/arkhavel-before/',
  'arquivo/registro/arkhavel-fall/',
  'arquivo/registro/draemor-rebuild/',
  'arquivo/registro/valthera-coast/',
  'atlas/',
  'ecos-de-mortis/',
  'noticias/',
];

await access(output);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.map((route) => '  <url><loc>' + origin + base + route + '</loc></url>'),
  '</urlset>',
  '',
].join('\n');
await writeFile(path.join(output, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(
  path.join(output, 'robots.txt'),
  'User-agent: *\nAllow: /\nSitemap: ' + origin + base + 'sitemap.xml\n',
  'utf8',
);

console.log('SEO estático gerado para ' + base);
