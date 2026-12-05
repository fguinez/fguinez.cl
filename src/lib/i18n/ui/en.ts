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
  home: {
    describe: (role, organization, program, institution) =>
      `${role} at ${organization}. ${program}, ${institution}.`,
    roleAt: 'at',
    pinoutCaption: 'Pin configuration, top view',
    rolesSince: (count, year) => `${count} ${count === 1 ? 'role' : 'roles'} since ${year}`,
    projectCount: (count) => `${count} ${count === 1 ? 'project' : 'projects'}`,
    cvFile: (size) => `PDF, ${size}`,
    contactPin: 'Email and profiles',
    ncCode: 'NC',
    notConnected: 'Not connected',
  },
  links: {
    email: 'Email',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    website: 'Website',
    other: 'Link',
  },
  og: {
    alt: (name) => `Pin diagram of an integrated circuit marked fguinez.cl, next to the name ${name}`,
  },
  nav: {
    home: 'Home',
    experience: 'Experience',
    projects: 'Projects',
    contact: 'Contact',
  },
  experience: {
    title: 'Experience',
    describe: (name) => `Work experience, education, research and skills of ${name}.`,
    work: 'Work',
    extracurricular: 'Extracurricular activities',
    research: 'Research',
    education: 'Education',
    skills: 'Skills',
    present: 'present',
    downloadCv: 'Download CV',
    period: 'Period',
    position: 'Role and organization',
    program: 'Program and institution',
    researchWork: 'Work',
    details: 'Details',
    area: 'Area',
    undated: 'Undated',
    captions: {
      work: 'Roles, most recent first',
      education: 'Studies, most recent first',
      research: 'Research work',
      extracurricular: 'Activities outside work, most recent first',
      skills: 'Tools and knowledge, by area',
    },
  },
  projects: {
    title: 'Projects',
    statusLabel: 'Status',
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
    describe: (name, channels) =>
      `How to reach ${name}: ${new Intl.ListFormat('en', { type: 'conjunction' }).format(channels)}.`,
  },
  notFound: {
    title: 'Page not found',
    heading: 'No connection',
    message: "This address doesn't lead to any page. It may live under another name, or it never existed.",
    backHome: 'Back to home',
  },
  footer: {
    sourceCode: 'Source code',
  },
} as const satisfies UiDictionary;
