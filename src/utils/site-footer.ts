import siteFooterQuery from "@/queries/content/siteFooter"
import cmsAllPagesQuery from "@/queries/content/allPages"
import {queryGraphQlWithErrorLogging} from "@/src/utils/apolloClient"
import type {SiteFooterProps} from "@/types/site-footer"

/**
 * Fetches the footer content from the CMS for a page's getStaticProps.
 *
 * Errors are deliberately not caught: failing the build or the
 * regeneration keeps the previously generated page (and its footer) rather
 * than publishing a page with the footer missing.
 *
 * @see docs/site-footer.md § "Fetching the footer"
 * @returns The `siteFooter` page prop.
 */
export async function getSiteFooterProps(): Promise<SiteFooterProps> {
    const {data} = await queryGraphQlWithErrorLogging({
        query: siteFooterQuery,
        fetchPolicy: "no-cache",
    })
    return {siteFooter: data.siteFooter?.Content ?? null}
}

// Routes (other than CMS content pages) whose page renders the footer and so
// must be regenerated when it changes. /404 isn't here: the 404 page is
// served for every unknown path, so it regenerates on a timer instead.
// See docs/site-footer.md § "Updating pages when the footer changes"
export const STATIC_ROUTES_WITH_FOOTER = [
    "/",
    "/my-list",
    "/add-service",
    "/bushfire-support",
    "/disability-advocacy-finder",
]

export async function getAllPathsWithFooter(): Promise<Array<string>> {
    const {data} = await queryGraphQlWithErrorLogging({
        query: cmsAllPagesQuery,
        fetchPolicy: "no-cache",
    })
    return [
        ...STATIC_ROUTES_WITH_FOOTER,
        ...data.pages.map(page => page.Path),
    ]
}
