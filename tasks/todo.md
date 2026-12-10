# Task Breakdown & Checklist

## Step 1: Write `tasks/plan.md` and `tasks/todo.md`

- [x] Document locked-in architecture decisions, risks, and incremental task breakdown in `tasks/plan.md` and `tasks/todo.md`.

## Task 1 (Increment 1): Install `zod`, `@tanstack/react-query`, and Configure Vitest

**Description:** Install runtime validation/query packages and configure Vitest for Next.js 16 with TypeScript path alias resolution.
**Acceptance criteria:**

- [x] `zod` and `@tanstack/react-query` added to `dependencies`
- [x] `vitest`, `@vitejs/plugin-react`, `jsdom`, `vite-tsconfig-paths`, `@testing-library/react`, and `@testing-library/dom` added to `devDependencies`
- [x] `vitest.config.mts` configured and `"test"` / `"test:run"` scripts added to `package.json`
      **Verification:**
- [x] `npx tsc --noEmit` (noted pre-existing `TS5097` in `src/app/layout.tsx` line 1)
- [x] `pnpm lint` (0 errors)
      **Dependencies:** None
      **Files likely touched:** `package.json`, `pnpm-lock.yaml`, `vitest.config.mts`
      **Estimated scope:** Small (3 files)

## Task 2 (Increment 2): Add Domain Types & `plainText` Utilities + Tests

**Description:** Define strict domain interfaces matching `vantmag-react` conventions (`Author`, `Tag`, `MediaData`, `Article`, `ArticleSummary`, `PostsPage`, `HomeData`, `NotFoundError`) and add `plainText` / `plainTextFallback` utilities with unit tests.
**Acceptance criteria:**

- [ ] Domain types exported from `src/lib/types.ts` without breaking existing imports prior to Increment 6
- [ ] `plainText` and `plainTextFallback` exported from `src/lib/utils.ts`; `formatDate` and `pubDateLink` accept `Date | string`
- [ ] `src/lib/utils.test.ts` covers `plainTextFallback`, `plainText`, `formatDate`, and `pubDateLink`
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
      **Dependencies:** Task 1
      **Files likely touched:** `src/lib/types.ts`, `src/lib/utils.ts`, `src/lib/utils.test.ts`
      **Estimated scope:** Medium (3 files)

## Task 3 (Increment 3): Core WP Zod Schemas + `retrieveArticleFromSlug` & `retrieveMediaFromID` + Tests

**Description:** Create `src/lib/fetchers.ts` with Zod v4 schemas for standard WordPress `/wp/v2/posts` and `/wp/v2/media/:id` endpoints, domain mappers, `retrieveArticleFromSlug`, and `retrieveMediaFromID`, with dedicated unit test suites.
**Acceptance criteria:**

- [ ] `retrieveArticleFromSlug` validates slug, queries `/wp/v2/posts`, validates response with Zod, throws `NotFoundError` on `[]`, and maps to `Article`
- [ ] `retrieveMediaFromID` validates `id > 0`, queries `/wp/v2/media/${id}`, validates response with Zod, and returns `MediaData`
- [ ] Dedicated `describe` blocks in `src/lib/fetchers.test.ts` pass for both fetchers
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
      **Dependencies:** Task 2
      **Files likely touched:** `src/lib/fetchers.ts`, `src/lib/fetchers.test.ts`
      **Estimated scope:** Small (2 files)

## Task 4 (Increment 4): Add `retrieveRelatedArticles` & `retrieveOtherStaffArticles` + Tests

**Description:** Implement the related-articles and other-staffs fetchers in `src/lib/fetchers.ts` with corresponding unit test suites in `src/lib/fetchers.test.ts`.
**Acceptance criteria:**

- [ ] `retrieveRelatedArticles` validates `article.id > 0` and `count > 0`, filters category against `sectionInfo`, excludes `article.id`, and parses via Zod
- [ ] `retrieveOtherStaffArticles` validates `article.id > 0` and `count > 0`, sets `categories_exclude` and `exclude`, and parses via Zod
- [ ] Dedicated `describe` blocks in `src/lib/fetchers.test.ts` pass for both fetchers
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
      **Dependencies:** Task 3
      **Files likely touched:** `src/lib/fetchers.ts`, `src/lib/fetchers.test.ts`
      **Estimated scope:** Small (2 files)

## Task 5 (Increment 5): Set Up TanStack Query Provider & Query Options

**Description:** Configure SSR-safe `getQueryClient()`, typed `queryOptions` factories, and `<QueryProvider>` wrapping `{children}` in `src/app/layout.tsx`.
**Acceptance criteria:**

- [ ] `src/lib/query-client.ts` exports `getQueryClient` and `articleQueryOptions`, `mediaQueryOptions`, `relatedArticlesQueryOptions`, `otherStaffArticlesQueryOptions`
- [ ] `src/components/query-provider.tsx` (`"use client"`) wraps `{children}` in `src/app/layout.tsx`
      **Verification:**
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
- [ ] `pnpm build`
      **Dependencies:** Task 4
      **Files likely touched:** `src/lib/query-client.ts`, `src/components/query-provider.tsx`, `src/app/layout.tsx`
      **Estimated scope:** Medium (3 files)

## Task 6 (Increment 6): Complete Article Page Vertical Slice

**Description:** Migrate `bylinesToP`, `ArticleCard`, `OtherArticleSection`, and `ArticlePage` to use `Author[]`, `featured_media` + `mediaQueryOptions`, SSR `queryClient.fetchQuery` + `HydrationBoundary`, `NotFoundError` -> `notFound()`, and client `useQuery`.
**Acceptance criteria:**

- [ ] `bylinesToP` accepts `Author[]` (with unit tests in `src/lib/utils.test.ts`)
- [ ] `ArticleCard` resolves `featured_media` via `useQuery(mediaQueryOptions(article.featured_media))` with fallback image when `featured_media === 0` or unavailable
- [ ] `OtherArticleSection` uses `useQuery` with `relatedArticlesQueryOptions` / `otherStaffArticlesQueryOptions`
- [ ] `ArticlePage` uses `queryClient.fetchQuery`, calls `notFound()` on `NotFoundError`, preserves canonical `year`/`month` `redirect()`, renders media + caption, and wraps client sections in `<HydrationBoundary>`
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
- [ ] `pnpm build`
      **Dependencies:** Task 5
      **Files likely touched:** `src/lib/utils.ts`, `src/lib/utils.test.ts`, `src/components/article-card.tsx`, `src/components/article/other-article-section.tsx`, `src/app/[year]/[month]/[slug]/page.tsx`
      **Estimated scope:** Medium (5 files)

## Task 7 (Increment 7): Remove `swr` and Legacy `WPResponse` Helpers

**Description:** Uninstall `swr` and remove now-unused `WPResponse`, `JSONFetcher`, and `WPResponseToArticle` in a dedicated rollback-friendly commit.
**Acceptance criteria:**

- [ ] `swr` removed from `package.json`
- [ ] `WPResponse`, `JSONFetcher`, and `WPResponseToArticle` removed with zero remaining references
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
- [ ] `pnpm build`
      **Dependencies:** Task 6
      **Files likely touched:** `package.json`, `pnpm-lock.yaml`, `src/lib/types.ts`, `src/lib/utils.ts`
      **Estimated scope:** Small (4 files)

## Checkpoint 1: After Tasks 1–7 (Vertical Slice Complete)

- [ ] All unit tests pass (`pnpm test:run`)
- [ ] Production build succeeds (`pnpm build`)
- [ ] Zero `swr` or raw unvalidated `fetch` calls remain in `src/`

## Task 8 (Increment 8): Port `retrieveCategoryPosts` & `retrieveHomeData` + Tests

**Description:** Port `retrieveCategoryPosts` (0-indexed `pageOffset` -> `page=${pageOffset + 1}`) and `retrieveHomeData` with dedicated unit test suites.
**Acceptance criteria:**

- [ ] `retrieveCategoryPosts` validates `categoryId` against `sectionInfo`, `pageOffset >= 0`, `pageSize > 0`, sends `page=${pageOffset + 1}`, and computes `hasMore: pageOffset < totalPages - 1`
- [ ] `retrieveHomeData` fetches latest 7 posts and returns `{ hero, latest }`
- [ ] Dedicated `describe` blocks in `src/lib/fetchers.test.ts` pass for both fetchers
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
      **Dependencies:** Task 7
      **Files likely touched:** `src/lib/fetchers.ts`, `src/lib/fetchers.test.ts`
      **Estimated scope:** Small (2 files)

## Task 9 (Increment 9): Port `retrieveAuthorFromSlug` & `retrieveArticlesFromAuthor` + Tests

**Description:** Port PublishPress author fetchers (`retrieveAuthorFromSlug` and `retrieveArticlesFromAuthor`) with dedicated unit test suites.
**Acceptance criteria:**

- [ ] `retrieveAuthorFromSlug` validates slug, queries `/wp/v2/ppma_author`, throws `NotFoundError` on `[]`, and returns `Author`
- [ ] `retrieveArticlesFromAuthor` validates `authorId > 0`, `pageOffset >= 0`, `pageSize > 0`, sends `page=${pageOffset + 1}`, and computes `hasMore: pageOffset < totalPages - 1`
- [ ] Dedicated `describe` blocks in `src/lib/fetchers.test.ts` pass for both fetchers
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
      **Dependencies:** Task 8
      **Files likely touched:** `src/lib/fetchers.ts`, `src/lib/fetchers.test.ts`
      **Estimated scope:** Small (2 files)

## Task 10 (Increment 10): Port `retrieveArticlesFromSearch` & `retrieveTagsFromSearch` + Tests

**Description:** Port search and tag fetchers (`retrieveArticlesFromSearch` and `retrieveTagsFromSearch`) with dedicated unit test suites.
**Acceptance criteria:**

- [ ] `retrieveArticlesFromSearch` validates `pageOffset >= 0` and `pageSize > 0`, sends `search`, `orderby=relevance`, `page=${pageOffset + 1}`, and computes `hasMore: pageOffset < totalPages - 1`
- [ ] `retrieveTagsFromSearch` queries `/wp/v2/tags` with `search`, `hide_empty=true`, `per_page=10`, `_fields=id,name,slug`
- [ ] Dedicated `describe` blocks in `src/lib/fetchers.test.ts` pass for both fetchers
      **Verification:**
- [ ] `pnpm test:run`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm lint`
      **Dependencies:** Task 9
      **Files likely touched:** `src/lib/fetchers.ts`, `src/lib/fetchers.test.ts`
      **Estimated scope:** Small (2 files)

## Checkpoint 2: Final Verification & Definition of Done Gate

- [ ] All 10 fetchers have dedicated passing unit test suites (`pnpm test:run`)
- [ ] Type checking passes (`npx tsc --noEmit`)
- [ ] Linting passes (`pnpm lint`)
- [ ] Production build succeeds (`pnpm build`)
- [ ] Working tree is clean (`git status`)
