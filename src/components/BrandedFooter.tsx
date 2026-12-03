import type {ReactElement, ReactNode} from "react";
import React from "react";
import Link from "../components/base/Link";
import StrapiMarkdown from "./StrapiMarkdown";
import icons from "../icons"
import {useSiteFooter} from "@/contexts/site-footer-context"
import {isAllowedLinkUrl} from "@/src/utils/site-footer-links"
import type {
    SiteFooterBlock,
    SiteFooterContent,
    SiteFooterSection,
} from "@/types/site-footer"

function BrandedFooter(): ReactElement<"footer"> {
    const LOGO = "/images/ask-izzy-logo-single-line-yellow.svg";
    const siteFooter = useSiteFooter()

    return (
        <footer
            className="branding-footer-container"
            aria-label="Page footer"
        >
            {renderMainLinks(siteFooter)}
            <div className="other-content">
                <div className="about">
                    <img
                        src={LOGO}
                        className="other-content-icon"
                        aria-hidden={true}
                    />
                    <p>
                        Ask Izzy is powered by{" "}
                        <Link to="https://www.infoxchange.org/au">
                            Infoxchange
                        </Link>, a not-for-profit social enterprise that
                        has been delivering technology for social justice
                        for over 30 years.
                    </p>
                </div>
                <div
                    role="contentinfo"
                    aria-label="Acknowledgements"
                    className="acknowledgements"
                >
                    <icons.AboriginalFlag
                        className="other-content-icon"
                    />
                    <icons.TorresStraitIslandersFlag
                        className="other-content-icon"
                    />
                    <p>
                        Infoxchange acknowledges the traditional custodians
                        of the land and pays respect to Elders both
                        past and present.
                    </p>
                </div>
                <div className="other-acknowledgements">
                Ask Izzy is owned and operated by Infoxchange.
                © {new Date().getFullYear()} Infoxchange
                </div>
            </div>

        </footer>
    )
}

// The .main-links part of the footer is managed in the CMS.
// See docs/site-footer.md § "Footer content"
function renderMainLinks(siteFooter: SiteFooterContent): ReactNode {
    if (!siteFooter?.length) {
        return null
    }
    return (
        <div
            className="main-links"
            aria-label="Helpful information"
        >
            {siteFooter.map(renderBlock)}
        </div>
    )
}

function renderBlock(block: SiteFooterBlock, index: number): ReactNode {
    switch (block.__typename) {
    case "ComponentSiteFooterSiteFooterSection":
        return renderSection(block, index)
    case "ComponentSiteFooterSiteFooterUnstructuredContent":
        if (!block.UnstructuredContent?.trim()) {
            return null
        }
        return (
            <div
                key={`unstructured-${block.id}`}
                className="footer-unstructured-content"
            >
                <StrapiMarkdown>{block.UnstructuredContent}</StrapiMarkdown>
            </div>
        )
    default:
        // Block types added to the CMS that this version of the site doesn't
        // know how to show yet.
        return null
    }
}

function renderSection(section: SiteFooterSection, index: number): ReactNode {
    const headingId = `footer-section-${index}`
    const items = section.Contents.filter(item =>
        item.Type === "Link" && isAllowedLinkUrl(item.Link?.URL)
    )
    if (!items.length) {
        return null
    }

    return (
        <div
            key={`section-${section.id}`}
            role="region"
            aria-labelledby={headingId}
            className="footer-section"
        >
            <h1 id={headingId}>{section.SectionTitle}</h1>
            <ul>
                {items.map(({id, Link: link}) => (
                    // Keyed by id: Link keeps its URL in state, so an index
                    // key could keep an old URL after a footer edit.
                    <li key={id}>
                        <Link to={link.URL}>
                            {link.DisplayedText || link.URL}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default BrandedFooter
