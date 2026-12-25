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
      colophon: card('Colofón'),
      'not-found': card('Página no encontrada'),
    },
  },
  nav: {
    home: 'Inicio',
    experience: 'Experiencia',
    projects: 'Proyectos',
    contact: 'Contacto',
    colophon: 'Colofón',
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
    timing: {
      title: 'Diagrama de tiempos',
      caption:
        'La línea está en alto durante el cargo o los estudios. Donde coinciden partes llenas, hubo traslape; donde una es achurada, pudo haberlo.',
      undated: 'Lo que no tiene fecha aparece solo en las tablas.',
      describe: ({ count, since, current }) =>
        `Diagrama de tiempos con ${count} ${count === 1 ? 'entrada' : 'entradas'} de esta página${since === undefined ? '' : `, desde ${since}`}.${current.length === 0 ? '' : ` En curso: ${current.join('; ')}.`} Las tablas de más abajo dan el periodo de cada una.`,
      legend: {
        month: 'Inicio y término conocidos por mes',
        year: 'Se conoce solo el año: el cambio ocurre en algún punto de la zona achurada',
        withinYear: 'Empezó y terminó dentro de ese año, en fechas no conocidas',
        current: 'En curso, sin fecha de término',
        break: (from, to) => `Corte del eje: de ${from} a ${to}, sin inicios ni términos`,
      },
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
  colophon: {
    title: 'Colofón',
    description:
      'Cómo está hecho fguinez.cl: sus medidas de seguridad, privacidad, rendimiento y calidad, y las pruebas externas que lo evalúan, con resultados fechados.',
    intro:
      'Aquí cuento un poco cómo está hecho este sitio y los distintos requisitos no funcionales que consideré. Si bien es un sitio funcionalmente sencillo, por amor al arte me enfoqué en seguir los más altos estándares en temas como seguridad y rendimiento. Cada resultado indica el día en que se midió; la última columna vuelve a correr la prueba contra el sitio en producción.',
    lastMeasured: (date) => `Última medición: ${date}`,
    areas: {
      security: 'Seguridad',
      privacy: 'Privacidad',
      performance: 'Rendimiento',
      quality: 'Calidad',
    },
    measure: 'Medida',
    detail: 'Detalle',
    benchmarks: 'Pruebas externas',
    tool: 'Herramienta',
    checks: 'Qué evalúa',
    result: 'Resultado',
    measured: 'Medido',
    rerun: 'Volver a probar',
    reference: 'Referencia',
    newTab: '(se abre en una pestaña nueva)',
    status: {
      pass: 'Aprobado',
      partial: 'Parcial',
      unmeasured: 'Sin medir',
    },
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
    colophon: 'Cómo está hecho este sitio',
  },
} as const satisfies UiDictionary;
