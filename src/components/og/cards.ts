import { content } from '../../content/repository.ts';
import { type Locale, type Page, uiFor } from '../../lib/i18n/index.ts';
import { currentPosition } from '../../lib/positions.ts';
import { ogImagePath } from '../../lib/seo.ts';
import type { Card } from './card.ts';

/** One card per page of a locale, named after the file `ogImagePath` points at. */
export async function cardsFor(locale: Locale): Promise<{ locale: Locale; name: string; card: Card }[]> {
  const ui = uiFor(locale);
  const [profile, experience, projects] = await Promise.all([
    content.profile(locale),
    content.experience(locale),
    content.projects(locale),
  ]);
  const name = profile?.name ?? ui.site.name;
  const current = currentPosition(experience.map(({ data }) => data));
  const titled = (hunk: string, title: string): Card => ({
    hunk,
    name,
    lines: [{ op: 'context', text: title }],
  });

  const pages: { page: Page; card: Card }[] = [
    {
      page: { route: 'home' },
      card: {
        hunk: ui.home.hunk,
        name,
        lines: [
          ...(current ? [{ op: 'removed' as const, text: current.role }] : []),
          { op: 'added', text: profile?.tagline ?? ui.home.taglinePlaceholder },
        ],
      },
    },
    { page: { route: 'experience' }, card: titled(ui.nav.experience.toLowerCase(), ui.experience.title) },
    { page: { route: 'contact' }, card: titled(ui.nav.contact.toLowerCase(), ui.contact.title) },
    {
      page: { route: 'notFound' },
      card: {
        hunk: '404',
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
            card: titled(ui.nav.projects.toLowerCase(), ui.projects.title),
          },
        ]
      : []),
    ...projects.map(({ slug, data }) => ({
      page: { route: 'project', slug } as const,
      card: titled(ui.nav.projects.toLowerCase(), data.name),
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
