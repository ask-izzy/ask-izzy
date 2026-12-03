# Redirects managed in the CMS

## Goal

Let CMS editors manage redirects with the new Redirect collection type
(`RedirectedPath`, `DestinationURL`). Both
`pages/[categoryOrContentPageSlug]/index.tsx` and a new catch-all page that
matches any number of path segments should check the CMS for a redirect.

## Decisions

- **Only paths that aren't already a page are redirected.** The redirect is
  checked after the category and content page lookups, so a stray redirect
  can't hide a live page. The catch-all only sees paths no other page or
  rewrite handled.
- **Redirects are temporary (307).** The schema has no permanent flag, and
  browsers cache permanent redirects indefinitely, which would stop editors
  changing or removing them.
- **The catch-all is `pages/[...path].tsx`**, a required catch-all next to
  `[categoryOrContentPageSlug]`. Next gives the single-segment route priority
  for one-segment paths, and applies the `afterFiles` category rewrites
  before either.
- **Leading and trailing slashes in `RedirectedPath` are ignored**, by
  querying for all four variants, since editors will enter them
  inconsistently.
- **Invalid destinations and self-redirects are ignored** with a warning, and
  the path gets a 404.
- **Changes take effect through `revalidate: 10`**, the same as content pages.
  On-demand revalidation through the webhook was left out.

## Steps

- [x] `queries/content/redirects.ts` and `getCmsRedirect()` in
  `src/utils/cms-redirects.ts`.
- [x] Check for a redirect in `[categoryOrContentPageSlug]` before returning
  a 404.
- [x] Add the catch-all `pages/[...path].tsx`.
- [x] Add Redirect to the mock CMS with fixtures. Add the e2e feature
  `test/features-2/76-cms-redirects.feature` and a step that checks redirect
  responses without following them.
- [x] `docs/cms-redirects.md` and the AGENTS.md docs table.
- [ ] Per environment: deploy the Redirect type and give the Public role `find`
  on it.
