const concepts = {
  monitor: ['monitoring', 'observability', 'metrics', 'network'],
  monitoring: ['monitor', 'metrics', 'observability'],
  containers: ['container', 'docker', 'kubernetes', 'orchestration'],
  container: ['containers', 'docker', 'kubernetes'],
  passwords: ['password', 'vault', 'credentials'],
  editor: ['editors', 'vim', 'code'],
  search: ['find', 'grep', 'ripgrep'],
  network: ['networks', 'networking', 'traffic'],
  security: ['safety', 'security', 'tls', 'audit'],
  ai: ['machine learning', 'llm', 'artificial intelligence']
};
const stopwords = new Set(['how', 'do', 'i', 'a', 'the', 'to', 'for', 'me', 'can', 'which', 'tools', 'help', 'my', 'with', 'is', 'and', 'of']);
export function rank(entries, query) {
  const terms = query.toLowerCase().match(/[\p{L}\p{N}+#.-]+/gu)?.filter(term => !stopwords.has(term)) || [];
  if (!terms.length) return entries.map(entry => ({ entry, score: 0 }));
  return entries.map(entry => {
    const name = entry.name.toLowerCase();
    const body = `${entry.section} ${entry.description} ${entry.chapter} ${entry.code || ''}`.toLowerCase();
    const score = terms.reduce((sum, term) => {
      const variants = [term, ...(concepts[term] || [])];
      return sum + Math.max(...variants.map((word, index) =>
        (name.includes(word) ? 8 : body.includes(word) ? 3 : 0) * (index ? 0.6 : 1)));
    }, 0);
    return { entry, score };
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score);
}
