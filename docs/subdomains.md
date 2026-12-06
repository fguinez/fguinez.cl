# Project subdomains

Each project can live at `<name>.fguinez.cl`, in its own repository, while the
main site only links to it.

## Before you start

The apex sends HSTS with `includeSubDomains` and is meant for the browser preload
list, so **every subdomain must serve HTTPS**, forever. Plain-HTTP services cannot
be exposed under `fguinez.cl`.

Never edit or delete the zone's MX or TXT records: they carry email. The `send`
and `rsend` names belong to Resend, which sends the domain's mail; see
[security.md](security.md#email).

## Choose how the project is served

1. **A Cloudflare Worker or static site from its own repository** (preferred).
   In that repository's `wrangler.jsonc`:

   ```jsonc
   "routes": [{ "pattern": "<name>.fguinez.cl", "custom_domain": true }]
   ```

   The first deploy creates the DNS record and the certificate.

2. **An external host** (for example GitHub Pages). Add a proxied `CNAME`
   `<name>` → the host's target in the Cloudflare dashboard, then configure the
   custom domain on the host's side.

3. **A service running on your own machine**, through Cloudflare Tunnel:

   ```sh
   cloudflared tunnel create <name>
   cloudflared tunnel route dns <name> <name>.fguinez.cl
   cloudflared tunnel run --url http://localhost:<port> <name>
   ```

## Link it from the main site

Add the project to `src/content/projects/` (one file per locale, see
[`src/content/AGENTS.md`](../src/content/AGENTS.md)) with:

```yaml
live:
  subdomain: <name>
```

The site renders it as `https://<name>.fguinez.cl/`.
