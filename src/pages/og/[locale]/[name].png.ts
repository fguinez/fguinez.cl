import type { APIRoute, GetStaticPaths } from 'astro';
import { renderCard } from '../../../components/og/card.ts';
import { cardsFor } from '../../../components/og/cards.ts';
import { locales } from '../../../lib/i18n/index.ts';

export const getStaticPaths = (async () => {
  const perLocale = await Promise.all(locales.map((locale) => cardsFor(locale)));
  return perLocale.flat().map(({ locale, name, card }) => ({ params: { locale, name }, props: { card } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(await renderCard(props['card']), { headers: { 'Content-Type': 'image/png' } });
