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
    // The Chilean Congress library answers automated requests with 401/405; browsers load it.
    String.raw`^https://www\.bcn\.cl/`,
  ],
};
