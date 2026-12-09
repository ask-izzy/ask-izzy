import * as React from "react"
import type { GetStaticProps } from "next"

import DisabilityAdvocacyFinderInfoPage from "@/components/pages/DisabilityAdvocacyFinder"
import type {RouteSharedProps} from "@/types/routes"
import type {SiteFooterProps} from "@/types/site-footer"
import {getSiteFooterProps} from "@/src/utils/site-footer"
import { useRouter } from "next/router"
import ResultsListPage from "@/components/pages/ResultsListPage"

export const getStaticProps: GetStaticProps<RouteSharedProps & SiteFooterProps> = async(context) => {
    return {
        props: {
            ...await getSiteFooterProps(),
            pageTitle: "Disability Advocacy Finder",
            pageType: ["Static Page", "Disability Advocacy Finder"],
        },
    }
}

export default function DisabilityAdvocacyFinderPage(): React.ReactNode {
    const router = useRouter()
    if ("helpSpecialisation" in router.query) {
        return (
            <ResultsListPage />
        )
    }
    return <DisabilityAdvocacyFinderInfoPage />
}
