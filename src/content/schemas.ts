import { z } from 'astro/zod';

/** A calendar month or year as written in a CV: `2021` or `2021-03`. */
export const yearMonth = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'Use YYYY or YYYY-MM');

const nonEmpty = z.string().trim().min(1);

function endNotBeforeStart(entry: { start: string; end?: string | undefined }): boolean {
  return entry.end === undefined || entry.end >= entry.start;
}

export const profileSchema = z
  .strictObject({
    name: nonEmpty,
    /** The surnames that end `name`; the contact card files the person under them. */
    familyName: nonEmpty.optional(),
    headline: nonEmpty,
    summary: nonEmpty,
    location: nonEmpty.optional(),
  })
  .refine((profile) => profile.familyName === undefined || profile.name.endsWith(` ${profile.familyName}`), {
    message: '`familyName` must be the end of `name`, after a given name',
    path: ['familyName'],
  });

export const experienceKinds = ['work', 'extracurricular'] as const;

export const experienceSchema = z
  .strictObject({
    /** The CV lists paid work and extracurricular activities separately. */
    kind: z.enum(experienceKinds).default('work'),
    organization: nonEmpty,
    role: nonEmpty,
    start: yearMonth,
    /** Omitted while the position is current. */
    end: yearMonth.optional(),
    location: nonEmpty.optional(),
    url: z.url({ protocol: /^https$/ }).optional(),
    highlights: z.array(nonEmpty).default([]),
    stack: z.array(nonEmpty).default([]),
    /** Breaks ties between entries with the same dates; lower comes first, then the slug. */
    order: z.int().min(0).default(0),
  })
  .refine(endNotBeforeStart, { message: '`end` must not be before `start`', path: ['end'] });

export const educationSchema = z
  .strictObject({
    /** One school, or a list when one entry covers several schools in the same period. */
    institution: z.union([nonEmpty, z.array(nonEmpty).min(2)]),
    program: nonEmpty,
    start: yearMonth,
    end: yearMonth.optional(),
    location: nonEmpty.optional(),
    url: z.url({ protocol: /^https$/ }).optional(),
    highlights: z.array(nonEmpty).default([]),
  })
  .refine(endNotBeforeStart, { message: '`end` must not be before `start`', path: ['end'] })
  .refine((entry) => typeof entry.institution === 'string' || entry.url === undefined, {
    message: 'A `url` names one institution; leave it out of an entry that lists several',
    path: ['url'],
  });

/** Research work and publications; the CV gives some without dates or an organization. */
export const researchSchema = z
  .strictObject({
    title: nonEmpty,
    start: yearMonth.optional(),
    end: yearMonth.optional(),
    url: z.url({ protocol: /^https$/ }).optional(),
    highlights: z.array(nonEmpty).default([]),
    /** Lower comes first. */
    order: z.int().min(0).default(0),
  })
  .refine((entry) => entry.end === undefined || (entry.start !== undefined && entry.end >= entry.start), {
    message: '`end` needs a `start` and must not be before it',
    path: ['end'],
  });

export const skillsSchema = z.strictObject({
  groups: z
    .array(
      z.strictObject({
        /** Parent heading when the CV nests groups, such as `Programming`. */
        category: nonEmpty.optional(),
        name: nonEmpty,
        items: z.array(nonEmpty).min(1),
      }),
    )
    .default([]),
});

export const linkKinds = ['email', 'github', 'linkedin', 'website', 'other'] as const;

export const linkSchema = z
  .strictObject({
    kind: z.enum(linkKinds),
    url: z.url({ protocol: /^(https|mailto)$/ }),
    /** Visible text; defaults to the URL without its scheme. */
    label: nonEmpty.optional(),
    /** Lower comes first. */
    order: z.int().min(0).default(0),
  })
  .refine((link) => (link.kind === 'email') === link.url.startsWith('mailto:'), {
    message: 'Email links, and only email links, use a mailto: URL',
    path: ['url'],
  });

export const projectStatuses = ['active', 'paused', 'archived'] as const;

/** A project subdomain label: `<label>.fguinez.cl`. */
export const subdomainLabel = z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/);

/**
 * Builds the project schema around Astro's `image()` helper so covers are
 * optimized at build time, while tests can pass any stand-in schema.
 */
export function projectSchema<TImage extends z.ZodType>(image: () => TImage) {
  return z.strictObject({
    name: nonEmpty,
    summary: nonEmpty,
    year: z.int().min(1990).max(2100),
    role: nonEmpty,
    stack: z.array(nonEmpty).min(1),
    status: z.enum(projectStatuses),
    repository: z.url({ protocol: /^https$/ }).optional(),
    /** Where the project runs: a full URL, or a label served at `<label>.fguinez.cl`. */
    live: z
      .union([
        z.strictObject({ url: z.url({ protocol: /^https$/ }) }),
        z.strictObject({ subdomain: subdomainLabel }),
      ])
      .optional(),
    cover: z.strictObject({ src: image(), alt: nonEmpty }).optional(),
    /** Lower comes first; ties fall back to the newest year. */
    order: z.int().min(0).optional(),
  });
}

/** A calendar day: `2026-12-05`. */
export const isoDate = z.iso.date();

export const colophonAreas = ['security', 'privacy', 'performance', 'quality'] as const;
export const benchmarkStatuses = ['pass', 'partial', 'unmeasured'] as const;

/**
 * How the site is built and how it scores on outside checks. Each result carries
 * the day it was measured, so a page or a future post can quote it with its date.
 */
export const colophonSchema = z.strictObject({
  measures: z
    .array(
      z.strictObject({
        area: z.enum(colophonAreas),
        name: nonEmpty,
        detail: nonEmpty,
        /** The ADR or document that explains it. */
        url: z.url({ protocol: /^https$/ }).optional(),
        /** An outside source (a standard, MDN, a paper) that explains the topic. */
        reference: z.url({ protocol: /^https$/ }).optional(),
      }),
    )
    .min(1),
  benchmarks: z
    .array(
      z
        .strictObject({
          tool: nonEmpty,
          checks: nonEmpty,
          /** Where anyone can run the check again against the live site. */
          url: z.url({ protocol: /^https$/ }),
          /** The tool's own home page; the tool's name links to it. */
          site: z.url({ protocol: /^https$/ }),
          /** A page that explains how the tool scores or what it checks. */
          reference: z.url({ protocol: /^https$/ }).optional(),
          status: z.enum(benchmarkStatuses),
          result: nonEmpty.optional(),
          /** Why a result is not a full pass. */
          note: nonEmpty.optional(),
          measured: isoDate.optional(),
        })
        .refine(
          (b) =>
            b.status === 'unmeasured'
              ? b.result === undefined && b.measured === undefined
              : b.result !== undefined && b.measured !== undefined,
          {
            message:
              'A measured benchmark has a `result` and a `measured` date; an unmeasured one has neither',
            path: ['status'],
          },
        )
        .refine((b) => b.status !== 'partial' || b.note !== undefined, {
          message: 'A partial result needs a `note` saying why',
          path: ['note'],
        }),
    )
    .min(1),
});

export type Profile = z.infer<typeof profileSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type ExperienceKind = (typeof experienceKinds)[number];
export type Research = z.infer<typeof researchSchema>;
export type Skills = z.infer<typeof skillsSchema>;
export type Link = z.infer<typeof linkSchema>;
export type LinkKind = (typeof linkKinds)[number];
export type ProjectStatus = (typeof projectStatuses)[number];
export type ProjectData = z.infer<ReturnType<typeof projectSchema<z.ZodString>>>;
export type Colophon = z.infer<typeof colophonSchema>;
export type ColophonArea = (typeof colophonAreas)[number];
export type BenchmarkStatus = (typeof benchmarkStatuses)[number];
