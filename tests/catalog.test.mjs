import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseBook, render, safeUrl } from '../scripts/catalog.mjs';
import { rank } from '../src/search.js';

const markdown = readFileSync('data/upstream.md', 'utf8');
const book = parseBook(markdown);
test('all chapters and code examples are preserved and indexed', () => {
  assert.equal(book.chapters.length, 15);
  const beginning = markdown.indexOf('\n#### ');
  assert.equal(book.chapters.map(chapter => chapter.markdown).join(''), markdown.slice(beginning + 1) + (markdown.endsWith('\n') ? '\n' : ''));
  assert.equal(book.entries.filter(entry => entry.code).length, [...markdown.slice(beginning).matchAll(/```[^\n]*\n[\s\S]*?```/g)].length);
  const chaptersSource = markdown.slice(beginning);
  const htmlLinks = [...chaptersSource.matchAll(/<a\s+[^>]*href="https?:[^"]+"[^>]*>.*?<\/a>/g)].length;
  const markdownLinks = [...chaptersSource.matchAll(/(?<!!)\[[^\]]+\]\(https?:\/\/[^)]+\)/g)].length;
  assert.equal(book.entries.filter(entry => !entry.code).length, htmlLinks + markdownLinks);
  assert.equal(new Set(book.entries.map(entry => entry.id)).size, book.entries.length);
  assert.equal(book.chapters.reduce((sum, chapter) => sum + chapter.count, 0), book.entries.length);
  assert.ok(book.entries.every(entry => /^https?:\/\//.test(entry.url)));
});
test('HTML and Markdown resources have usable names and descriptions', () => {
  const sample = parseBook('#### CLI Tools &nbsp;[<sup>[TOC]</sup>](#toc)\n##### :black_small_square: Shells\n<p><a href="https://example.org"><b>Example</b></a> - Useful &amp; simple.<br></p>\n[Second](https://example.com) - Second description.\n');
  assert.equal(sample.chapters[0].name, 'CLI Tools');
  assert.equal(sample.entries[0].name, 'Example');
  assert.equal(sample.entries[0].description, 'Useful & simple.');
  assert.equal(sample.entries[1].name, 'Second');
});
test('natural language concepts and source commands are searchable', () => {
  assert.ok(rank(book.entries, 'how do I monitor a network?').length > 0);
  assert.ok(rank(book.entries, 'containers').some(result => /docker|kubernetes|container/i.test(`${result.entry.name} ${result.entry.description}`)));
  assert.ok(rank(book.entries, 'awk').some(result => result.entry.code));
  assert.equal(rank(book.entries, 'zzzznotarealtoolzzzz').length, 0);
});
test('source rendering rejects executable HTML and unsafe URLs', () => {
  const html = render('<script>alert(1)</script><img src="x" onerror="alert(1)"><a href="javascript:alert(1)">bad</a>\n\n```sh\necho hello\n```');
  assert.ok(!html.includes('<script'));
  assert.ok(!html.includes('onerror'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(html.includes('echo hello'));
  assert.equal(safeUrl('javascript:alert(1)'), null);
});
