import React, {createContext, useContext} from "react"
import type {ReactNode} from "react"

import type {SiteFooterContent} from "@/types/site-footer"

// Carries the footer content that a page fetched in getStaticProps (as the
// `siteFooter` page prop) down to BrandedFooter.
// See docs/site-footer.md § "Fetching the footer"
const SiteFooterContext = createContext<SiteFooterContent>(null)

type ProviderProps = {
    siteFooter: SiteFooterContent | undefined,
    children: ReactNode,
}

export function SiteFooterProvider(
    {siteFooter, children}: ProviderProps
): ReactNode {
    return (
        <SiteFooterContext.Provider value={siteFooter ?? null}>
            {children}
        </SiteFooterContext.Provider>
    )
}

export const useSiteFooter = (): SiteFooterContent =>
    useContext(SiteFooterContext)
