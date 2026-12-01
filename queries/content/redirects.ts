import gql from "graphql-tag";

export default gql`
query Redirects($paths: [String]!) {
  redirects(
    filters: { RedirectedPath: { in: $paths } },
    sort: "updatedAt:desc",
    pagination: { limit: 1 },
  ) {
    RedirectedPath
    DestinationURL
  }
}
`
