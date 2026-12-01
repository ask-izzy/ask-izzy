Feature: Site footer

    # The main links in the footer are managed in the CMS.
    # @see docs/site-footer.md § "Footer content"

    # As a user
    # When I scroll to the bottom of a page
    # I want to see the helpful links the Ask Izzy team have set up in the CMS
    Scenario: Show the footer sections and links from the CMS
        Given a fresh session
        When I visit /
        Then I should see the footer sections
        ----------------------
        Additional information
        Homelessness services
        Ask Izzy
        For service providers
        Founding partners
        ----------------------
        And the footer should have a "Shelters" link to "/homeless-shelters"
        And the footer should have a "Google" link to "https://www.google.org"

    # Unstructured content blocks are markdown, eg the social media icons
    Scenario: Show the footer's unstructured content from the CMS
        Given a fresh session
        When I visit /
        Then the footer should have a "Ask Izzy on Facebook" link to "https://www.facebook.com/askizzyau"
        And the footer should have a "Ask Izzy on Instagram" link to "https://www.instagram.com/askizzyau/"

    # @see docs/site-footer.md § "Fetching the footer" - every page that renders
    # the footer fetches it, including CMS content pages and the 404 page
    Scenario: Show the CMS footer on a content page
        Given a fresh session
        When I visit /homeless-shelters
        Then the footer should have a "Shelters" link to "/homeless-shelters"

    Scenario: Show the CMS footer on the not found page
        Given a fresh session
        When I visit /online-safety
        Then I should see "Page not found"
        And the footer should have a "Shelters" link to "/homeless-shelters"
