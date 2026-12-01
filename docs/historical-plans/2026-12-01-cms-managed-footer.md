# Manage the footer's main links in the CMS

## Goal

Make the `.main-links` section of the site footer editable in the CMS, using
the new Site Footer single type in `ask-izzy-cms`, and import the
then-hard-coded footer into it.

## Decisions

- **Fetch in `getStaticProps` and revalidate on webhook**, rather than a
  client-side Apollo query. Every page with the footer is statically
  generated, and fetching at build time keeps the footer links in the HTML.
  The cost is that a footer edit regenerates every page with the footer.
  A client-side query (like `AlertBannerList`) and a client-side query that
  falls back to the old hard-coded footer were both considered and rejected.
- **A React context carries the footer from page props**, so page components
  (`StaticPage`, `HomePage`, …) don't need to pass it down to `BrandedFooter`.
- **Social icons are an Unstructured Content (markdown) block**, with the
  SVGs uploaded to the CMS media library. The schema's item type enum only
  has `Link`, and markdown images inside links cover icon links without new
  item types.
- **/404 regenerates on a 60 second timer** instead of from the webhook,
  because nobody tested whether Next's on-demand revalidation works for the
  404 page.
- **Errors from the footer fetch aren't caught**, so a CMS outage keeps the
  previous page instead of publishing one without the footer.
- **The grid uses auto-placement instead of named areas**, because the
  sections are no longer known in advance.

## Steps

- [x] Import the current footer into the local CMS: create and publish the
  Site Footer, upload the Facebook/Instagram SVGs and give the public role
  `find` on it. This used a one-off script run inside the CMS container
  with Strapi's document service.
- [x] Add the `siteFooter` query, types, `getSiteFooterProps` and the
  context provider.
- [x] Render `.main-links` from the CMS content and make the grid generic.
- [x] Fetch the footer in `getStaticProps` for every route that renders it.
- [x] Regenerate every page with the footer when the `site-footer` webhook
  fires.
- [x] Mock CMS schema, resolver and fixture. Storybook story.
- [x] e2e feature `test/features-2/75-site-footer.feature`.
- [x] `docs/site-footer.md` and the AGENTS.md docs table.
- [ ] Per environment: import the content, set the public permission and check
  the webhook (see docs/site-footer.md § "Setting up an environment").
