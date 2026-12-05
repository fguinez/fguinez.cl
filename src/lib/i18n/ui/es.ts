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
  },
  home: {
    taglinePlaceholder: '[marcador: frase de presentación]',
    pinoutCaption: 'Configuración de pines, vista superior',
    rolesSince: (count, year) => `${count} ${count === 1 ? 'cargo' : 'cargos'} desde ${year}`,
    projectCount: (count) => `${count} ${count === 1 ? 'proyecto' : 'proyectos'}`,
    cvFile: (size) => `PDF, ${size}`,
    contactPin: 'Correo y perfiles',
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
    alt: (name) => `Diagrama de pines de un circuito integrado rotulado fguinez.cl, junto al nombre ${name}`,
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
    downloadCv: 'Descargar CV',
    period: 'Periodo',
    position: 'Cargo y organización',
    program: 'Programa e institución',
    researchWork: 'Trabajo',
    details: 'Detalle',
    area: 'Área',
    undated: 'Sin fecha',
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
