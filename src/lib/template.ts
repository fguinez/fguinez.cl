/** A piece of a filled template: literal text, or the name of a slot to render. */
export type TemplatePart = { text: string } | { slot: string };

/**
 * Splits `Desde {since} soy {role} en {org}.` into text and slot parts, so a view
 * can render each slot as markup (a link, a date) while the word order stays in
 * the dictionary of each language.
 */
export function templateParts(template: string): TemplatePart[] {
  const parts: TemplatePart[] = [];
  for (const [index, piece] of template.split(/\{(\w+)\}/).entries()) {
    if (index % 2 === 1) parts.push({ slot: piece });
    else if (piece !== '') parts.push({ text: piece });
  }
  return parts;
}
