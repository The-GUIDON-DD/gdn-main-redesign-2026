"use client";

import { FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { SearchIcon } from "lucide-react";

import ArticleCard from "@/components/article-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { retrieveArticlesFromSearch } from "@/lib/fetchers";

const INITIAL_PAGE_SIZE = 6;
const LOAD_MORE_PAGE_SIZE = 4;

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const term = searchParams.get("s")?.trim() ?? "";
  const hasQuery = term.length > 0;

  const {
    data,
    error,
    isPending,
    isError,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["search-articles", term],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      retrieveArticlesFromSearch(
        term,
        pageParam,
        pageParam === 0 ? INITIAL_PAGE_SIZE : LOAD_MORE_PAGE_SIZE,
      ),
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore
        ? pages.reduce((count, page) => count + (page?.posts?.length ?? 0), 0)
        : undefined,
    enabled: hasQuery,
  });

  const posts = data?.pages.flatMap((page) => page.posts) ?? [];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = formData.get("s")?.toString().trim() ?? "";
    if (query) {
      router.push(`/search?s=${encodeURIComponent(query)}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <main>
      <div className="w-full" id="SearchBar">
        <div className="flex w-full items-center justify-center bg-[#1c4880] px-6 py-10">
          <form
            onSubmit={handleSubmit}
            role="search"
            className="flex w-full max-w-xl items-center justify-center gap-2 rounded-xs border-0 bg-white p-3"
          >
            <SearchIcon className="font-black text-[#1c4480]" />
            <Input
              key={term}
              name="s"
              id="search"
              type="search"
              defaultValue={term}
              placeholder="Search"
              aria-label="Search"
              className="text-base text-[#101212] border-0 placeholder:text-[#7b7f86] focus-visible:ring-0"
            />
          </form>
        </div>
      </div>

      <div
        className="px-4 md:px-10 lg:px-20 pb-6 flex flex-col items-center"
        id="Content"
      >
        <div
          className="w-full flex flex-col items-center py-6 gap-y-4 border-b border-[#101212] font-tiempos-headline"
          id="SearchResult"
        >
          <h3 className="text-base">Showing Search Results for:</h3>
          <h1 className="text-4xl font-bold text-[#1c4480] break-words text-center">
            {hasQuery ? '"' + term + '"' : "All"}
          </h1>
        </div>

        {!hasQuery && (
          <p className="py-12 text-center text-lg text-[#7b7f86]">
            Search for an article, author, or category.
          </p>
        )}

        {hasQuery && isPending && (
          <p className="py-12 text-center text-lg text-[#7b7f86]">Searching…</p>
        )}

        {hasQuery && isError && (
          <p role="alert" className="py-12 text-center text-lg text-red-700">
            {error instanceof Error
              ? error.message
              : "Something went wrong while searching. Please try again."}
          </p>
        )}

        {hasQuery && !isPending && !isError && posts.length === 0 && (
          <p className="py-12 text-center text-lg text-[#7b7f86]">
            No results found for &ldquo;{term}&rdquo;. Check the spelling or
            try different keywords.
          </p>
        )}

        {posts.length > 0 && (
          <>
            <div
              className="grid w-full grid-cols-1 md:grid-cols-2 gap-6 py-6"
              id="ArticleGrid"
            >
              {posts.map((articlePost) => (
                <ArticleCard
                  key={articlePost.id}
                  article={articlePost}
                  variant="horizontal"
                />
              ))}
            </div>

            {hasNextPage && (
              <div className="mt-4 flex flex-col items-center">
                <Button
                  type="button"
                  onClick={() => void fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="bg-[#6A91CD] rounded-xs text-white px-4 py-2 font-chivo font-bold text-sm hover:bg-[#587eb7] disabled:opacity-60 cursor-pointer"
                >
                  {isFetchingNextPage
                    ? "Loading More…"
                    : "Load More Results"}
                </Button>
                {isFetchNextPageError && (
                  <p role="alert" className="mt-3 text-center text-sm text-red-700">
                    Could not load more articles. Please try again.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="w-full">
          <div className="flex w-full items-center justify-center bg-[#1c4880] px-6 py-10" />
        </main>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

