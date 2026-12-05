import type { LinkKind, ProjectStatus } from '../../../content/schemas.ts';

/** Every UI string the site renders. Each locale implements it in full. */
export interface UiDictionary {
  site: {
    name: string;
    description: string;
  };
  a11y: {
    skipToContent: string;
    mainNavigation: string;
    languageSwitcher: string;
    /** Read before a line the diff removes or adds, since `<del>` and `<ins>` are often not announced. */
    removed: string;
    added: string;
  };
  home: {
    /** Boilerplate the home diff strikes out: a cliché, never a fact about the owner. */
    generic: string;
    /** Meta description from content only. Slots: `{role}`, `{org}`, `{program}`, `{institution}`. */
    description: string;
    /** Shown in place of `profile.tagline` until the owner writes one. */
    taglinePlaceholder: string;
    /** Slots: `{since}`, `{role}`, `{org}`. */
    now: string;
    seeExperience: string;
    /** Names the list of direct contact links on the home page. */
    reach: string;
  };
  nav: {
    home: string;
    experience: string;
    projects: string;
    contact: string;
  };
  experience: {
    title: string;
    work: string;
    extracurricular: string;
    research: string;
    education: string;
    skills: string;
    present: string;
    downloadCv: string;
    onThisPage: string;
  };
  projects: {
    title: string;
    status: Record<ProjectStatus, string>;
    year: string;
    role: string;
    stack: string;
    links: string;
    repository: string;
    liveSite: string;
    backToProjects: string;
  };
  contact: {
    title: string;
    kinds: Record<LinkKind, string>;
  };
  notFound: {
    title: string;
    message: string;
    backHome: string;
    /** The removed line of the 404 diff. */
    missing: string;
  };
  footer: {
    sourceCode: string;
  };
}
