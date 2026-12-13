import { readFile, mkdir, writeFile, cp } from 'node:fs/promises';
import { build } from 'vite';
import { parseBook, render, source, revision } from './catalog.mjs';

const markdown = await readFile('data/upstream.md', 'utf8');
const book = parseBook(markdown);
await mkdir('public/data', { recursive: true });
await writeFile('public/data/catalog.json', JSON.stringify({
  source, revision, chapters: book.chapters.map(({ markdown, ...chapter }) => chapter), entries: book.entries
}));
await cp('data/upstream.md', 'public/data/upstream.md');
await cp('data/upstream-LICENSE.md', 'public/data/upstream-LICENSE.md');
await build({ base: './' });
const origin = 'https://ionity-global-pty-ltd.github.io/Book-of-Code';
const escape = text => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const urls = [`${origin}/`];
for (const chapter of book.chapters) {
  await mkdir(`dist/chapters/${chapter.id}`, { recursive: true });
  urls.push(`${origin}/chapters/${chapter.id}/`);
  await writeFile(`dist/chapters/${chapter.id}/index.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(chapter.name)} | Book of Code</title>
<meta name="description" content="${escape(chapter.name)}: the complete chapter from The Book of Secret Knowledge.">
<link rel="canonical" href="${origin}/chapters/${chapter.id}/"><link rel="stylesheet" href="../../reader.css"></head>
<body><header><a href="../../">← Book of Code</a><span>THE COMPLETE EDITION</span></header>
<main><div class="notice">Study, don't blindly execute. Examples may alter systems or require authorization. Links and tools are not safety-certified.</div>
<article>${render(chapter.markdown)}</article>
<footer>Source: <a href="${source}/blob/${revision}/README.md">trimstray / The Book of Secret Knowledge</a> ·
<a href="../../data/upstream-LICENSE.md">MIT · Copyright © 2017 trimstray</a> · <a href="../../">Chapter index</a></footer></main></body></html>`);
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${url}</loc></url>`).join('')}</urlset>`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Built ${book.chapters.length} complete chapters and ${book.entries.length} indexed resources.`);
