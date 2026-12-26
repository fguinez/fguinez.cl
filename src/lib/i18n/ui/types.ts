import type { BenchmarkStatus, ColophonArea, LinkKind, ProjectStatus } from '../../../content/schemas.ts';
import type { OgCard } from '../../seo.ts';

/** The facts a home page description states, all from the CV. */
export interface HomeFacts {
  name: string;
  role: string;
  organization: string;
  /** Where the current position is; left out of the sentence when unknown. */
  location?: string | undefined;
  program: string;
  institution: string;
}

/** A contact channel as a description lists it: its name and its handle. */
export interface Channel {
  label: string;
  handle: string;
}

/** What the timing diagram's text alternative states; the tables hold the periods. */
export interface TimingFacts {
  count: number;
  /** First year on the axis. */
  since: number | undefined;
  /** Items without an end date, by name. */
  current: readonly string[];
}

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
    /** The page title: the person and the role line under their name. */
    title: (facts: Pick<HomeFacts, 'name' | 'role' | 'organization'>) => string;
    /** The page description: the person, current role, employer and place, then the degree. */
    describe: (facts: HomeFacts) => string;
    /** The word between role and organization (`<role> en <organization>`); the caller links the organization. */
    roleAt: string;
    /** Names the pinout for screen readers; the chip has no visible caption. */
    pinoutLabel: string;
    projectCount: (count: number) => string;
    cvFile: (size: string) => string;
    /** The datasheet abbreviation for a pin with no connection. */
    ncCode: string;
    notConnected: string;
  };
  links: Record<LinkKind, string>;
  og: {
    /** Text alternative of each Open Graph card, which shows the person's name and the card title. */
    alt: Record<OgCard, (name: string) => string>;
  };
  nav: {
    home: string;
    experience: string;
    projects: string;
    contact: string;
    colophon: string;
  };
  experience: {
    title: string;
    /** The page description, naming the person whose CV it is and the sections of the page. */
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
    timing: {
      title: string;
      caption: string;
      /** Added to the caption when an item has no date to draw. */
      undated: string;
      describe: (facts: TimingFacts) => string;
      legend: {
        month: string;
        year: string;
        /** Starts and ends in the same year, and only the year is known. */
        withinYear: string;
        current: string;
        /** The years, both included, that the axis leaves out. */
        break: (from: number, to: number) => string;
      };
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
    /** The page description: the person, their current position if known, and each channel with its handle. */
    describe: (name: string, position: string | undefined, channels: readonly Channel[]) => string;
    /** A position as the contact description names it: `<role> en <organization>`. */
    position: (role: string, organization: string) => string;
  };
  colophon: {
    title: string;
    description: string;
    intro: string;
    /** `Last measured <date>`, the newest benchmark date, already formatted. */
    lastMeasured: (date: string) => string;
    areas: Record<ColophonArea, string>;
    measure: string;
    detail: string;
    benchmarks: string;
    tool: string;
    checks: string;
    result: string;
    measured: string;
    rerun: string;
    reference: string;
    newTab: string;
    status: Record<BenchmarkStatus, string>;
  };
  notFound: {
    title: string;
    heading: string;
    message: string;
    backHome: string;
  };
  footer: {
    sourceCode: string;
    colophon: string;
  };
}
