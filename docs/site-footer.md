# Site footer

The site footer (`src/components/BrandedFooter.tsx`) has two parts:

- **The main links** (`.main-links`): the headed lists of links and the social
  media icons. These are managed in the CMS.
- **The other content** (`.other-content`): the Infoxchange blurb, the
  acknowledgement of country and the copyright line. These are still
  hard-coded.

## Footer content

The main links come from the CMS's **Site Footer** single type
(`api::site-footer.site-footer` in `ask-izzy-cms`). Its only field, `Content`,
is a dynamic zone of blocks that the footer shows in order:

| CMS component | GraphQL type | Shown as |
| --- | --- | --- |
| Site Footer Section (`site-footer.site-footer-section`) | `ComponentSiteFooterSiteFooterSection` | A region with `SectionTitle` as its heading and a list of its `Contents`. |
| Site Footer Unstructured Content (`site-footer.site-footer-unstructured-content`) | `ComponentSiteFooterSiteFooterUnstructuredContent` | `UnstructuredContent` rendered as markdown with `StrapiMarkdown`. |

Each item in a section's `Contents` is a Site Footer Item with a `Type`. The
only type so far is `Link`, which uses the shared Link component (`URL`,
`DisplayedText`). A link with no `DisplayedText` shows its URL. Items with an
unknown type or no URL are skipped, as are block types the site doesn't know
about, so new options can be added to the CMS before the site supports them.

Links are only shown if their URL is a path (`/…`), a fragment (`#…`) or an
`http`, `https`, `mailto` or `tel` URL, so a mistake in the CMS can't add a
`javascript:` link. The check is `isAllowedLinkUrl()` in
`src/utils/site-footer-links.ts`. A section with no links left to show is
left out, heading included. Links in Unstructured Content blocks are handled
by `StrapiMarkdown`, which already drops unsafe URLs.

The social media icons are an Unstructured Content block. The icons are SVGs
uploaded to the CMS media library, and the markdown links to them, eg
`[![Ask Izzy on Facebook](/uploads/facebook_<hash>.svg)](https://www.facebook.com/askizzyau)`.
The image's alt text is the link's accessible name. `StrapiMarkdown` points
relative image URLs at the CMS.

If the CMS has no published Site Footer, the main links are left out and only
the other content is shown.

The mailto links ("Leave feedback", "Update service details") are stored in
the CMS as full `mailto:` URLs, including the address and the encoded email
template. They no longer use `NEXT_PUBLIC_SITE_EMAIL`.

## Fetching the footer

Pages are statically generated, so the footer is fetched at build time and
baked into each page that shows it, keeping the links in the HTML.

- Every route whose page renders `BrandedFooter` calls `getSiteFooterProps()`
  (`src/utils/site-footer.ts`) in its `getStaticProps` and returns the
  `siteFooter` prop. These are `/`, `/my-list`, `/add-service`,
  `/bushfire-support`, `/disability-advocacy-finder`, `/404` and the CMS
  content pages in `pages/[categoryOrContentPageSlug]/index.tsx`. Category
  results pages don't show the footer, so they don't fetch it. The one
  exception is when a results page shows the 404 page in place of results
  (no search type), which then has a footer without the main links.
- `_app.tsx` passes `pageProps.siteFooter` to `SiteFooterProvider`
  (`contexts/site-footer-context.tsx`), and `BrandedFooter` reads it with
  `useSiteFooter()`. That way page components don't need to pass it down.
- A new page that renders the footer must fetch it in `getStaticProps` and
  be added to `STATIC_ROUTES_WITH_FOOTER` (see below). Otherwise its footer
  will have no main links.
- CMS errors aren't caught. The build fails, or a regeneration fails and Next
  keeps serving the previous version of the page. On content pages the
  footer is fetched outside the `try` that turns errors into a 404 for the
  same reason. It's only fetched once the path is known to be a content
  page, so a footer error can't turn an unknown path's 404 into a 500.

## Updating pages when the footer changes

The CMS webhook calls `POST /api/revalidate`. When the changed model is
`site-footer`, it regenerates every page with the footer:
`STATIC_ROUTES_WITH_FOOTER` plus the path of every CMS content page.

The webhook doesn't regenerate `/404`. Next's on-demand revalidation expects
a page that answers 200, and nobody has tested whether it works for the
404 page. Instead its `getStaticProps` sets `revalidate: 60`, so it picks up
footer changes on the first visit more than a minute after the change.

`regeneratePages` runs up to five regenerations at a time, since each one
makes several CMS queries. It waits for all of them and returns a 500 if any
failed, logging the paths that did.

## Layout

Since the sections come from the CMS, `.main-links` places blocks in order in
a grid rather than in named grid areas: three columns, two below 680px and one
below 450px. The default content fills the grid in the same order the
hard-coded footer did.

## Setting up an environment

These live in the CMS database, so each environment needs them done once in
the CMS admin:

- **Content:** Create and publish the Site Footer, and upload the social
  icons to the media library.
- **Permissions:** Under Settings → Users & Permissions → Roles → Public, allow
  `find` on Site-footer. Without it the GraphQL query fails with "Forbidden
  access", and so do builds.
- **Webhook:** The existing revalidation webhook should fire on entry
  publish/unpublish/update events. These cover the Site Footer too, because
  webhooks aren't per content type.

## Testing

- The mock CMS (`test/support/mock-cms`) serves the default footer from
  `resolvers/site-footer.ts`. The Storybook story uses the same fixture.
- `test/features-2/75-site-footer.feature` covers sections, links,
  unstructured content, and the footer on content and 404 pages.
- `test/unit/site-footer-links.spec.ts` covers which link URLs are shown.
