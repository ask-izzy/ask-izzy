/* eslint-disable prefer-arrow-callback */

import { test } from "@playwright/test";
import assert from "assert";
import { isAllowedLinkUrl } from "../../src/utils/site-footer-links";

/** @see docs/site-footer.md § "Footer content" - links are only shown for allowed kinds of URL */
test.describe("footer section links", function() {
    for (const url of [
        "/terms",
        "#top",
        "https://www.infoxchange.org/au",
        "http://example.com",
        "mailto:support@askizzy.org.au?subject=Feedback",
        "tel:1800000000",
        "  /padded  ",
    ]) {
        test(`shows ${JSON.stringify(url)}`, function() {
            assert.equal(isAllowedLinkUrl(url), true)
        })
    }

    for (const url of [
        "javascript:alert(1)",
        " JavaScript:alert(1)",
        "data:text/html,hi",
        "terms",
        "",
        "   ",
        null,
        undefined,
    ]) {
        test(`skips ${JSON.stringify(url)}`, function() {
            assert.equal(isAllowedLinkUrl(url), false)
        })
    }
})
