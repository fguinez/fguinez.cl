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
  nav: {
    home: 'Inicio',
    experience: 'Experiencia',
    projects: 'Proyectos',
    contact: 'Contacto',
  },
  home: {
    tagline: '[marcador: frase de presentación]',
    basinTitle: 'De Temuco a Santiago',
    basinIntro:
      'Se lee como un río en un mapa con el norte arriba: nace en Temuco y cada etapa se suma al cauce hasta hoy.',
    legend: 'Leyenda',
    channelMain: 'Cauce: trabajo y formación',
    channelTributary: 'Afluente: investigación, actividades y proyectos',
    mouth: 'Hoy',
    undated: 'Sin fecha en el CV',
    kinds: {
      work: 'Trabajo',
      education: 'Formación',
      research: 'Investigación',
      extracurricular: 'Actividad extracurricular',
      project: 'Proyecto',
    },
  },
  experience: {
    title: 'Experiencia',
    onThisPage: 'En esta página',
    work: 'Trayectoria',
    extracurricular: 'Actividades extracurriculares',
    research: 'Investigaciones',
    education: 'Formación',
    skills: 'Habilidades',
    present: 'actualidad',
    downloadCv: 'Descargar CV (PDF)',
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
    repository: 'Repositorio',
    liveSite: 'Ver en línea',
    backToProjects: 'Volver a proyectos',
  },
  contact: {
    title: 'Contacto',
  },
  notFound: {
    title: 'Este cauce no está en el mapa',
    message: 'La dirección no existe o cambió de lugar.',
    backHome: 'Volver al inicio',
  },
  footer: {
    sourceCode: 'Código fuente',
  },
} as const satisfies UiDictionary;
