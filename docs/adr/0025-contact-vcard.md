# 0025. Contact card as one vCard 3.0 file

- Status: accepted
- Date: 2026-12-25

## Context

A visitor who wants to keep the contact details has to copy each channel by hand.
A phone can import them in one step from a vCard, but readers support different
versions and extensions, and a file with personal data must not say more than the
site does.

## Decision

- `src/lib/vcard.ts` renders `/francisco-guinez.vcf` at build time, and the contact
  page links to it. There is no client script.
- **Only published contact details**: the name, the site and the channels in
  `src/content/links/`, which the contact page already lists. No phone, address,
  employer, title or photo. An e2e test compares the file with the page.
- **vCard 3.0** ([RFC 2426](https://www.rfc-editor.org/rfc/rfc2426)). [Apple
Contacts exports it](https://support.apple.com/guide/contacts/adrbk1526/mac), and Android's own
  [importer](https://android.googlesource.com/platform/packages/apps/Contacts/+/refs/heads/main/src/com/android/contacts/vcard/ImportProcessor.java)
  tries only 2.1 and 3.0 when it detects the version.
- Lines fold at 75 octets, never inside a character, which meets both RFC 2426
  (75 characters) and RFC 6350 (75 octets).
- Profiles are plain `URL` properties named with Apple's `X-ABLabel`, so a reader
  that ignores the label keeps the link.
- `profile.familyName` marks where the surnames start, because `N` is required and
  a program cannot tell a second given name from a first surname. The schema
  requires it to be the end of `name`, so the two cannot disagree.
- **One file for both languages**: nothing in it is translated (a link without a label
  or a brand is named by its host), and the JSON-LD already gives the person one URL
  across locales.
- It is served as `text/vcard; charset=utf-8` (3.0 has no charset parameter of its
  own) with `Content-Disposition: attachment`. It keeps the default revalidation
  instead of a day of cache, so a changed address is never served stale.

## Alternatives

- **vCard 4.0** ([RFC 6350](https://www.rfc-editor.org/rfc/rfc6350)): always UTF-8 and
  the current standard, but Android's importer does not try it.
- **`X-SOCIALPROFILE` for the profiles**: an Apple extension; Android's importer does not read it, so the links would be lost.
- **A committed file in `public/`**: could drift from the content.
- **A QR code**: useful on paper, not to someone already on the page.

## Consequences

- A new entry in `src/content/links/` appears in the page and in the card.
- A saved contact does not update when the site does.
- Renaming the file means changing its page file and `vcardPath` together; the e2e
  tests fail if they differ.
