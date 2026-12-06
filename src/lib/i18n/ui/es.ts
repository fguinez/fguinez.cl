import type { Channel, UiDictionary } from './types.ts';

const card = (title: string) => (name: string) =>
  `El nombre ${name} sobre el título ${title}, junto al diagrama de pines de un circuito integrado rotulado fguinez.cl`;
const channelList = (channels: readonly Channel[]) =>
  new Intl.ListFormat('es-CL', { type: 'conjunction' }).format(
    channels.map(({ label, handle }) => `${label} (${handle})`),
  );

export const es = {
  site: {
    name: 'fguinez.cl',
    description: 'Sitio personal: perfil, experiencia y contacto.',
  },
  a11y: {
    skipToContent: 'Ir al contenido',
    mainNavigation: 'Navegación principal',
    languageSwitcher: 'Idioma',
  },
  home: {
    title: ({ name, role, organization }) => `${name}, ${role} en ${organization}`,
    describe: ({ name, role, organization, location, program, institution }) =>
      `${name}, ${role} en ${organization}${location === undefined ? '' : ` (${location})`}. ${program}, ${institution}.`,
    roleAt: 'en',
    pinoutLabel: 'Accesos del sitio',
    projectCount: (count) => `${count} ${count === 1 ? 'proyecto' : 'proyectos'}`,
    cvFile: (size) => `PDF, ${size}`,
    ncCode: 'NC',
    notConnected: 'Sin conexión',
  },
  links: {
    email: 'Correo',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    website: 'Sitio web',
    other: 'Enlace',
  },
  og: {
    alt: {
      home: (name) =>
        `El nombre ${name} sobre el dominio fguinez.cl, junto al diagrama de pines de un circuito integrado rotulado con el mismo dominio`,
      experience: card('Experiencia'),
      projects: card('Proyectos'),
      contact: card('Contacto'),
      'not-found': card('Página no encontrada'),
    },
  },
  nav: {
    home: 'Inicio',
    experience: 'Experiencia',
    projects: 'Proyectos',
    contact: 'Contacto',
  },
  experience: {
    title: 'Experiencia',
    describe: (name) =>
      `Trayectoria de ${name}: experiencia laboral, actividades extracurriculares, formación, investigación y habilidades, con su CV en PDF.`,
    work: 'Trayectoria',
    extracurricular: 'Actividades extracurriculares',
    research: 'Investigaciones',
    education: 'Formación',
    skills: 'Habilidades',
    present: 'actualidad',
    downloadCv: 'Descargar CV',
    period: 'Periodo',
    position: 'Cargo y organización',
    program: 'Programa e institución',
    researchWork: 'Trabajo',
    details: 'Detalle',
    area: 'Área',
    undated: 'Sin fecha',
    captions: {
      work: 'Cargos, del más reciente al más antiguo',
      education: 'Estudios, del más reciente al más antiguo',
      research: 'Trabajos de investigación',
      extracurricular: 'Actividades fuera del trabajo, de la más reciente a la más antigua',
      skills: 'Herramientas y conocimientos, por área',
    },
  },
  projects: {
    title: 'Proyectos',
    statusLabel: 'Estado',
    status: {
      active: 'Activo',
      paused: 'En pausa',
      archived: 'Archivado',
    },
    year: 'Año',
    role: 'Rol',
    stack: 'Tecnologías',
    repository: 'Repositorio',
    liveSite: 'Ver en línea',
    backToProjects: 'Volver a proyectos',
  },
  contact: {
    title: 'Contacto',
    describe: (name, position, channels) =>
      `Cómo contactar a ${name}${position === undefined ? '' : `, ${position}`}: ${channelList(channels)}.`,
    position: (role, organization) => `${role} en ${organization}`,
  },
  notFound: {
    title: 'Página no encontrada',
    heading: 'Pin sin conexión',
    message:
      'Esta dirección no lleva a ninguna página. Puede que exista con otro nombre o que nunca haya existido.',
    backHome: 'Volver al inicio',
  },
  footer: {
    sourceCode: 'Código fuente',
  },
} as const satisfies UiDictionary;
