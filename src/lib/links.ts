/** Visible text for a link: its label, or the URL without scheme and trailing slash. */
export function linkText(link: { url: string; label?: string | undefined }): string {
  if (link.label !== undefined) return link.label;
  return link.url.replace(/^(https:\/\/|mailto:)/, '').replace(/\/$/, '');
}
