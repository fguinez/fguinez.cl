import type { UiDictionary } from './types.ts';

export const es = {
  site: {
    name: 'fguinez.cl',
    description: 'Sitio personal: perfil, experiencia y contacto.',
    tagline: '[marcador: frase de presentación]',
    roleAt: 'en',
  },
  a11y: {
    skipToContent: 'Ir al contenido',
    mainNavigation: 'Navegación principal',
    languageSwitcher: 'Idioma',
  },
  home: {
    routeTitle: 'Recorrido',
    seeTimetable: 'Ver toda la experiencia',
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
    order: 'Del cargo actual hacia atrás.',
    from: 'Desde',
    to: 'Hasta',
    role: 'Cargo',
    program: 'Programa',
    organization: 'Organización',
    institution: 'Institución',
    remarks: 'Observaciones',
  },
  projects: {
    title: 'Proyectos',
    status: {
      active: 'Activo',
      paused: 'En pausa',
      archived: 'Archivado',
    },
    statusLabel: 'Estado',
    year: 'Año',
    role: 'Rol',
    stack: 'Tecnologías',
    repository: 'Repositorio',
    liveSite: 'Ver en línea',
    backToProjects: 'Volver a proyectos',
  },
  contact: {
    title: 'Contacto',
    kinds: {
      email: 'Correo',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      website: 'Sitio web',
      other: 'Otro',
    },
  },
  notFound: {
    title: 'Tren no programado',
    message:
      'Ningún servicio llega a esta dirección. Puede que la ruta haya cambiado o que el enlace tenga un error.',
    backHome: 'Volver al inicio',
    seeTimetable: 'Ver la experiencia',
  },
  footer: {
    sourceCode: 'Código fuente',
  },
} as const satisfies UiDictionary;
