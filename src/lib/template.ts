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

/** Fills every `{slot}` of a template with plain text; a slot without a value throws. */
export function fillTemplate(template: string, values: Readonly<Record<string, string>>): string {
  return templateParts(template)
    .map((part) => {
      if ('text' in part) return part.text;
      const value = values[part.slot];
      if (value === undefined) throw new RangeError(`No value for {${part.slot}}`);
      return value;
    })
    .join('');
}
