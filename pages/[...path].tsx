import type {GetStaticPaths, GetStaticProps} from "next"

import {getCmsRedirect} from "@/src/utils/cms-redirects"

// Catches multi-segment paths that no other page or rewrite handles (single
// segment paths go to [categoryOrContentPageSlug]) and sends them on if
// there's a redirect for them in the CMS, otherwise it's a 404.
// See docs/cms-redirects.md § "Which paths are checked"

type Params = {path: Array<string>}

export const getStaticPaths: GetStaticPaths<Params> = async() => ({
    paths: [],
    fallback: "blocking",
})

export const getStaticProps: GetStaticProps<{}, Params> = async({params}) => {
    const path = `/${(params?.path || []).join("/")}`
    try {
        const redirect = await getCmsRedirect(path)
        if (redirect) {
            return {redirect, revalidate: 10}
        }
    } catch (error) {
        console.error(
            `Error when looking up a CMS redirect for "${path}":`,
            error?.message || error
        )
    }
    return {notFound: true, revalidate: 10}
}

// Never rendered: getStaticProps always redirects or 404s
export default function CmsRedirectPage(): null {
    return null
}
