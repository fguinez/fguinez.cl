import type { UiDictionary } from './types.ts';

export const en = {
  site: {
    name: 'fguinez.cl',
    description: 'Personal website: profile, experience and contact.',
    tagline: '[placeholder: tagline]',
    roleAt: 'at',
  },
  a11y: {
    skipToContent: 'Skip to content',
    mainNavigation: 'Main navigation',
    languageSwitcher: 'Language',
  },
  home: {
    routeTitle: 'Route',
    seeTimetable: 'See every role',
  },
  nav: {
    home: 'Home',
    experience: 'Experience',
    projects: 'Projects',
    contact: 'Contact',
  },
  experience: {
    title: 'Experience',
    work: 'Work',
    extracurricular: 'Extracurricular activities',
    research: 'Research',
    education: 'Education',
    skills: 'Skills',
    present: 'present',
    downloadCv: 'Download CV (PDF)',
    onThisPage: 'On this page',
    order: 'Latest role first.',
    from: 'From',
    to: 'To',
    role: 'Role',
    program: 'Program',
    organization: 'Organization',
    institution: 'Institution',
    remarks: 'Remarks',
  },
  projects: {
    title: 'Projects',
    status: {
      active: 'Active',
      paused: 'Paused',
      archived: 'Archived',
    },
    statusLabel: 'Status',
    year: 'Year',
    role: 'Role',
    stack: 'Stack',
    repository: 'Repository',
    liveSite: 'Visit',
    backToProjects: 'Back to projects',
  },
  contact: {
    title: 'Contact',
    kinds: {
      email: 'Email',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      website: 'Website',
      other: 'Other',
    },
  },
  notFound: {
    title: 'Unscheduled train',
    message: 'No service runs to this address. The route may have changed, or the link may have a typo.',
    backHome: 'Back to the start',
    seeTimetable: 'See my experience',
  },
  footer: {
    sourceCode: 'Source code',
  },
} as const satisfies UiDictionary;
