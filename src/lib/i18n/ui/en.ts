import type { Channel, UiDictionary } from './types.ts';

const card = (title: string) => (name: string) =>
  `The name ${name} above the title ${title}, next to the pin diagram of an integrated circuit marked fguinez.cl`;
const channelList = (channels: readonly Channel[]) =>
  new Intl.ListFormat('en', { type: 'conjunction' }).format(
    channels.map(({ label, handle }) => `${label} (${handle})`),
  );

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
    title: ({ name, role, organization }) => `${name}, ${role} at ${organization}`,
    describe: ({ name, role, organization, location, program, institution }) =>
      `${name}, ${role} at ${organization}${location === undefined ? '' : ` in ${location}`}. ${program}, ${institution}.`,
    roleAt: 'at',
    pinoutLabel: 'Site shortcuts',
    projectCount: (count) => `${count} ${count === 1 ? 'project' : 'projects'}`,
    cvFile: (size) => `PDF, ${size}`,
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
    alt: {
      home: (name) =>
        `The name ${name} above the domain fguinez.cl, next to the pin diagram of an integrated circuit marked with the same domain`,
      experience: card('Experience'),
      projects: card('Projects'),
      contact: card('Contact'),
      'not-found': card('Page not found'),
    },
  },
  nav: {
    home: 'Home',
    experience: 'Experience',
    projects: 'Projects',
    contact: 'Contact',
  },
  experience: {
    title: 'Experience',
    describe: (name) =>
      `Career of ${name}: work experience, extracurricular activities, education, research and skills, with the CV as a PDF.`,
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
    describe: (name, position, channels) =>
      `How to reach ${name}${position === undefined ? '' : `, ${position}`}: ${channelList(channels)}.`,
    position: (role, organization) => `${role} at ${organization}`,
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
