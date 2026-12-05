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
    removed: 'Removed:',
    added: 'Added:',
  },
  home: {
    generic: 'Passionate about technology',
    description: '{role} at {org}. {program}, {institution}.',
    taglinePlaceholder: '[placeholder: own phrase]',
    now: 'Since {since} I have been a {role} at {org}.',
    seeExperience: 'See the full experience',
    reach: 'Direct contact',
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
    links: 'Links',
    repository: 'Repository',
    liveSite: 'Visit',
    backToProjects: 'Back to projects',
  },
  contact: {
    title: 'Contact',
    kinds: {
      email: 'Email',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      website: 'Website',
      other: 'Other',
    },
  },
  notFound: {
    title: 'Page not found',
    message: 'This address does not exist or has moved.',
    backHome: 'Back to home',
    missing: 'this address',
  },
  footer: {
    sourceCode: 'Source code',
  },
} as const satisfies UiDictionary;
