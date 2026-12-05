import type { LinkKind, ProjectStatus } from '../../../content/schemas.ts';

/** Every UI string the site renders. Each locale implements it in full. */
export interface UiDictionary {
  site: {
    name: string;
    description: string;
    /** Visible placeholder until the owner writes the home-page tagline. */
    tagline: string;
    /** Joins a role and its employer in the meta description: `Role at Employer`. */
    roleAt: string;
  };
  a11y: {
    skipToContent: string;
    mainNavigation: string;
    languageSwitcher: string;
  };
  home: {
    routeTitle: string;
    seeTimetable: string;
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
    order: string;
    from: string;
    to: string;
    role: string;
    program: string;
    organization: string;
    institution: string;
    remarks: string;
  };
  projects: {
    title: string;
    status: Record<ProjectStatus, string>;
    statusLabel: string;
    year: string;
    role: string;
    stack: string;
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
    seeTimetable: string;
  };
  footer: {
    sourceCode: string;
  };
}
