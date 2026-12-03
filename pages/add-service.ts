import type { GetStaticProps } from "next"

export { default } from "@/components/pages/AddServicePage"
import type {RouteSharedProps} from "@/types/routes"
import type {SiteFooterProps} from "@/types/site-footer"
import {getSiteFooterProps} from "@/src/utils/site-footer"

export const getStaticProps: GetStaticProps<RouteSharedProps & SiteFooterProps> = async(context) => {
    return {
        props: {
            ...await getSiteFooterProps(),
            pageTitle: "Add a service",
            pageType: ["Static Page", "Add a Service"],
        },
    }
}