import type {
    SiteFooterBlock,
    SiteFooterSection,
} from "@/types/site-footer"

// Mirrors the footer content imported into the real CMS from the footer that
// used to be hard-coded in BrandedFooter.

const changeDetailsEmailBody = encodeURIComponent(
    "Service name:\n\nContact name:\n\nContact number:\n\n" +
    "Contact email:\n\nDetails of change:\n\n"
)
const mailto = (subject: string) =>
    `mailto:support@askizzy.org.au?subject=${encodeURIComponent(subject)}` +
    `&body=${changeDetailsEmailBody}`

let nextId = 1
function section(
    title: string,
    links: Array<[string, string]>
): SiteFooterSection {
    return {
        __typename: "ComponentSiteFooterSiteFooterSection",
        id: String(nextId++),
        SectionTitle: title,
        Contents: links.map(([text, url]) => ({
            id: String(nextId++),
            Type: "Link",
            Link: {URL: url, DisplayedText: text},
        })),
    }
}

export const siteFooterContent: Array<SiteFooterBlock> = [
    section("Additional information", [
        ["Help using Ask Izzy", "/using-ask-izzy"],
        ["Food Support", "/food-info"],
        ["Data Privacy", "/data-privacy"],
        ["Online Safety", "/online-safety"],
    ]),
    section("Homelessness services", [
        ["Shelters", "/homeless-shelters"],
        ["Legal Help", "/homeless-legal-services"],
        ["Financial Support", "/homeless-financial-support"],
        ["Health Care", "/homeless-health-care"],
    ]),
    section("Ask Izzy", [
        ["About Ask Izzy", "https://about.askizzy.org.au/about/"],
        ["What's new", "/what-is-new"],
        ["Donate to us", "https://infoxchange.giveeasy.org/ask-izzy"],
        ["Leave feedback", mailto("Your Ask Izzy feedback")],
        ["Terms of use", "/terms"],
    ]),
    section("For service providers", [
        ["Add a service", "/add-service"],
        ["Update service details", mailto("Update service details")],
        ["Ask Izzy resources", "https://about.askizzy.org.au/downloads/"],
    ]),
    section("Founding partners", [
        ["Google", "https://www.google.org"],
        ["REA Group", "https://www.rea-group.com"],
        ["News Corp Australia", "https://www.newscorpaustralia.com"],
    ]),
    {
        __typename: "ComponentSiteFooterSiteFooterUnstructuredContent",
        id: String(nextId++),
        UnstructuredContent:
            "[![Ask Izzy on Facebook](/uploads/facebook.svg)]" +
                "(https://www.facebook.com/askizzyau) " +
            "[![Ask Izzy on Instagram](/uploads/instagram.svg)]" +
                "(https://www.instagram.com/askizzyau/)",
    },
]

export default (): {documentId: string, Content: Array<SiteFooterBlock>} => ({
    documentId: "site-footer",
    Content: siteFooterContent,
})
