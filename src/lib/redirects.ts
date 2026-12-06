/** Cloudflare's cap on static rules in one `_redirects` file. */
export const MAX_STATIC_REDIRECTS = 2000;

/**
 * Permanent `_redirects` rules that send the slash-less and `index.html` forms
 * of each page path to its canonical slash form. Without them, Cloudflare's
 * `html_handling` answers those forms with a temporary 307 (docs/adr/0018).
 */
export function trailingSlashRedirects(paths: readonly string[], existing = 0): string[] {
  const rules = [...new Set(paths)]
    .filter((path) => path.startsWith('/') && path.endsWith('/'))
    .sort()
    .flatMap((path) => [
      ...(path === '/' ? [] : [`${path.slice(0, -1)} ${path} 301`]),
      `${path}index.html ${path} 301`,
    ]);
  const total = existing + rules.length;
  if (total > MAX_STATIC_REDIRECTS) {
    throw new Error(`${total} redirects exceed Cloudflare's limit of ${MAX_STATIC_REDIRECTS}`);
  }
  return rules;
}

/** Number of rules in a `_redirects` file: every line that is neither blank nor a comment. */
export function countRedirectRules(file: string): number {
  return file.split('\n').filter((line) => line.trim() !== '' && !line.trim().startsWith('#')).length;
}
