// Shape of the CMS "Site Footer" single type, as returned by
// queries/content/siteFooter.ts. See docs/site-footer.md.

export type SiteFooterLink = {
    URL: string,
    DisplayedText: string | null,
}

export type SiteFooterItem = {
    id: string,
    Type: "Link",
    Link: SiteFooterLink | null,
}

export type SiteFooterSection = {
    __typename: "ComponentSiteFooterSiteFooterSection",
    id: string,
    SectionTitle: string,
    Contents: Array<SiteFooterItem>,
}

export type SiteFooterUnstructuredContent = {
    __typename: "ComponentSiteFooterSiteFooterUnstructuredContent",
    id: string,
    UnstructuredContent: string | null,
}

export type SiteFooterBlock = SiteFooterSection | SiteFooterUnstructuredContent

// null when the CMS has no published site footer
export type SiteFooterContent = Array<SiteFooterBlock> | null

export type SiteFooterProps = {
    siteFooter: SiteFooterContent,
}
