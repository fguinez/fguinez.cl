import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  colophonSchema,
  educationSchema,
  experienceSchema,
  linkSchema,
  profileSchema,
  projectSchema,
  researchSchema,
  skillsSchema,
} from './content/schemas.ts';

/**
 * E2E tests build the site against `tests/fixtures/projects-<n>` through
 * `PROJECT_FIXTURES`. Production builds never set it, so fixtures never ship.
 */
const projectsBase = process.env['PROJECT_FIXTURES'] ?? './src/content/projects';

function base(collection: string): string {
  return `./src/content/${collection}`;
}

export const collections = {
  /** `profile/<locale>.yaml` */
  profile: defineCollection({
    loader: glob({ pattern: '*.yaml', base: base('profile') }),
    schema: profileSchema,
  }),
  /** `experience/<locale>/<slug>.md` */
  experience: defineCollection({
    loader: glob({ pattern: '*/*.md', base: base('experience') }),
    schema: experienceSchema,
  }),
  /** `education/<locale>/<slug>.md` */
  education: defineCollection({
    loader: glob({ pattern: '*/*.md', base: base('education') }),
    schema: educationSchema,
  }),
  /** `research/<locale>/<slug>.md` */
  research: defineCollection({
    loader: glob({ pattern: '*/*.md', base: base('research') }),
    schema: researchSchema,
  }),
  /** `skills/<locale>.yaml` */
  skills: defineCollection({
    loader: glob({ pattern: '*.yaml', base: base('skills') }),
    schema: skillsSchema,
  }),
  /** `links/<id>.yaml`, shared by every locale. */
  links: defineCollection({
    loader: glob({ pattern: '*.yaml', base: base('links') }),
    schema: linkSchema,
  }),
  /** `colophon/<locale>.yaml` */
  colophon: defineCollection({
    loader: glob({ pattern: '*.yaml', base: base('colophon') }),
    schema: colophonSchema,
  }),
  /** `projects/<locale>/<slug>.md`, one file per locale. */
  projects: defineCollection({
    loader: glob({ pattern: '*/*.md', base: projectsBase }),
    schema: ({ image }) => projectSchema(image),
  }),
};
