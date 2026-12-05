/** Checks every internal link of the built site; external links are checked too, with retries. */
export default {
  recurse: true,
  retry: true,
  retryErrors: true,
  retryErrorsCount: 3,
  timeout: 10_000,
  skip: [
    // The site's own absolute URLs (canonical, hreflang, og:url) name production, which
    // does not serve this build; unit and e2e tests pin those URLs to real pages instead.
    String.raw`^https://fguinez\.cl/`,
    // TODO: remove once public/cv/francisco-guinez-cv-{es,en}.pdf are committed.
    String.raw`/cv/francisco-guinez-cv-(es|en)\.pdf$`,
  ],
};
