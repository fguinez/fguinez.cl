import type { UiDictionary } from './types.ts';

export const es = {
  site: {
    name: 'fguinez.cl',
    description: 'Sitio personal: perfil, experiencia y contacto.',
  },
  a11y: {
    skipToContent: 'Ir al contenido',
    mainNavigation: 'Navegación principal',
    languageSwitcher: 'Idioma',
    removed: 'Quitado:',
    added: 'Agregado:',
  },
  home: {
    generic: 'Apasionado por la tecnología',
    description: '{role} en {org}. {program}, {institution}.',
    taglinePlaceholder: '[marcador: frase propia]',
    now: 'Desde {since} soy {role} en {org}.',
    seeExperience: 'Ver la experiencia completa',
    reach: 'Contacto directo',
  },
  nav: {
    home: 'Inicio',
    experience: 'Experiencia',
    projects: 'Proyectos',
    contact: 'Contacto',
  },
  experience: {
    title: 'Experiencia',
    work: 'Trayectoria',
    extracurricular: 'Actividades extracurriculares',
    research: 'Investigaciones',
    education: 'Formación',
    skills: 'Habilidades',
    present: 'actualidad',
    downloadCv: 'Descargar CV (PDF)',
    onThisPage: 'En esta página',
  },
  projects: {
    title: 'Proyectos',
    status: {
      active: 'Activo',
      paused: 'En pausa',
      archived: 'Archivado',
    },
    year: 'Año',
    role: 'Rol',
    stack: 'Tecnologías',
    links: 'Enlaces',
    repository: 'Repositorio',
    liveSite: 'Ver en línea',
    backToProjects: 'Volver a proyectos',
  },
  contact: {
    title: 'Contacto',
    kinds: {
      email: 'Correo',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      website: 'Sitio web',
      other: 'Otro',
    },
  },
  notFound: {
    title: 'Página no encontrada',
    message: 'La dirección no existe o cambió de lugar.',
    backHome: 'Volver al inicio',
    missing: 'esta dirección',
  },
  footer: {
    sourceCode: 'Código fuente',
  },
} as const satisfies UiDictionary;
