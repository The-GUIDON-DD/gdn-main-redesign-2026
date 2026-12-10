import { beforeEach, describe, expect, it, vi } from "vitest";
import { retrieveArticleFromSlug, retrieveMediaFromID } from "./fetchers";
import { NotFoundError } from "./types";

describe("retrieveMediaFromID", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("throws an error for an invalid media ID before calling fetch", async () => {
    await expect(retrieveMediaFromID(0)).rejects.toThrow("Invalid media ID: 0");
    await expect(retrieveMediaFromID(-5)).rejects.toThrow(
      "Invalid media ID: -5",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns an error if the fetch fails to resolve", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network failure"));

    await expect(retrieveMediaFromID(123)).rejects.toThrow("Network failure");
  });

  it("returns an error if the fetch does not return ok", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ message: "Not Found" }),
    } as Response);

    await expect(retrieveMediaFromID(123)).rejects.toThrow(
      "Could not load media (404)",
    );
  });

  it("throws a validation error if the response does not match MediaSchema", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ invalid: true }),
    } as Response);

    await expect(retrieveMediaFromID(123)).rejects.toThrow();
  });

  it("calls the WordPress media endpoint with expected fields and returns MediaData", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        source_url: "https://theguidon.com/wp-content/uploads/photo.jpg",
        alt_text: "Campus photo",
        caption: { rendered: "<p>Photo by Jane Doe</p>" },
      }),
    } as Response);

    const result = await retrieveMediaFromID(123);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/media/123")).toBe(true);
    expect(calledUrl.searchParams.get("_fields")).toBe(
      "source_url,alt_text,caption.rendered",
    );
    expect(result).toEqual({
      source_url: "https://theguidon.com/wp-content/uploads/photo.jpg",
      alt_text: "Campus photo",
      caption: "Photo by Jane Doe",
    });
  });
});

describe("retrieveArticleFromSlug", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  const mockApiArticle = {
    id: 1,
    title: { rendered: "Test <strong>Article</strong>" },
    slug: "test-article",
    authors: [
      {
        term_id: 10,
        display_name: "Test Author",
        slug: "test-author",
      },
    ],
    categories: [3, 4],
    featured_media: 100,
    date: "2023-10-01T10:00:00Z",
    excerpt: { rendered: "<p>Test excerpt</p>" },
    content: { rendered: "<p>Test content</p>" },
  };

  it("throws an error for an empty slug before calling fetch", async () => {
    await expect(retrieveArticleFromSlug("   ")).rejects.toThrow(
      "Article slug is required.",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns an error if the fetch fails to resolve", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network failure"));

    await expect(retrieveArticleFromSlug("test-article")).rejects.toThrow(
      "Network failure",
    );
  });

  it("returns an error if the fetch does not return ok", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ message: "Server Error" }),
    } as Response);

    await expect(retrieveArticleFromSlug("test-article")).rejects.toThrow(
      "Could not load article (500)",
    );
  });

  it("throws a validation error if the payload is malformed", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [{ id: "not-a-number" }],
    } as Response);

    await expect(retrieveArticleFromSlug("test-article")).rejects.toThrow();
  });

  it("throws NotFoundError if no articles are found (empty array)", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    } as Response);

    await expect(
      retrieveArticleFromSlug("non-existent"),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("calls the WordPress API with the correct parameters and returns ArticleData", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [mockApiArticle],
    } as Response);

    const result = await retrieveArticleFromSlug("test-article");

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/posts")).toBe(true);
    expect(calledUrl.searchParams.get("slug")).toBe("test-article");
    expect(calledUrl.searchParams.get("_fields")).toContain("content.rendered");
    expect(result).toEqual({
      id: 1,
      title: "Test Article",
      slug: "test-article",
      authors: [{ id: 10, slug: "test-author", display_name: "Test Author" }],
      featured_media: 100,
      category: 3,
      categories: [3, 4],
      pubDate: "2023-10-01T10:00:00Z",
      excerpt: "Test excerpt",
      content: "<p>Test content</p>",
    });
  });
});
