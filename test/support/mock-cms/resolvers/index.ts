import GraphQLJSON from "graphql-type-json";

import pages from "./pages"
import alerts from "./alerts"
import callouts from "./callouts"
import siteFooter from "./site-footer"

type Query = {
    alerts: typeof alerts,
    pages: typeof pages,
    callouts: typeof callouts,
    siteFooter: typeof siteFooter,
}

export default {
    Query: (): Query => ({
        alerts,
        pages,
        callouts,
        siteFooter,
    }),
    DateTime: (): Date => new Date(),
    JSON: (
        parent: any,
        args: any,
        context: any,
        info: any
    ): any => {
        return GraphQLJSON.serialize(parent[info.fieldName])
    },
}
