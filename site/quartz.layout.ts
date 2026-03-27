import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [
    Component.ChatWidget({
      wiki: "moneywise",
      apiUrl: "https://api-production-4224.up.railway.app",
    }),
  ],
  footer: Component.Footer({
    links: {
      "About MoneyWise": "/about",
      "Hampton": "https://www.joinhampton.com",
      "Creative Intelligence Agency": "https://creativeintel.agency",
      "Skill Stack": "https://skillstack.md",
      "GitHub": "https://github.com/cdeistopened",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ChatBanner({ label: "Ask the Archive", description: "Chat with an AI that's studied every MoneyWise episode" }),
    Component.ConditionalRender({
      component: Component.Breadcrumbs(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.TagList(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
        { Component: Component.ReaderMode() },
      ],
    }),
    Component.Explorer({
      folderDefaultState: "open",
      filterFn: (node) => {
        // Hide tags folder
        return node.slugSegment !== "tags"
      },
      sortFn: (a, b) => {
        // Feature core concepts first, then exits, investment, spending, people
        const order = ["core-concepts", "exits-liquidity", "investment-strategies", "spending-lifestyle", "key-people"]
        const aIdx = order.indexOf(a.slugSegment ?? "")
        const bIdx = order.indexOf(b.slugSegment ?? "")
        if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx
        if (aIdx !== -1) return -1
        if (bIdx !== -1) return 1
        return a.displayName.localeCompare(b.displayName)
      },
    }),
  ],
  right: [
    Component.Graph(),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.Backlinks(),
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.Breadcrumbs(), Component.ArticleTitle(), Component.ContentMeta()],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
      ],
    }),
    Component.Explorer({
      folderDefaultState: "open",
      filterFn: (node) => {
        return node.slugSegment !== "tags"
      },
      sortFn: (a, b) => {
        const order = ["core-concepts", "exits-liquidity", "investment-strategies", "spending-lifestyle", "key-people"]
        const aIdx = order.indexOf(a.slugSegment ?? "")
        const bIdx = order.indexOf(b.slugSegment ?? "")
        if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx
        if (aIdx !== -1) return -1
        if (bIdx !== -1) return 1
        return a.displayName.localeCompare(b.displayName)
      },
    }),
  ],
  right: [],
}
