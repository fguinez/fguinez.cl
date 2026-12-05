import type { UiDictionary } from './types.ts';

export const en = {
  site: {
    name: 'fguinez.cl',
    description: 'Personal website: profile, experience and contact.',
  },
  a11y: {
    skipToContent: 'Skip to content',
    mainNavigation: 'Main navigation',
    languageSwitcher: 'Language',
  },
  nav: {
    home: 'Home',
    experience: 'Experience',
    projects: 'Projects',
    contact: 'Contact',
  },
  home: {
    tagline: '[placeholder: tagline]',
    basinTitle: 'From Temuco to Santiago',
    basinIntro:
      'Read it like a river on a north-up map: it rises in Temuco, and every stage joins the channel on its way to today.',
    legend: 'Legend',
    channelMain: 'Channel: work and education',
    channelTributary: 'Tributary: research, activities and projects',
    mouth: 'Today',
    undated: 'Undated in the CV',
    kinds: {
      work: 'Work',
      education: 'Education',
      research: 'Research',
      extracurricular: 'Extracurricular activity',
      project: 'Project',
    },
  },
  experience: {
    title: 'Experience',
    onThisPage: 'On this page',
    work: 'Work',
    extracurricular: 'Extracurricular activities',
    research: 'Research',
    education: 'Education',
    skills: 'Skills',
    present: 'present',
    downloadCv: 'Download CV (PDF)',
  },
  projects: {
    title: 'Projects',
    status: {
      active: 'Active',
      paused: 'Paused',
      archived: 'Archived',
    },
    year: 'Year',
    role: 'Role',
    stack: 'Stack',
    repository: 'Repository',
    liveSite: 'Visit',
    backToProjects: 'Back to projects',
  },
  contact: {
    title: 'Contact',
  },
  notFound: {
    title: 'This channel is not on the map',
    message: 'This address does not exist or has moved.',
    backHome: 'Back to home',
  },
  footer: {
    sourceCode: 'Source code',
  },
} as const satisfies UiDictionary;
