import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ImgHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ArticleCard from "@/components/article-card";
import * as fetchers from "@/lib/fetchers";
import type { ArticleCardData } from "@/lib/types";

vi.mock("next/image", () => ({
  default: (props: ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ""} />
  ),
}));

const baseArticle: ArticleCardData = {
  id: 1,
  title: "Test Article",
  slug: "test-article",
  authors: [{ id: 1, slug: "jane-doe", display_name: "Jane Doe" }],
  featured_media: 0,
  category: 3,
  categories: [3],
  pubDate: "2026-04-01T10:00:00",
  excerpt: "Test excerpt",
};

function renderWithClient(
  article: ArticleCardData,
  props?: Partial<React.ComponentProps<typeof ArticleCard>>,
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ArticleCard article={article} {...props} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ArticleCard", () => {
  it("renders fallback image immediately when featured_media is 0", () => {
    const spy = vi.spyOn(fetchers, "retrieveMediaFromID");

    renderWithClient({ ...baseArticle, featured_media: 0 });

    const img = screen.getByRole("img");
    expect(img.getAttribute("src")).toBe("https://picsum.photos/350/200");
    expect(img.getAttribute("alt")).toBe("Article image");
    expect(spy).not.toHaveBeenCalled();
  });

  it("hides image while media is pending, then renders fetched media", async () => {
    let resolveMedia!: (value: {
      source_url: string;
      alt_text: string;
      caption: string;
    }) => void;
    vi.spyOn(fetchers, "retrieveMediaFromID").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveMedia = resolve;
        }),
    );

    renderWithClient({ ...baseArticle, featured_media: 42 });

    expect(screen.queryByRole("img")).toBeNull();

    resolveMedia({
      source_url: "https://theguidon.com/wp-content/uploads/photo.jpg",
      alt_text: "Campus photo",
      caption: "",
    });

    const img = await screen.findByRole("img");
    expect(img.getAttribute("src")).toBe(
      "https://theguidon.com/wp-content/uploads/photo.jpg",
    );
    expect(img.getAttribute("alt")).toBe("Campus photo");
  });

  it("falls back to fallback image when media query fails", async () => {
    vi.spyOn(fetchers, "retrieveMediaFromID").mockRejectedValue(
      new Error("Could not load media (404)"),
    );

    renderWithClient({ ...baseArticle, featured_media: 99 });

    const img = await screen.findByRole("img");
    expect(img.getAttribute("src")).toBe("https://picsum.photos/350/200");
  });

  it("falls back to fallback image when image element fails to load", async () => {
    vi.spyOn(fetchers, "retrieveMediaFromID").mockResolvedValue({
      source_url: "https://theguidon.com/wp-content/uploads/broken.jpg",
      alt_text: "Broken photo",
      caption: "",
    });

    renderWithClient({ ...baseArticle, featured_media: 77 });

    const img = await screen.findByRole("img");
    expect(img.getAttribute("src")).toBe(
      "https://theguidon.com/wp-content/uploads/broken.jpg",
    );

    fireEvent.error(img);

    await waitFor(() => {
      expect(screen.getByRole("img").getAttribute("src")).toBe(
        "https://picsum.photos/350/200",
      );
    });
  });

  it("renders category chip when showCategoryChip is true", () => {
    renderWithClient({ ...baseArticle, category: 3 }, { showCategoryChip: true });
    expect(screen.getByText("News")).toBeTruthy();
  });

  it("hides excerpt when hideExcerpt is true", () => {
    renderWithClient(
      { ...baseArticle, excerpt: "Hidden excerpt text" },
      { hideExcerpt: true },
    );
    expect(screen.queryByText("Hidden excerpt text")).toBeNull();
  });
});
