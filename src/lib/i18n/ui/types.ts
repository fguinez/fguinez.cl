import type { ProjectStatus } from '../../../content/schemas.ts';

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
  };
  projects: {
    title: string;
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
  };
  notFound: {
    title: string;
    message: string;
    backHome: string;
  };
  footer: {
    sourceCode: string;
  };
}
