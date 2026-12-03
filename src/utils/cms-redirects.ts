import type {Redirect} from "next"

import cmsRedirectsQuery from "@/queries/content/redirects"
import {queryGraphQlWithErrorLogging} from "@/src/utils/apolloClient"

/**
 * Looks up a CMS redirect for a path, for use in getStaticProps once nothing
 * else (a category or content page) matched the path.
 *
 * @see docs/cms-redirects.md § "Matching"
 * @param path - The requested path, eg "/old/page".
 * @returns A temporary redirect to the destination, or null when the CMS has
 *   no usable redirect for the path.
 */
export async function getCmsRedirect(path: string): Promise<Redirect | null> {
    const normalisedPath = normalisePath(path)
    const {data} = await queryGraphQlWithErrorLogging({
        query: cmsRedirectsQuery,
        fetchPolicy: "no-cache",
        variables: {paths: pathVariants(normalisedPath)},
    })
    const redirect = data.redirects[0]
    if (!redirect) {
        return null
    }

    const destination = (redirect.DestinationURL || "").trim()
    if (!isValidDestination(destination)) {
        console.warn(
            `Ignoring CMS redirect for "${redirect.RedirectedPath}": ` +
                `destination "${destination}" must be a path starting with ` +
                `"/" or an http(s) URL`
        )
        return null
    }
    if (
        destination.startsWith("/") &&
        normalisePath(destination.replace(/[?#].*/, "")) === normalisedPath
    ) {
        console.warn(
            `Ignoring CMS redirect for "${redirect.RedirectedPath}": ` +
                "it redirects to itself"
        )
        return null
    }

    // Temporary so browsers don't cache it forever: redirects in the CMS can
    // be changed or removed. See docs/cms-redirects.md § "Redirect responses"
    return {destination, permanent: false}
}

// "/a/b/" and "a/b" both become "/a/b"
function normalisePath(path: string): string {
    return "/" + path.replace(/^\/+|\/+$/g, "")
}

// CMS editors may or may not include the leading or trailing slash
function pathVariants(normalisedPath: string): Array<string> {
    const withoutLeadingSlash = normalisedPath.slice(1)
    return [
        normalisedPath,
        `${normalisedPath}/`,
        withoutLeadingSlash,
        `${withoutLeadingSlash}/`,
    ]
}

function isValidDestination(destination: string): boolean {
    if (destination.startsWith("/")) {
        // Browsers treat "//host", "/\host" and the like as another site, and
        // ignore tabs and newlines in URLs, so allow none of them in paths.
        return !/^\/[\\/]/.test(destination) && !/[\\\s]/.test(destination)
    }
    try {
        return ["http:", "https:"].includes(new URL(destination).protocol)
    } catch {
        return false
    }
}
