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
await cp('assets', 'dist/assets', { recursive: true });
const origin = 'https://ionity-global-pty-ltd.github.io/Book-of-Code';
const escape = text => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const urls = [`${origin}/`, `${origin}/chapters/`];
const logo = '../../assets/Ionity_Global_Pty_LTD_Transparrent_optimized_1000.png';
const socialImage = `${origin}/assets/Ionity_Global_Pty_LTD_Transparrent_optimized_1000.png`;
const head = (title, description, url, prefix) => `<title>${escape(title)} | Book of Code by Ionity Global</title>
<meta name="description" content="${escape(description)}"><meta name="robots" content="index, follow">
<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Book of Code by Ionity Global">
<meta property="og:title" content="${escape(title)} | Book of Code"><meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${socialImage}"><meta property="og:image:alt" content="Ionity Global logo"><meta name="twitter:card" content="summary">
<link rel="icon" href="${prefix}assets/book.svg" type="image/svg+xml"><link rel="stylesheet" href="${prefix}reader.css">`;
await mkdir('dist/chapters', { recursive: true });
await writeFile('dist/chapters/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head('Chapter index', 'Browse all chapters of the Book of Code, from developer tools and networks to shell examples.', `${origin}/chapters/`, '../')}</head>
<body><header><a href="../">← Book of Code</a><span>IONITY GLOBAL · OPEN KNOWLEDGE</span></header>
<main><div class="reader-intro"><p class="kicker">THE COMPLETE EDITION</p><h1>Explore the chapters.</h1><p>Browse the original book by chapter. Each chapter preserves its source links and examples.</p></div>
<nav aria-label="Book chapters" class="chapter-grid">${book.chapters.map((chapter, index) => `<a href="./${chapter.id}/"><span>${String(index + 1).padStart(2, '0')}</span><strong>${escape(chapter.name)}</strong><small>${chapter.count.toLocaleString()} indexed resources and examples →</small></a>`).join('')}</nav>
<footer>Adapted from <a href="${source}/blob/${revision}/README.md">trimstray / The Book of Secret Knowledge</a> · <a href="../data/upstream-LICENSE.md">MIT · Copyright © 2017 trimstray</a></footer></main></body></html>`);
for (const [index, chapter] of book.chapters.entries()) {
  await mkdir(`dist/chapters/${chapter.id}`, { recursive: true });
  urls.push(`${origin}/chapters/${chapter.id}/`);
  await writeFile(`dist/chapters/${chapter.id}/index.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head(chapter.name, `${chapter.name}: explore the complete chapter and original examples from The Book of Secret Knowledge.`, `${origin}/chapters/${chapter.id}/`, '../../')}</head>
<body><header><a href="../../chapters/">← All chapters</a><span>IONITY GLOBAL · THE COMPLETE EDITION</span></header>
<main><div class="reader-intro"><img src="${logo}" alt="Ionity Global" class="reader-logo"><p class="kicker">CHAPTER ${String(index + 1).padStart(2, '0')} / ${book.chapters.length}</p><h1>${escape(chapter.name)}</h1><p>Original chapter, resources and examples. Use the chapter index to find another topic.</p></div>
<div class="notice">Study, don't blindly execute. Examples may alter systems or require authorization. Links and tools are not safety-certified.</div>
<article>${render(chapter.markdown)}</article>
<nav class="chapter-pagination" aria-label="Chapter pages">${index ? `<a href="../${book.chapters[index - 1].id}/">← ${escape(book.chapters[index - 1].name)}</a>` : '<span></span>'}<a href="../">All chapters</a>${index < book.chapters.length - 1 ? `<a href="../${book.chapters[index + 1].id}/">${escape(book.chapters[index + 1].name)} →</a>` : '<span></span>'}</nav>
<footer>Source: <a href="${source}/blob/${revision}/README.md">trimstray / The Book of Secret Knowledge</a> ·
<a href="../../data/upstream-LICENSE.md">MIT · Copyright © 2017 trimstray</a> · <a href="../">Chapter index</a></footer></main></body></html>`);
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${url}</loc></url>`).join('')}</urlset>`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Built ${book.chapters.length} complete chapters and ${book.entries.length} indexed resources.`);
