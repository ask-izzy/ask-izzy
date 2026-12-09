Feature: Redirects managed in the CMS

    # Paths that aren't a page on the site can be redirected from the CMS.
    # @see docs/cms-redirects.md § "Which paths are checked"

    Scenario: Redirect a single segment path
        Given a fresh session
        When I visit /old-shelters
        Then I should be at /homeless-shelters
        And I should see "Shelter Services"

    Scenario: Redirect a path with several segments
        Given a fresh session
        When I visit /old/nested/shelters
        Then I should be at /homeless-shelters

    # @see docs/cms-redirects.md § "Matching" - leading and trailing slashes
    # in the CMS don't matter
    Scenario: Redirect a path saved in the CMS with different slashes
        Given a fresh session
        When I visit /old/trailing-slash
        Then I should be at /terms

    # @see docs/cms-redirects.md § "Redirect responses"
    Scenario: Redirect temporarily, including to other sites
        Then requesting /old/external should temporarily redirect to https://www.example.com/somewhere
        And requesting /old-shelters should temporarily redirect to /homeless-shelters

    # @see docs/cms-redirects.md § "Matching" - existing pages win
    Scenario: Don't redirect paths that are a content page or category
        Then requesting /terms should not redirect
        And requesting /food should not redirect

    # @see docs/cms-redirects.md § "Matching" - unusable redirects are ignored
    Scenario: Show not found for unknown paths and unusable redirects
        Given a fresh session
        When I visit /no/such/page
        Then I should see "Page not found"
        When I visit /old/invalid-destination
        Then I should see "Page not found"
        When I visit /old/loop
        Then I should see "Page not found"
        When I visit /old/other-site-path
        Then I should see "Page not found"

    # @see docs/cms-redirects.md § "Redirect responses" - on a CMS error the
    # path gets a 404
    Scenario: Show not found when the redirect lookup fails
        Given a fresh session
        When I visit /redirect-lookup-fails
        Then I should see "Page not found"
