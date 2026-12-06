export interface LinkRun {
  text: string;
  href?: string;
}

/** Splits `[label](https://…)` links out of plain text: the only inline markup a colophon detail allows. */
export function splitLinks(text: string): LinkRun[] {
  const runs: LinkRun[] = [];
  let last = 0;
  for (const match of text.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)) {
    const [whole, label, href] = match;
    if (label === undefined || href === undefined) continue;
    if (match.index > last) runs.push({ text: text.slice(last, match.index) });
    runs.push({ text: label, href });
    last = match.index + whole.length;
  }
  if (last < text.length) runs.push({ text: text.slice(last) });
  return runs;
}
