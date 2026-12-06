# Changelog

## [1.1.0](https://github.com/fguinez/fguinez.cl/compare/v1.0.2...v1.1.0) (2026-12-06)


### Features

* add colophon page with security and quality audits ([#40](https://github.com/fguinez/fguinez.cl/issues/40)) ([5d03a37](https://github.com/fguinez/fguinez.cl/commit/5d03a37fac09054c014e99e765a448c05165c746))
* **seo:** add JSON-LD and page-specific titles, descriptions, OG alts ([#32](https://github.com/fguinez/fguinez.cl/issues/32)) ([673f97d](https://github.com/fguinez/fguinez.cl/commit/673f97d8acf31a3fa08559a1805f57ff1b473e52))


### Bug Fixes

* **a11y:** expose pin number background and fix th-has-data-cells ([#28](https://github.com/fguinez/fguinez.cl/issues/28)) ([9eb16fd](https://github.com/fguinez/fguinez.cl/commit/9eb16fdb0a78243eaa35c0cafb4b1fcdd15c4c60))
* font-swap CLS, per-page sitemap dates, alumniOf and home titles ([#37](https://github.com/fguinez/fguinez.cl/issues/37)) ([acc80e7](https://github.com/fguinez/fguinez.cl/commit/acc80e7318617e56b05d42e2893636c32aaed24b))
* **headers:** send no referrer and publish security.txt ([#29](https://github.com/fguinez/fguinez.cl/issues/29)) ([daa2f39](https://github.com/fguinez/fguinez.cl/commit/daa2f39ad15f4ecd5cb795afff60a5e5836d0f84))
* redirect slash-less URLs permanently and add sitemap lastmod ([#30](https://github.com/fguinez/fguinez.cl/issues/30)) ([7c4c09d](https://github.com/fguinez/fguinez.cl/commit/7c4c09d40a28b6e3d78b476bd260887daac731f5))
* **seo:** use one Person url across locales ([#39](https://github.com/fguinez/fguinez.cl/issues/39)) ([28e27a5](https://github.com/fguinez/fguinez.cl/commit/28e27a5c553a4ebeb53f11c234244f4c9a1e7ee6))
* shorten home titles, redirect sitemap.xml, record font CLS finding ([#38](https://github.com/fguinez/fguinez.cl/issues/38)) ([5eaad47](https://github.com/fguinez/fguinez.cl/commit/5eaad47ebb9ec5bda0e5273c6ebcb3ac24c6e88b))


### Performance Improvements

* **fonts:** subset and unhint B612, preload only the LCP face ([#34](https://github.com/fguinez/fguinez.cl/issues/34)) ([69b9f72](https://github.com/fguinez/fguinez.cl/commit/69b9f72b0a664f15e96b3007cfe7409d75de3c57))

## [1.0.2](https://github.com/fguinez/fguinez.cl/compare/v1.0.1...v1.0.2) (2026-12-05)


### Bug Fixes

* **deps:** override @lhci/cli chrome-launcher to drop glob 7 ([#24](https://github.com/fguinez/fguinez.cl/issues/24)) ([60898fc](https://github.com/fguinez/fguinez.cl/commit/60898fc68b0310590b9f20fea5a509961d2ed094))


### Performance Improvements

* preload B612 Mono and require Trusted Types ([#27](https://github.com/fguinez/fguinez.cl/issues/27)) ([5ac6728](https://github.com/fguinez/fguinez.cl/commit/5ac6728d7043d46d5346dc9b3a8bc7a054deaad4))

## [1.0.1](https://github.com/fguinez/fguinez.cl/compare/v1.0.0...v1.0.1) (2026-12-05)


### Bug Fixes

* **home:** align pinout labels with their leads ([#14](https://github.com/fguinez/fguinez.cl/issues/14)) ([fdb6abc](https://github.com/fguinez/fguinez.cl/commit/fdb6abc5edbe123f0495dfa91616a51508d47c49))

## 1.0.0 (2026-12-05)


### Features

* **content:** add typed content collections behind a repository ([fbb32ac](https://github.com/fguinez/fguinez.cl/commit/fbb32ac995314154ab0b666198e9e8933e338632))
* **content:** load profile, experience and skills from the CV ([#2](https://github.com/fguinez/fguinez.cl/issues/2)) ([c06d6aa](https://github.com/fguinez/fguinez.cl/commit/c06d6aa3b9e22a37ba3038c74502a94401a9933d))
* **design:** adopt banco-electronico design ([#9](https://github.com/fguinez/fguinez.cl/issues/9)) ([05c03b6](https://github.com/fguinez/fguinez.cl/commit/05c03b6161b22f5668f1ae4e86e9b9fab31456d1))
* **home:** drop the tagline and document TLS 1.2 ([#10](https://github.com/fguinez/fguinez.cl/issues/10)) ([b223742](https://github.com/fguinez/fguinez.cl/commit/b2237425b91ba1c957c5fc196ed33edcb6bf1a22))
* **home:** trim pinout details and refresh the summary ([#12](https://github.com/fguinez/fguinez.cl/issues/12)) ([24078eb](https://github.com/fguinez/fguinez.cl/commit/24078eb176d0b9443bef161f36b6f3faa0f6b1ab))
* **i18n:** add locales, localized routes and UI dictionaries ([89bec6d](https://github.com/fguinez/fguinez.cl/commit/89bec6d3089ea29513048b276a8fff3c8ea5c43e))
* **lib:** add date, project, link and SEO meta helpers ([72d62df](https://github.com/fguinez/fguinez.cl/commit/72d62df1f3834b529e92692789fcc529e4f8d71e))
* **security:** generate CSP and security headers at build time ([46ff23f](https://github.com/fguinez/fguinez.cl/commit/46ff23fea39c9516c3459d105db632751c2b10ee))
* **ui:** add neutral layout, views and routing-only pages ([d084d01](https://github.com/fguinez/fguinez.cl/commit/d084d01fb559325be808d93c20f8965553c92a81))


### Bug Fixes

* address the staff review findings ([#11](https://github.com/fguinez/fguinez.cl/issues/11)) ([ac734bb](https://github.com/fguinez/fguinez.cl/commit/ac734bb57e671b28b2865ac8bf7991acaaf8baed))
* **ci:** deploy with the production environment token ([#13](https://github.com/fguinez/fguinez.cl/issues/13)) ([17611fd](https://github.com/fguinez/fguinez.cl/commit/17611fd726db39c65dbda493c7c5ca42354f606b))
* **deps:** override vulnerable glob and minimatch in linkinator ([8dff5cd](https://github.com/fguinez/fguinez.cl/commit/8dff5cd46b5c3d70b7feddecbb3071c46a5b1e81))
