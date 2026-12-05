import type { ProjectStatus } from '../../../content/schemas.ts';
import type { StreamKind } from '../../basin.ts';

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
  home: {
    /** Stays a visible placeholder until the owner writes it. */
    tagline: string;
    basinTitle: string;
    basinIntro: string;
    legend: string;
    channelMain: string;
    channelTributary: string;
    mouth: string;
    undated: string;
    kinds: Record<StreamKind, string>;
  };
  experience: {
    title: string;
    onThisPage: string;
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
