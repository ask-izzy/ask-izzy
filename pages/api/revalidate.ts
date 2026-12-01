import cmsAllPagesQuery from "@/queries/content/allPages"
import {queryGraphQlWithErrorLogging} from "@/src/utils/apolloClient";
import {getAllPathsWithFooter} from "@/src/utils/site-footer";

// so instead let's not bother and fix it up when we move to typescript
export default async function handler(req: any, res: any): Promise<any> {
    if (req.query.secret !== process.env.STATIC_PAGE_REGENERATION_SECRET) {
        return res.status(401).json({ message: "Invalid token" });
    }

    if (req.body.event === "trigger-test") {
        res.send("Test successful");
        return
    }

    const modifiedCollectionType = req.body.model

    if (modifiedCollectionType === "page") {
        return regeneratePages([req.body.entry.Path], res)

    } else if (modifiedCollectionType === "callout") {
        const calloutId = req.body.entry.documentId
        const { data } = await queryGraphQlWithErrorLogging({
            query: cmsAllPagesQuery,
            fetchPolicy: "no-cache",
        })
        const contentPages = data.pages
        const pathsToRegenerate = contentPages.filter(
            page => page.CalloutBoxes.some(
                calloutBox => calloutBox.callout.documentId === calloutId
            )
        ).map(page => page.Path)

        return regeneratePages(pathsToRegenerate, res)

    } else if (modifiedCollectionType === "site-footer") {
        // Every page showing the footer has a copy of it baked in.
        // See docs/site-footer.md § "Updating pages when the footer changes"
        return regeneratePages(await getAllPathsWithFooter(), res)
    }

    return res.status(500).send("Error revalidating");
}

async function regeneratePages(paths: Array<string>, res) {
    // Wait for every regeneration so failures are reported rather than
    // becoming unhandled rejections after the response has been sent.
    const results = await Promise.allSettled(
        paths.map(path => res.revalidate(path))
    )
    const failedPaths = paths.filter(
        (path, index) => results[index].status === "rejected"
    )
    if (failedPaths.length) {
        results
            .filter(result => result.status === "rejected")
            .forEach(result => console.error(result.reason))
        console.error(
            "An error occurred when attempting to regenerate:",
            failedPaths
        )
        return res.status(500).send("Error revalidating");
    }
    return res.json({ revalidated: true });
}
