import { type CollectionEntry, getCollection } from 'astro:content';
import { byMostRecent } from '../lib/dates.ts';
import { type Locale, locales } from '../lib/i18n/locales.ts';
import { missingTranslations, sortProjects } from '../lib/projects.ts';
import type { Colophon, Link, Profile, Skills } from './schemas.ts';

type LocalizedCollection = 'experience' | 'education' | 'research' | 'projects';

/** A Markdown entry of one locale, addressed by its language-independent slug. */
export interface LocalizedEntry<C extends LocalizedCollection> {
  slug: string;
  data: CollectionEntry<C>['data'];
  entry: CollectionEntry<C>;
}

/**
 * The only way pages and components read content. It hides the collection
 * layout (folders per locale, file names) behind a narrow, typed interface.
 */
export interface ContentRepository {
  profile(locale: Locale): Promise<Profile | undefined>;
  experience(locale: Locale): Promise<LocalizedEntry<'experience'>[]>;
  education(locale: Locale): Promise<LocalizedEntry<'education'>[]>;
  research(locale: Locale): Promise<LocalizedEntry<'research'>[]>;
  skills(locale: Locale): Promise<Skills['groups']>;
  links(): Promise<Link[]>;
  projects(locale: Locale): Promise<LocalizedEntry<'projects'>[]>;
  colophon(locale: Locale): Promise<Colophon | undefined>;
}

async function localized<C extends LocalizedCollection>(
  collection: C,
  locale: Locale,
): Promise<LocalizedEntry<C>[]> {
  const prefix = `${locale}/`;
  const entries = (await getCollection(collection)) as CollectionEntry<C>[];
  return entries
    .filter((entry) => entry.id.startsWith(prefix))
    .map((entry) => ({ slug: entry.id.slice(prefix.length), data: entry.data, entry }));
}

async function assertProjectsTranslated(): Promise<void> {
  const slugs = Object.fromEntries(
    await Promise.all(
      locales.map(async (locale) => [locale, (await localized('projects', locale)).map((p) => p.slug)]),
    ),
  ) as Record<Locale, string[]>;
  const missing = missingTranslations(slugs);
  if (Object.keys(missing).length > 0) {
    throw new Error(`Projects missing a translation: ${JSON.stringify(missing)}`);
  }
}

export const content: ContentRepository = {
  async profile(locale) {
    const entries = await getCollection('profile');
    return entries.find((entry) => entry.id === locale)?.data;
  },

  async experience(locale) {
    const entries = await localized('experience', locale);
    return entries.sort(
      (a, b) => byMostRecent(a.data, b.data) || a.data.order - b.data.order || a.slug.localeCompare(b.slug),
    );
  },

  async education(locale) {
    const entries = await localized('education', locale);
    return entries.sort((a, b) => byMostRecent(a.data, b.data));
  },

  async research(locale) {
    const entries = await localized('research', locale);
    return entries.sort((a, b) => a.data.order - b.data.order || a.slug.localeCompare(b.slug));
  },

  async skills(locale) {
    const entries = await getCollection('skills');
    return entries.find((entry) => entry.id === locale)?.data.groups ?? [];
  },

  async links() {
    const entries = await getCollection('links');
    return entries
      .map((entry) => entry.data)
      .sort((a, b) => a.order - b.order || a.kind.localeCompare(b.kind));
  },

  async projects(locale) {
    await assertProjectsTranslated();
    return sortProjects(await localized('projects', locale), (project) => project.data);
  },

  async colophon(locale) {
    const entries = await getCollection('colophon');
    return entries.find((entry) => entry.id === locale)?.data;
  },
};
