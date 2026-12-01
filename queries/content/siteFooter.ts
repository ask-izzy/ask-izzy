import gql from "graphql-tag";

export default gql`
query SiteFooter {
  siteFooter {
    Content {
      __typename
      ... on ComponentSiteFooterSiteFooterSection {
        id
        SectionTitle
        Contents {
          id
          Type
          Link {
            URL
            DisplayedText
          }
        }
      }
      ... on ComponentSiteFooterSiteFooterUnstructuredContent {
        id
        UnstructuredContent
      }
    }
  }
}
`
