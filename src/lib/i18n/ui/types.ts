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
  };
  home: {
    /** The page description: current role and employer, then the degree. */
    describe: (role: string, organization: string, program: string, institution: string) => string;
    /** The word between role and organization (`<role> en <organization>`); the caller links the organization. */
    roleAt: string;
    pinoutCaption: string;
    rolesSince: (count: number, year: number) => string;
    projectCount: (count: number) => string;
    cvFile: (size: string) => string;
    contactPin: string;
    /** The datasheet abbreviation for a pin with no connection. */
    ncCode: string;
    notConnected: string;
  };
  links: Record<LinkKind, string>;
  og: {
    alt: (name: string) => string;
  };
  nav: {
    home: string;
    experience: string;
    projects: string;
    contact: string;
  };
  experience: {
    title: string;
    /** The page description, naming the person whose CV it is. */
    describe: (name: string) => string;
    work: string;
    extracurricular: string;
    research: string;
    education: string;
    skills: string;
    present: string;
    downloadCv: string;
    period: string;
    position: string;
    program: string;
    researchWork: string;
    details: string;
    area: string;
    undated: string;
    captions: {
      work: string;
      education: string;
      research: string;
      extracurricular: string;
      skills: string;
    };
  };
  projects: {
    title: string;
    statusLabel: string;
    status: Record<ProjectStatus, string>;
    year: string;
    role: string;
    stack: string;
    repository: string;
    liveSite: string;
    backToProjects: string;
  };
  contact: {
    title: string;
    /** The page description: the person and the names of the listed channels. */
    describe: (name: string, channels: readonly string[]) => string;
  };
  notFound: {
    title: string;
    heading: string;
    message: string;
    backHome: string;
  };
  footer: {
    sourceCode: string;
  };
}
