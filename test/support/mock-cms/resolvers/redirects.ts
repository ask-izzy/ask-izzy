type Redirect = {
    documentId: string,
    RedirectedPath: string,
    DestinationURL: string,
}

export default (
    parent: any, args: any, context: any, info: any
): Array<Redirect> => {
    const paths: Array<string> | undefined =
        args?.filters?.RedirectedPath?.in || info?.variableValues?.paths
    return redirects
        .filter(redirect => !paths || paths.includes(redirect.RedirectedPath))
        .slice(0, args?.pagination?.limit ?? undefined)
}

let nextId = 1
const redirect = (from: string, to: string): Redirect => ({
    documentId: `redirect-${nextId++}`,
    RedirectedPath: from,
    DestinationURL: to,
})

export const redirects: Array<Redirect> = [
    redirect("/old-shelters", "/homeless-shelters"),
    redirect("/old/nested/shelters", "/homeless-shelters"),
    // Saved in the CMS with a trailing slash and no leading slash
    redirect("old/trailing-slash/", "/terms"),
    redirect("/old/external", "https://www.example.com/somewhere"),
    redirect("/old/invalid-destination", "not a url"),
    redirect("/old/loop", "/old/loop/"),
    // Paths that already are a content page or category aren't redirected
    redirect("/terms", "/homeless-shelters"),
    redirect("/food", "/homeless-shelters"),
]
