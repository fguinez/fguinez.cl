# Content gaps

What the site's content does not have yet, after loading both CV PDFs
(`public/cv/francisco-guinez-cv-{es,en}.pdf`). Only the owner can fill these in;
nothing here should be guessed.

## Placeholders

None. Every field in `src/content/` comes from the CVs; fields the CVs do not
give are left out rather than written as `[marcador]` / `[placeholder]`.

## Differences between the Spanish and English CVs

The English CV is a translation of the Spanish one and no fact appears in only one of them.
Wording differences worth a look:

- English CV, _TA, Information Visualization_: the period reads "Jul 2021 - Dic 2021" ("Dic" is Spanish).
- Spanish CV: the IMFD role is "Ingeniero de Software" and the current role is "Software Engineer"; the English CV says "Software Engineer" for both.
- Mobile Developer organization: "GeoVictoria y PUC de Chile" (es) and "GeoVictoria and UC Chile" (en).
- Torneo Delibera: the English CV says "Chilean National Congress"; the Spanish one, "Congreso Nacional".

## Links in the CVs that the content does not carry

The schemas hold one URL per entry, linked from the organization name. These CV links had no field:

- Series A news article (Software Engineer, current role): `https://www.df.cl/df-lab/innovacion-y-startups/toku-fintech-chilena-levanta-serie-a-de-us-48-millones`
- "agile" (current role): `https://agilemanifesto.org/iso/en/manifesto.html`
- IMFD interactive visualization demo: `https://fdoflorenzano.github.io/imfd-demo/demo/`
- Information Visualization course page: `https://puc-infovis.github.io/version-2021/`
- LabLab - MiGuru: two links (`https://www.lablab.cl/`, `https://miguru.ai/`) for one organization field.
- GeoVictoria (`https://www.geovictoria.com/cl/`): the CV links only part of "GeoVictoria y PUC de Chile".
- Side projects: `https://github.com/fguinez/quevotaron`, `https://github.com/fguinez/nueva-constitucion`,
  `https://github.com/fguinez/minneapolis-police-use-of-force`.

## Missing from the CVs

- Tagline: the home page shows the CV subtitle (degree and university) and a visible `[marcador]` / `[placeholder]` for the tagline, set in `src/lib/i18n/ui/`.
- Photo or avatar. (Open Graph images are generated from the name and page titles: `pnpm og`.)
- Current location for the profile (`profile.location` is empty).
- Project write-ups: the CV names three side projects (QueVotaron, Nueva Constitución,
  Minneapolis: Violencia Policial y Racismo) with repository links only. The `projects`
  schema needs a summary, year, role, stack and status for each, so `projects` stays empty.
- Tech stack per position (`experience.stack` is empty everywhere).
- A date for _BIAS@ECIR2021 conference application_ (only the conference name suggests 2021).
- Location for Escuela Popular Aurora Argomedo, Cuerpo de Tutores de Ingeniería UC and InGénero.
- Highlights for both education entries.
