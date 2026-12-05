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
    // These sites answer automated requests with 401, 405 or 429; browsers load them.
    String.raw`^https://www\.bcn\.cl/delibera$`,
    String.raw`^https://www\.instagram\.com/tutores\.inguc/$`,
    String.raw`^https://www\.linkedin\.com/in/fhguinez/$`,
  ],
};
