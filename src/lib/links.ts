/** Visible text for a link: its label, or the URL without scheme and trailing slash. */
export function linkText(link: { url: string; label?: string | undefined }): string {
  if (link.label !== undefined) return link.label;
  return link.url.replace(/^(https:\/\/|mailto:)/, '').replace(/\/$/, '');
}

/**
 * The shortest text that still identifies a link: the address of an email,
 * the last path segment of a profile URL, or the host of a bare site.
 */
export function linkHandle(link: { url: string }): string {
  if (link.url.startsWith('mailto:')) return link.url.slice('mailto:'.length);
  const url = new URL(link.url);
  const last = url.pathname.split('/').filter(Boolean).at(-1);
  return last ?? url.host.replace(/^www\./, '');
}
