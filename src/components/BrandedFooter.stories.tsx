import type {ReactNode} from "react";
import React from "react";

import BrandedFooter from "./BrandedFooter";
import {SiteFooterProvider} from "@/contexts/site-footer-context";
import {siteFooterContent} from "../../test/support/mock-cms/resolvers/site-footer"

export default {
    title: "App Components/BrandedFooter",
    component: BrandedFooter,
};

const Template = (args: any): ReactNode => {
    (Template.args as any);
    return (
        <SiteFooterProvider siteFooter={args.siteFooter}>
            <BrandedFooter />
        </SiteFooterProvider>
    )
};

export const Basic: typeof Template = Template.bind({});
Basic.args = {
    siteFooter: siteFooterContent,
};

export const WithoutCMSContent: typeof Template = Template.bind({});
WithoutCMSContent.args = {
    siteFooter: null,
};
