import type {
    ReactNode,
} from "react";
import React from "react"
import { withRouter } from "next/router"
import type { NextRouter } from "next/router"

import DebugPersonalisation from "@/src/components/DebugPersonalisation";
import ResultsList from "@/src/components/ResultsList";
import LoadingResultsHeader from
    "@/src/components/ResultsListPage/LoadingResultsHeader";
import AlertBannerList from "@/src/components/AlertBannerList";
import icons from "@/src/icons";
import NotFoundStaticPage from "@/components/pages/NotFoundStaticPage"
import FlatButton from "@/src/components/FlatButton";
import SuggestionBox from "@/components/SuggestionBox";
import QuestionStepper from "@/src/components/QuestionStepper";
import { stateFromLocation } from "@/src/utils";
import ScrollToTop from "@/src/components/ResultsListPage/ScrollToTop";
import Storage from "@/src/storage";
import Controls from "@/src/components/ResultsListPage/Controls";
import OtherServicesPanel from "@/src/components/OtherServicesPanel";
import DebugOtherServicesPanelPosition from
    "@/src/components/debug/DebugOtherServicesPanelPosition";

import useServiceResults from "@/hooks/useServiceResults"
import useOtherServicesSuggestions from "@/hooks/useOtherServicesSuggestions"
import useOtherServicesPanelPosition from "@/hooks/useOtherServicesPanelPosition"

type Props = {
    router: NextRouter
}

function ResultsListPage({router}: Props): ReactNode {
    const {
        searchResults,
        searchPageBoundaries,
        izzyQuery,
        pageTitle,
        category,
        searchIsLoading,
        searchError,
        travelTimesStatus,
        sortBy,
        searchType,
        setSortBy,
        setTravelTimesStatus,
        getIssSearchQuery,
        searchHasNextPage,
        loadNextSearchPage,
    } = useServiceResults(router)
    const {
        suggestions: otherServicesSuggestions,
        isLoading: otherServicesSuggestionsLoading,
    } = useOtherServicesSuggestions(izzyQuery, category.key)
    const [otherServicesPanelPosition, setOtherServicesPanelPosition] =
        useOtherServicesPanelPosition()

    function hasSearchResults(): boolean {
        return Boolean(
            searchResults &&
                searchResults.length > 0
        )
    }

    const renderPage = (): ReactNode => (
        <div className="ResultsListPage">
            <div>
                <DebugPersonalisation
                    issQuery={getIssSearchQuery() || {}}
                    setIssParamsOverride={setIssParamsOverride}
                />
                <DebugOtherServicesPanelPosition
                    position={otherServicesPanelPosition}
                    setPosition={setOtherServicesPanelPosition}
                />
                <LoadingResultsHeader
                    title={pageTitle}
                    category={category}
                    services={searchResults || []}
                    loading={searchIsLoading()}
                    error={searchError ?
                        "An error occurred. Please try again."
                        : ""
                    }
                    statusCode={searchError?.status || 200}
                />
                {hasSearchResults() &&
                <AlertBannerList
                    state={stateFromLocation()}
                    screenLocation="resultsPage"
                    format="inline"
                />
                }
                <QuestionStepper
                    showEditAnswers={true}
                    hideStepInfo={true}
                />
            </div>
            <main aria-label="Search results">
                {renderResults()}
            </main>
        </div>
    )

    function renderResults(): ReactNode {
        return (
            <div className="List results">
                <ResultsList
                    results={searchResults || []}
                    resultsLoading={searchIsLoading()}
                    crisisResults={true}
                    travelTimesStatus={travelTimesStatus}
                    sortBy={undefined}
                />
                {hasSearchResults() &&
                    <Controls
                        onSortByChange={
                            sortBy => setSortBy(sortBy)
                        }
                        onTravelTimesStatusChange={
                            travelTimesStatus => setTravelTimesStatus(travelTimesStatus)
                        }
                        servicesToUpdateTravelTimes={
                            searchResults || []
                        }
                    />
                }
                <ResultsList
                    results={searchResults || []}
                    resultsLoading={searchIsLoading()}
                    crisisResults={false}
                    travelTimesStatus={travelTimesStatus}
                    sortBy={sortBy}
                    pageBoundaries={searchPageBoundaries}
                    renderAfterPage={renderOtherServicesPanel}
                    firstPagePanelPosition={otherServicesPanelPosition}
                />
                {renderLoadMore()}
                {renderSuggestionBox()}
                <ScrollToTop label="To top"/>
            </div>
        )
    }

    function renderOtherServicesPanel(): ReactNode {
        return (
            <OtherServicesPanel
                suggestions={otherServicesSuggestions}
                isLoading={otherServicesSuggestionsLoading}
            />
        )
    }

    function renderSuggestionBox(): ReactNode {
        if (
            !searchHasNextPage() &&
            !searchIsLoading()
        ) {
            return (
                <SuggestionBox
                    category={category}
                    searchTerm={pageTitle
                        .replace("“", "")
                        .replace("”", "")
                    }
                    pathname={router.asPath}
                    results={searchResults || []}
                />
            )
        }
    }

    function renderLoadMore(): ReactNode {
        if (searchHasNextPage() && !searchError) {
            return (
                <div className="moreResultsContainer">
                    <FlatButton
                        className="MoreResultsButton"
                        label="See more results"
                        onClick={loadNextSearchPage}
                        analyticsEvent={{
                            event: "Action Triggered - Load More Results",
                            eventAction: "Load more results",
                            eventLabel: null,
                        }}
                    />
                </div>
            );
        }

        if (searchIsLoading()) {
            return (
                <div className="progress">
                    <icons.Loading className="big" />
                </div>
            );
        }
    }

    function setIssParamsOverride(
        issParamsOverride?: { [key: string]: any },
        triggerNewSearch: boolean = true
    ): void {
        if (issParamsOverride) {
            Storage.setJSON("issParamsOverride", issParamsOverride)
        } else {
            Storage.removeItem("issParamsOverride")
        }
        if (triggerNewSearch) {
            location.reload();
        }
    }

    if (searchType) {
        return renderPage()
    }

    return <NotFoundStaticPage/>
}

export default withRouter(ResultsListPage)
