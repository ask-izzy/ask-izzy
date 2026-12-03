import * as React from "react";
import type { GetStaticPaths, GetStaticProps, GetStaticPropsResult } from "next"
import {promises as fs} from "fs"
import { useRouter } from "next/router"

import cmsPageQuery from "@/queries/content/page"
import cmsAllPagesQuery from "@/queries/content/allPages"
import cmsCalloutQuery from "@/queries/content/callout";
import categories, { getCategory } from "@/src/constants/categories"
import ResultsListPage from "@/components/pages/ResultsListPage"
import DynamicPage from "@/components/pages/DynamicPage"
import type {RouteSharedProps} from "@/types/routes"
import {queryGraphQlWithErrorLogging} from "@/src/utils/apolloClient";
import type {CalloutType} from "@/src/components/CalloutBox"
import NotFoundStaticPage from "@/components/pages/NotFoundStaticPage"
import {getSiteFooterProps} from "@/src/utils/site-footer"
import {getCmsRedirect} from "@/src/utils/cms-redirects"
import type {SiteFooterProps} from "@/types/site-footer"

type Props = RouteSharedProps & Partial<SiteFooterProps> & {
    categoryKey?: string,
    contentPage?: any, // Apollo doesn't generate types from the specified
        // query. After we move to typescript we should setup graphql-codegen
        // but it's okay to use Object for now since graphql is strictly typed
        // and will throw an error if the returned data doesn't fit the schema.
    embeddedCallouts?: Array<CalloutType>,
}

export const getStaticPaths: GetStaticPaths = async() => {
    // Load static pages to make sure the paths don't clash the the paths of
    // pages in the CMS or categories.
    const topLevelStaticPages = await fs.readdir("./pages")
    const staticPaths = topLevelStaticPages
        .map(filename => filename.match(/([A-Za-z0-9_-]+)(?:.js)?/)?.[1])
        .filter(pathSegment => pathSegment)

    const categoryPaths = categories
        .filter(category => !staticPaths.includes(category.key))
        .map(category => ({
            params: { categoryOrContentPageSlug: category.key},
        }))

    const contentPages = await queryGraphQlWithErrorLogging({
        query: cmsAllPagesQuery,
        fetchPolicy: "no-cache",
    }).then(res => res.data.pages)


    const contentPagePaths = contentPages
        .map(page => page.Path.replace(/^\//, ""))
        .filter(slug => {
            if (staticPaths.includes(slug)) {
                console.warn(
                    `The CMS contains a page with the same path as a static ` +
                    `page (${slug}). Ignore it.`
                )
                return false
            }
            return true
        })
        .map(slug => ({
            params: {categoryOrContentPageSlug: slug},
        }))

    return {
        paths: [
            ...categoryPaths,
            ...contentPagePaths,
        ],
        fallback: "blocking",
    }
}

export const getStaticProps: GetStaticProps<Props> = async({params}) => {
    const category = getCategory(params.categoryOrContentPageSlug as string)
    if (category) {
        return {
            props: {
                pageTitle: "Results list",
                categoryKey: category.key,
                pageType: [
                    category.key === "search" ? "Search" : "Category",
                    "Results List",
                ],
            },
        }
    }

    let contentPage
    let embeddedCallouts = []
    try {
        contentPage = await queryGraphQlWithErrorLogging({
            query: cmsPageQuery,
            fetchPolicy: "no-cache",
            variables: {
                path: `/${params.categoryOrContentPageSlug}`,
            },
        }).then(res => res.data.pages[0])

        if (!contentPage) {
            // Awaited so a CMS error in the lookup is caught below
            return await redirectOrNotFound(
                params.categoryOrContentPageSlug as string
            )
        }

        const embeddedCalloutSlugs = [
            ...(contentPage.Body || "")
                .matchAll(/>\s+\[callout\(([^)]+)\)\]\s*(?:\n|$)/g),
        ].map(matchResult => matchResult[1])

        if (embeddedCalloutSlugs.length) {
            const { data } = await queryGraphQlWithErrorLogging({
                query: cmsCalloutQuery,
                fetchPolicy: "no-cache",
                variables: {
                    keys: embeddedCalloutSlugs,
                },
            })

            embeddedCallouts = data.callouts
        }
    } catch (error) {
        if (error.graphQLErrors?.length) {
            console.error(error.graphQLErrors)
        }
        if (error.networkError) {
            console.error(error.networkError.message)
            console.error(error.networkError.result)
        }
        console.info("Request params:", params)
        console.error(
            "Error when getting props for category/content page:",
            error?.message || error,
            error?.networkError?.response?.data
        )
        return {
            notFound: true,
            revalidate: 10,
        };
    }

    // Fetched outside the try so a CMS error keeps the previously generated
    // page rather than turning it into a 404. Only fetched once we know it's
    // a content page, so a footer error can't stop unknown paths 404ing.
    // See docs/site-footer.md § "Fetching the footer"
    const siteFooterProps = await getSiteFooterProps()

    return {
        props: {
            ...siteFooterProps,
            contentPage,
            embeddedCallouts,
            pageTitle: contentPage.Title,
            pageType: [
                "Static Page",
                contentPage.Title,
            ],
        },
        revalidate: 10,
    }
}

// Only paths that aren't a category or content page can be redirected.
// See docs/cms-redirects.md § "Matching"
async function redirectOrNotFound(
    slug: string
): Promise<GetStaticPropsResult<Props>> {
    const redirect = await getCmsRedirect(`/${slug}`)
    if (redirect) {
        return {redirect, revalidate: 10}
    }

    console.error(`"${slug}" is neither a category or a content page`)
    return {
        notFound: true,
        revalidate: 10,
    }
}

export default function CategoryOrContentPage(props: Props): React.ReactNode {
    const router = useRouter()
    const category = getCategory(props.categoryKey || "")
    if (category) {
        // The results page keeps the category, title and search status of the
        // path it was first rendered for, so give each path its own instance.
        // Otherwise following a link from one results page to another (eg a
        // suggestion in the "other services" panel) shows stale results.
        // See docs/other-services-panel.md § "Results pages are remounted per path"
        return (
            <ResultsListPage key={router.asPath.split(/[?#]/)[0]} />
        )
    }

    if (props.contentPage) {
        return (
            <DynamicPage
                pageDetails={props.contentPage}
                embeddedCallouts={props.embeddedCallouts || []}
            />
        )
    }
    return <NotFoundStaticPage />
}
