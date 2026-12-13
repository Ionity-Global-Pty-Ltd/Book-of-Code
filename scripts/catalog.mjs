import { createHash } from 'node:crypto';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

export const source = 'https://github.com/trimstray/the-book-of-secret-knowledge';
export const revision = '7d37069a361d3fd9f214480755f7969744e866fa';
export const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const plain = text => sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} })
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
export const title = text => plain(text.replace(/\[.*?\]\(.*?\)/g, '').replace(/:[a-z_]+:/g, ''));
export function safeUrl(value) {
  try {
    const url = new URL(value, `${source}/blob/${revision}/`);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
export function render(markdown) {
  return sanitizeHtml(marked.parse(markdown), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'details', 'summary', 'sup', 'sub']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      '*': ['id'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      a: ['href', 'rel', 'target'],
      code: ['class']
    },
    transformTags: {
      a: (_tag, attrs) => ({ tagName: 'a', attribs: {
        ...attrs, href: attrs.href?.startsWith('#') ? attrs.href : safeUrl(attrs.href || '') || '#',
        target: '_blank', rel: 'noopener noreferrer'
      } }),
      img: (_tag, attrs) => ({ tagName: 'img', attribs: {
        ...attrs, src: safeUrl(attrs.src || '')?.replace('github.com/', 'raw.githubusercontent.com/').replace('/blob/', '/') || '',
        loading: 'lazy'
      } })
    }
  });
}
export function parseBook(markdown) {
  const chapters = [];
  const entries = [];
  let chapter;
  let section = 'Overview';
  let fenced = false;
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    const heading = !fenced && line.match(/^#### (.+)$/);
    if (heading) {
      const name = title(heading[1]);
      chapter = { id: slug(name), name, markdown: '', count: 0 };
      chapters.push(chapter);
      section = 'Overview';
    }
    if (!chapter) continue;
    chapter.markdown += `${line}\n`;
    if (fenced) continue;
    if (/^##### /.test(line)) section = title(line.slice(6)) || 'Examples';
    const links = [
      ...Array.from(line.matchAll(/<a\s+[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g), m => ({
        url: m[1], name: plain(m[2]), end: m.index + m[0].length
      })),
      ...Array.from(line.matchAll(/(?<!!)\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g), m => ({
        url: m[2], name: plain(m[1]), end: m.index + m[0].length
      }))
    ];
    for (const link of links) {
      const url = safeUrl(link.url);
      if (!url || link.url.startsWith('#') || !link.name || /TOC/.test(link.name)) continue;
      const description = plain(line.slice(link.end).split(/<br\s*\/?>|<a\s/)[0])
        .replace(/^[\s*-]+/, '');
      const risk = /hack|penetration|exploit|scanner|offensive|brute|password crack|payload|sniff|tor\b/i
        .test(`${chapter.name} ${section} ${link.name} ${description}`);
      const importance = /shells|text editors|version control|network|monitor|container|manual/i.test(section) ? 5 : 3;
      entries.push({
        id: createHash('sha256').update(`${chapter.id}:${section}:${url}:${entries.length}`).digest('hex').slice(0, 12),
        name: link.name, url, description, chapter: chapter.id, section, importance,
        safety: risk ? 'Authorized lab only' : 'Review before use',
        example: `Study ${link.name}: read the official documentation, verify prerequisites, then try a minimal example in an isolated test environment. Record what worked and rate its effectiveness for your own task.`
      });
      chapter.count++;
    }
  }
  for (const current of chapters) {
    for (const match of current.markdown.matchAll(/```([^\n]*)\n([\s\S]*?)```/g)) {
      const before = current.markdown.slice(0, match.index).trim().split('\n');
      const label = plain(before.filter(line => line.trim() && !/^[#<]/.test(line)).at(-1) || 'Source example')
        .replace(/^\*\*|\*\*$/g, '');
      entries.push({
        id: createHash('sha256').update(`${current.id}:example:${match.index}`).digest('hex').slice(0, 12),
        name: label.slice(0, 120), url: `${source}/blob/${revision}/README.md`,
        description: 'Original source example. Read and understand each command before using it.',
        chapter: current.id, section: 'Source examples', importance: 3, safety: 'Authorized lab only',
        example: 'Inspect the example in an isolated, disposable environment. Never paste unfamiliar shell commands into a production terminal.',
        code: match[2].trim()
      });
      current.count++;
    }
  }
  return { chapters, entries };
}
