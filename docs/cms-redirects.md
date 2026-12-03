# Redirects managed in the CMS

CMS editors can redirect paths on Ask Izzy to another page or site using the
**Redirect** collection type (`api::redirect.redirect` in `ask-izzy-cms`).
Each redirect has a `RedirectedPath` (eg `/old/page`) and a `DestinationURL`.

These are separate from the hard-coded redirects in `next.config.js`
(`redirects()`), which Next applies before any page. A hard-coded redirect
always wins over a CMS one for the same path.

## Which paths are checked

The site only looks for a CMS redirect when a path isn't already a page:

- **Single segment paths** (eg `/old-page`) go to
  `pages/[categoryOrContentPageSlug]/index.tsx`. It checks for a redirect only
  after finding that the path is neither a category nor a CMS content page.
- **Paths with several segments** (eg `/old/nested/page`) that no other page
  or rewrite handles go to the catch-all `pages/[...path].tsx`. It either
  redirects or shows the 404 page. The category rewrites in
  `next.config.js` (eg `/food/Melbourne-VIC`) are `afterFiles` rewrites, which
  Next applies before dynamic routes like the catch-all, so they still work.

Both use `getCmsRedirect()` in `src/utils/cms-redirects.ts`.

## Matching

- The path is matched exactly, but leading and trailing slashes in
  `RedirectedPath` don't matter. `/old/page`, `/old/page/`, `old/page` and
  `old/page/` all match a request for `/old/page`. Matching is case
  sensitive, and query strings aren't considered.
- If several published redirects match, the most recently updated one wins.
- Existing pages win. A redirect for a path that is a category or content
  page is ignored.
- Unusable redirects are ignored, with a warning in the server log, and the
  path gets a 404. A `DestinationURL` must be either a path starting with `/`
  or an `http`/`https` URL, and must not point back at the same path. A path
  can't start with `//` or contain backslashes or whitespace, since browsers
  can read those as a link to another site.

## Redirect responses

- Redirects are temporary (307), so browsers don't cache them forever. That
  means editors can change or remove them.
- Results, both redirects and 404s, come from `getStaticProps` with
  `revalidate: 10`. So a new, changed or removed redirect takes effect on
  the first request more than 10 seconds after the previous one for that
  path. The revalidate webhook doesn't handle redirects.
- On a CMS error the path gets a 404 and is retried after 10 seconds, as for
  content pages.

## Setting up an environment

The Public role needs `find` on Redirect (Settings → Users & Permissions →
Roles → Public). Without it the lookup fails and every path that would
otherwise 404 still 404s, with errors in the log.

## Testing

The mock CMS serves the redirects in
`test/support/mock-cms/resolvers/redirects.ts`, and
`test/features-2/76-cms-redirects.feature` covers them. Looking up a redirect
for `/redirect-lookup-fails` throws, to test what happens when the CMS
fails. The steps
"requesting $URL should temporarily redirect to $URL" and "requesting $URL
should not redirect" check the server response without following it. That
lets them test external destinations without leaving the test environment,
and check category pages, which move new visitors on to personalisation in
the browser.
