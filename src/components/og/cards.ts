import { content } from '../../content/repository.ts';
import { type Locale, type Page, uiFor } from '../../lib/i18n/index.ts';
import { ogImagePath } from '../../lib/seo.ts';
import type { Card } from './card.ts';

/** One card per page of a locale, named after the file `ogImagePath` points at. */
export async function cardsFor(locale: Locale): Promise<{ locale: Locale; name: string; card: Card }[]> {
  const ui = uiFor(locale);
  const [profile, projects] = await Promise.all([content.profile(locale), content.projects(locale)]);
  const name = profile?.name ?? ui.site.name;
  const titled = (title: string): Card => ({
    name,
    lines: [{ op: 'context', text: title }],
  });

  const pages: { page: Page; card: Card }[] = [
    {
      page: { route: 'home' },
      card: {
        name,
        lines: [
          { op: 'removed', text: ui.home.generic },
          { op: 'added', text: profile?.tagline ?? ui.home.taglinePlaceholder },
        ],
      },
    },
    { page: { route: 'experience' }, card: titled(ui.experience.title) },
    { page: { route: 'contact' }, card: titled(ui.contact.title) },
    {
      page: { route: 'notFound' },
      card: {
        name,
        lines: [
          { op: 'removed', text: ui.notFound.missing },
          { op: 'added', text: ui.notFound.backHome },
        ],
      },
    },
    ...(projects.length > 0
      ? [
          {
            page: { route: 'projects' } as const,
            card: titled(ui.projects.title),
          },
        ]
      : []),
    ...projects.map(({ slug, data }) => ({
      page: { route: 'project', slug } as const,
      card: titled(data.name),
    })),
  ];

  return pages.map(({ page, card }) => ({
    locale,
    name: ogImagePath(page, locale)
      .replace(/^.*\//, '')
      .replace(/\.png$/, ''),
    card,
  }));
}
