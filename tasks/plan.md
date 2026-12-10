# Implementation Plan: Zod-Validated WordPress Fetchers & TanStack Query Integration

## Overview

Replace unvalidated WordPress REST API `fetch` and `swr` usage with Zod-validated fetchers, comprehensive Vitest unit tests for every fetcher, and Next.js 16 App Router SSR + client TanStack Query integration, following the conventions established in `../vantmag-react/app/fetchers.ts` and `../vantmag-react/app/fetchers.test.ts`.

## Architecture Decisions

- **Domain Model (`vantmag-react` conventions):**
  - Strict TypeScript interfaces on `Article` and `ArticleSummary` (no `[key: string]: unknown` open index signature).
  - `Author = { id: number; slug: string; display_name: string }` used across `Article.authors`, `ArticleSummary.authors`, `bylinesToP`, `ArticleCard`, and `ArticlePage`.
  - `featured_media: number` stored on `Article` / `ArticleSummary` and resolved via `retrieveMediaFromID(id)` into `MediaData = { source_url: string; alt_text: string; caption: string }`.
- **Standard WordPress REST API Schemas (`https://theguidon.com/wp-json/wp/v2`):**
  - No custom backend endpoints exist on `theguidon.com`; `retrieveFeaturedPosts` (`/custom/v1/random-articles`) is intentionally omitted.
  - Validate standard WP `{ rendered: string }` fields for `title`, `excerpt`, and `content` on `/wp/v2/posts` (cleaning `title` and `excerpt` via `plainText`), and `{ source_url, alt_text, caption: { rendered } }` on `/wp/v2/media/:id`.
  - Implement all 10 `/wp/v2/*` fetchers (`retrieveArticleFromSlug`, `retrieveMediaFromID`, `retrieveRelatedArticles`, `retrieveOtherStaffArticles`, `retrieveCategoryPosts`, `retrieveHomeData`, `retrieveAuthorFromSlug`, `retrieveArticlesFromAuthor`, `retrieveArticlesFromSearch`, `retrieveTagsFromSearch`) with a dedicated `describe(...)` unit test suite for each in `src/lib/fetchers.test.ts`.
- **Page-Offset Pagination:**
  - `retrieveCategoryPosts`, `retrieveArticlesFromAuthor`, and `retrieveArticlesFromSearch` take a 0-indexed `pageOffset: number` (`>= 0`) and `pageSize: number` (`> 0`), request `page=${pageOffset + 1}&per_page=${pageSize}`, and compute `hasMore: pageOffset < totalPages - 1` from `X-WP-TotalPages`.
- **Next.js 16 App Router SSR + Client TanStack Query & 404s:**
  - `getQueryClient()` creates a request-scoped `QueryClient` on the server and reuses a singleton `QueryClient` in the browser (`staleTime: 60_000`).
  - `<QueryProvider>` wraps `{children}` inside `src/app/layout.tsx` so header and footer remain Server Components.
  - `retrieveArticleFromSlug` and `retrieveAuthorFromSlug` throw `NotFoundError` when WordPress returns `[]`. `ArticlePage` catches `NotFoundError` and calls Next.js `notFound()` (HTTP 404), letting 5xx/network/Zod errors bubble to Next.js error boundaries, preserves canonical `/${year}/${month}/${slug}` redirects, and wraps client sections in `<HydrationBoundary state={dehydrate(queryClient)}>`.
- **Rollback-Friendly Incremental Execution:**
  - Deliver the complete vertical slice for `ArticlePage` + `OtherArticleSection` + `ArticleCard` before deleting `swr` and legacy `WPResponse` helpers in a dedicated cleanup commit, then port the remaining `/wp/v2/*` fetchers in small tested batches.

## Task List

### Phase 1: Foundation & Vertical Slice

- [x] Step 1: Write `tasks/plan.md` and `tasks/todo.md`
- [x] Increment 1: Install `zod`, `@tanstack/react-query`, and configure Vitest
- [x] Increment 2: Add domain types (`Author`, `MediaData`, `NotFoundError`, `PostsPage`, `HomeData`) & `plainText` utilities + tests
- [x] Increment 3: Core WP Zod schemas + `retrieveArticleFromSlug` & `retrieveMediaFromID` fetchers + tests
- [x] Increment 4: Add `retrieveRelatedArticles` & `retrieveOtherStaffArticles` fetchers + tests
- [x] Increment 5: Set up TanStack Query provider & query options
- [x] Increment 6: Complete Article Page vertical slice (`ArticlePage`, `OtherArticleSection`, `ArticleCard`, `bylinesToP`)
- [x] Increment 7: Remove `swr` and legacy unvalidated `WPResponse` helpers

### Checkpoint: Vertical Slice Complete

- [x] `ArticlePage`, `OtherArticleSection`, and `ArticleCard` run end-to-end on Zod + TanStack Query, `swr` is removed, and tests/lint/build pass

### Phase 2: Remaining WordPress REST Fetchers

- [x] Increment 8: Port `retrieveCategoryPosts` & `retrieveHomeData` + unit tests
- [x] Increment 9: Port `retrieveAuthorFromSlug` & `retrieveArticlesFromAuthor` + unit tests
- [x] Increment 10: Port `retrieveArticlesFromSearch` & `retrieveTagsFromSearch` + unit tests

### Checkpoint: Complete

- [x] All 10 fetchers and unit test suites pass (`pnpm test:run`)
- [x] Typecheck (`npx tsc --noEmit`), lint (`pnpm lint`), and production build (`pnpm build`) succeed cleanly

## Risks and Mitigations

| Risk                                                                           | Impact | Mitigation                                                                                                                        |
| ------------------------------------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Missing or deleted featured media attachment in WP returns 404 on `/media/:id` | Med    | Handle `featured_media <= 0` without fetching and gracefully fall back when media fetch fails so article rendering is not blocked |
| `Date` serialization across RSC / dehydrated TanStack Query cache              | Med    | Support `Date \| string` in `formatDate` and `pubDateLink` via `dayjs`                                                            |
| WordPress returns HTTP 400 when `page` exceeds `X-WP-TotalPages`               | Low    | `!response.ok` throws descriptive error, and `hasMore: pageOffset < totalPages - 1` stops pagination at the final page            |
