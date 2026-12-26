import type { APIRoute } from 'astro';
import { content } from '../content/repository.ts';
import { defaultLocale, uiFor } from '../lib/i18n/index.ts';
import { linkName } from '../lib/links.ts';
import { renderVcard } from '../lib/vcard.ts';

export const GET: APIRoute = async ({ site }) => {
  const [profile, links] = await Promise.all([content.profile(defaultLocale), content.links()]);
  if (site === undefined || profile === undefined) throw new Error('The vCard needs `site` and a profile');
  const ui = uiFor(defaultLocale);
  return new Response(
    renderVcard({
      name: profile.name,
      familyName: profile.familyName,
      site,
      links: links.map((link) => ({ ...link, label: linkName(link, ui.links) })),
    }),
  );
};
