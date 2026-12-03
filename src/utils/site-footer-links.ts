// Kept apart from site-footer.ts, which queries the CMS, so the footer
// component can use it without bundling the CMS client.

const ALLOWED_PROTOCOLS = ["http:", "https:", "mailto:", "tel:"]

/**
 * Whether a footer section link from the CMS can be shown. Only the kinds of
 * link the footer needs are allowed, so a mistake in the CMS can't add a
 * `javascript:` link.
 *
 * @see docs/site-footer.md § "Footer content"
 * @param url - The link's URL from the CMS.
 * @returns true for paths, fragments and http(s), mailto and tel URLs.
 */
export function isAllowedLinkUrl(url: string | null | undefined): boolean {
    const trimmedUrl = url?.trim()
    if (!trimmedUrl) {
        return false
    }
    if (trimmedUrl.startsWith("/") || trimmedUrl.startsWith("#")) {
        return true
    }
    try {
        return ALLOWED_PROTOCOLS.includes(new URL(trimmedUrl).protocol)
    } catch {
        return false
    }
}
