/** Visible text for a link: its label, or the URL without scheme and trailing slash. */
export function linkText(link: { url: string; label?: string | undefined }): string {
  if (link.label !== undefined) return link.label;
  return link.url.replace(/^(https:\/\/|mailto:)/, '').replace(/\/$/, '');
}

/**
 * The shortest text that still identifies a link: the address of an email,
 * the user name of a GitHub or LinkedIn profile, or the host of anything else.
 */
export function linkHandle(link: { kind: string; url: string }): string {
  const url = new URL(link.url);
  if (url.protocol === 'mailto:') return decodeURIComponent(url.pathname);
  const host = url.host.replace(/^www\./, '');
  if (link.kind !== 'github' && link.kind !== 'linkedin') return host;
  return url.pathname.split('/').filter(Boolean).at(-1) ?? host;
}

/**
 * The name of a link in a file shared by every language: its label, the brand
 * of a GitHub or LinkedIn profile, or the host, since other kinds have translated names.
 */
export function linkName(
  link: { kind: string; url: string; label?: string | undefined },
  brands: { github: string; linkedin: string },
): string {
  if (link.label !== undefined) return link.label;
  return link.kind === 'github' || link.kind === 'linkedin' ? brands[link.kind] : linkHandle(link);
}
