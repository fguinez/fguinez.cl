/** Every page that exists with the content that ships today, per locale. */
export const pages = [
  { name: 'home-es', path: '/', lang: 'es-CL' },
  { name: 'home-en', path: '/en/', lang: 'en' },
  { name: 'experience-es', path: '/experiencia/', lang: 'es-CL' },
  { name: 'experience-en', path: '/en/experience/', lang: 'en' },
  { name: 'contact-es', path: '/contacto/', lang: 'es-CL' },
  { name: 'contact-en', path: '/en/contact/', lang: 'en' },
  { name: 'colophon-es', path: '/colofon/', lang: 'es-CL' },
  { name: 'colophon-en', path: '/en/colophon/', lang: 'en' },
  { name: 'not-found-es', path: '/no-existe/', lang: 'es-CL' },
  { name: 'not-found-en', path: '/en/does-not-exist/', lang: 'en' },
] as const;

/** Number of projects the build under test was made with (see PROJECT_FIXTURES). */
export const projectCount = Number(process.env['PROJECT_COUNT'] ?? '0');
