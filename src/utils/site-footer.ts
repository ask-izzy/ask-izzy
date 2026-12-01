import siteFooterQuery from "@/queries/content/siteFooter"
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
