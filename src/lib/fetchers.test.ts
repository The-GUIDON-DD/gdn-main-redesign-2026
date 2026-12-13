import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ARTICLE_CARD_FIELDS,
  retrieveArticleFromSlug,
  retrieveArticlesFromAuthor,
  retrieveArticlesFromSearch,
  retrieveAuthorFromSlug,
  retrieveCategoryPosts,
  retrieveHomeData,
  retrieveMediaFromID,
  retrieveOtherStaffArticles,
  retrievePopularPosts,
  retrieveRelatedArticles,
  retrieveTagsFromSearch,
} from "./fetchers";
import { NotFoundError, Section } from "./types";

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

describe("retrieveRelatedArticles", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  const mockArticle = {
    id: 123,
    category: Section.NEWS,
  };

  const mockApiRelatedPosts = [
    {
      id: 1,
      title: { rendered: "Related 1" },
      slug: "related-1",
      authors: [],
      categories: [Section.NEWS],
      featured_media: 101,
      date: "2023-10-02T10:00:00Z",
      excerpt: { rendered: "<p>Excerpt 1</p>" },
    },
    {
      id: 2,
      title: { rendered: "Related 2" },
      slug: "related-2",
      authors: [],
      categories: [Section.NEWS],
      featured_media: 102,
      date: "2023-10-03T10:00:00Z",
      excerpt: { rendered: "<p>Excerpt 2</p>" },
    },
  ];

  it("throws an error if article id or count is invalid before calling fetch", async () => {
    await expect(
      retrieveRelatedArticles({ ...mockArticle, id: 0 }),
    ).rejects.toThrow("Invalid article ID: 0");
    await expect(retrieveRelatedArticles(mockArticle, 0)).rejects.toThrow(
      "Count must be greater than zero: 0",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("omits the categories parameter if the category ID is not valid", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    } as Response);

    await retrieveRelatedArticles({ ...mockArticle, category: 99999 });

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.searchParams.get("categories")).toBeNull();
  });

  it("calls the WordPress API with the correct parameters when category is valid", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    } as Response);

    await retrieveRelatedArticles(mockArticle);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/posts")).toBe(true);
    expect(calledUrl.searchParams.get("categories")).toBe(String(Section.NEWS));
    expect(calledUrl.searchParams.get("exclude")).toBe(String(mockArticle.id));
    expect(calledUrl.searchParams.get("per_page")).toBe("3");
    expect(calledUrl.searchParams.get("_fields")).toContain("excerpt.rendered");
  });

  it("returns mapped related articles on success", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockApiRelatedPosts,
    } as Response);

    const result = await retrieveRelatedArticles(mockArticle);

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe("Related 1");
    expect(result[0].excerpt).toBe("Excerpt 1");
    expect(result.find((a) => a.id === mockArticle.id)).toBeUndefined();
  });

  it("throws an error if the fetch fails or returns non-ok", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network failure"));
    await expect(retrieveRelatedArticles(mockArticle)).rejects.toThrow(
      "Network failure",
    );

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ message: "Server Error" }),
    } as Response);
    await expect(retrieveRelatedArticles(mockArticle)).rejects.toThrow(
      "Could not load related articles (500)",
    );
  });
});

describe("retrieveOtherStaffArticles", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  const mockArticle = {
    id: 123,
    categories: [Section.NEWS, Section.OPINION],
  };

  it("throws an error if article id or count is invalid before calling fetch", async () => {
    await expect(
      retrieveOtherStaffArticles({ ...mockArticle, id: -1 }),
    ).rejects.toThrow("Invalid article ID: -1");
    await expect(retrieveOtherStaffArticles(mockArticle, 0)).rejects.toThrow(
      "Count must be greater than zero: 0",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("calls the WordPress API with categories_exclude and exclude", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [
        {
          id: 45,
          title: { rendered: "Other Staff Story" },
          slug: "other-staff-story",
          authors: [],
          categories: [Section.SPORTS],
          featured_media: 200,
          date: "2023-10-05T10:00:00Z",
          excerpt: { rendered: "<p>Sports excerpt</p>" },
        },
      ],
    } as Response);

    const result = await retrieveOtherStaffArticles(mockArticle);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/posts")).toBe(true);
    expect(calledUrl.searchParams.get("categories_exclude")).toBe(
      `${Section.NEWS},${Section.OPINION}`,
    );
    expect(calledUrl.searchParams.get("exclude")).toBe("123");
    expect(calledUrl.searchParams.get("per_page")).toBe("3");
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Other Staff Story");
  });

  it("throws an error if the fetch fails or returns non-ok", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network failure"));
    await expect(retrieveOtherStaffArticles(mockArticle)).rejects.toThrow(
      "Network failure",
    );

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: async () => ({ message: "Bad Gateway" }),
    } as Response);
    await expect(retrieveOtherStaffArticles(mockArticle)).rejects.toThrow(
      "Could not load other staff articles (502)",
    );
  });
});

describe("retrieveCategoryPosts", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  const mockApiPosts = [
    {
      id: 1,
      title: { rendered: "Post 1" },
      slug: "post-1",
      authors: [{ term_id: 10, display_name: "Author 1", slug: "author-1" }],
      categories: [Section.NEWS],
      featured_media: 100,
      date: "2023-10-01T10:00:00Z",
      excerpt: { rendered: "<p>Excerpt 1</p>" },
    },
    {
      id: 2,
      title: { rendered: "Post 2" },
      slug: "post-2",
      authors: [{ term_id: 10, display_name: "Author 1", slug: "author-1" }],
      categories: [Section.NEWS],
      featured_media: 101,
      date: "2023-10-02T10:00:00Z",
      excerpt: { rendered: "<p>Excerpt 2</p>" },
    },
  ];

  it("throws an error for an invalid category ID, negative offset, or non-positive page size before calling fetch", async () => {
    await expect(retrieveCategoryPosts(99999, 0, 2)).rejects.toThrow(
      "Invalid category ID: 99999",
    );
    await expect(retrieveCategoryPosts(Section.NEWS, -1, 2)).rejects.toThrow(
      "Offset must be non-negative: -1",
    );
    await expect(retrieveCategoryPosts(Section.NEWS, 0, 0)).rejects.toThrow(
      "Page size must be greater than zero: 0",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("calls the WordPress API with 1-indexed page parameter and category ID", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "X-WP-TotalPages": "1" }),
      json: async () => [],
    } as Response);

    await retrieveCategoryPosts(Section.NEWS, 1, 6);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/posts")).toBe(true);
    expect(calledUrl.searchParams.get("categories")).toBe(String(Section.NEWS));
    expect(calledUrl.searchParams.get("page")).toBe("2");
    expect(calledUrl.searchParams.get("per_page")).toBe("6");
  });

  it("returns posts and calculates hasMore from X-WP-TotalPages", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "X-WP-TotalPages": "2" }),
      json: async () => mockApiPosts,
    } as Response);

    const firstPage = await retrieveCategoryPosts(Section.NEWS, 0, 2);
    expect(firstPage.posts).toHaveLength(2);
    expect(firstPage.posts[0].title).toBe("Post 1");
    expect(firstPage.hasMore).toBe(true);

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "X-WP-TotalPages": "2" }),
      json: async () => mockApiPosts,
    } as Response);

    const lastPage = await retrieveCategoryPosts(Section.NEWS, 1, 2);
    expect(lastPage.hasMore).toBe(false);
  });

  it("throws an error if the fetch fails or returns non-ok", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network failure"));
    await expect(retrieveCategoryPosts(Section.NEWS, 0, 2)).rejects.toThrow(
      "Network failure",
    );

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);
    await expect(retrieveCategoryPosts(Section.NEWS, 0, 2)).rejects.toThrow(
      "Could not load articles (500)",
    );
  });
});

describe("retrieveHomeData", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("requests 7 latest posts and splits them into hero and latest", async () => {
    const mockPosts = Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      title: { rendered: `Story ${i + 1}` },
      slug: `story-${i + 1}`,
      authors: [],
      categories: [Section.NEWS],
      featured_media: 100 + i,
      date: "2023-10-01T10:00:00Z",
      excerpt: { rendered: `<p>Excerpt ${i + 1}</p>` },
    }));

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockPosts,
    } as Response);

    const result = await retrieveHomeData();

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/posts")).toBe(true);
    expect(calledUrl.searchParams.get("per_page")).toBe("7");
    expect(calledUrl.searchParams.get("orderby")).toBe("date");
    expect(calledUrl.searchParams.get("order")).toBe("desc");
    expect(result.hero.title).toBe("Story 1");
    expect(result.latest).toHaveLength(6);
    expect(result.latest[0].title).toBe("Story 2");
  });

  it("throws an error when no posts are returned or fetch fails", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    } as Response);
    await expect(retrieveHomeData()).rejects.toThrow("No posts found.");

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 503,
    } as Response);
    await expect(retrieveHomeData()).rejects.toThrow(
      "Could not load latest articles (503)",
    );
  });
});

describe("retrieveAuthorFromSlug", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("throws an error for an empty slug before calling fetch", async () => {
    await expect(retrieveAuthorFromSlug("  ")).rejects.toThrow(
      "Author slug is required.",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("calls the WordPress ppma_author endpoint and returns Author", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [{ id: 10, name: "Jane Doe", slug: "jane-doe" }],
    } as Response);

    const result = await retrieveAuthorFromSlug("jane-doe");

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/ppma_author")).toBe(true);
    expect(calledUrl.searchParams.get("slug")).toBe("jane-doe");
    expect(calledUrl.searchParams.get("_fields")).toBe("id,name,slug");
    expect(result).toEqual({
      id: 10,
      display_name: "Jane Doe",
      slug: "jane-doe",
    });
  });

  it("throws NotFoundError when no author is found", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    } as Response);

    await expect(retrieveAuthorFromSlug("missing")).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it("throws an error on network failure, non-ok response, or invalid payload", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network failure"));
    await expect(retrieveAuthorFromSlug("jane-doe")).rejects.toThrow(
      "Network failure",
    );

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);
    await expect(retrieveAuthorFromSlug("jane-doe")).rejects.toThrow(
      "Could not load author (404)",
    );
  });
});

describe("retrieveArticlesFromAuthor", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  const mockApiPosts = [
    {
      id: 1,
      title: { rendered: "Author Post 1" },
      slug: "author-post-1",
      authors: [{ term_id: 10, display_name: "Author 1", slug: "author-1" }],
      categories: [Section.NEWS],
      featured_media: 100,
      date: "2023-10-01T10:00:00Z",
      excerpt: { rendered: "<p>Excerpt 1</p>" },
    },
  ];

  it("validates authorId, pageOffset, and pageSize before calling fetch", async () => {
    await expect(retrieveArticlesFromAuthor(0, 0, 2)).rejects.toThrow(
      "Invalid author ID: 0",
    );
    await expect(retrieveArticlesFromAuthor(10, -1, 2)).rejects.toThrow(
      "Offset must be non-negative: -1",
    );
    await expect(retrieveArticlesFromAuthor(10, 0, 0)).rejects.toThrow(
      "Page size must be greater than zero: 0",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("calls the WordPress API with ppma_author and 1-indexed page", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "X-WP-TotalPages": "2" }),
      json: async () => mockApiPosts,
    } as Response);

    const result = await retrieveArticlesFromAuthor(10, 0, 5);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/posts")).toBe(true);
    expect(calledUrl.searchParams.get("ppma_author")).toBe("10");
    expect(calledUrl.searchParams.get("page")).toBe("1");
    expect(calledUrl.searchParams.get("per_page")).toBe("5");
    expect(result.posts).toHaveLength(1);
    expect(result.posts[0].title).toBe("Author Post 1");
    expect(result.hasMore).toBe(true);
  });

  it("sets hasMore to false on the last page and throws on fetch/HTTP error", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "X-WP-TotalPages": "1" }),
      json: async () => mockApiPosts,
    } as Response);

    const result = await retrieveArticlesFromAuthor(10, 0, 5);
    expect(result.hasMore).toBe(false);

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);
    await expect(retrieveArticlesFromAuthor(10, 0, 5)).rejects.toThrow(
      "Could not load author articles (500)",
    );
  });
});

describe("retrieveArticlesFromSearch", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  const mockApiPosts = [
    {
      id: 1,
      title: { rendered: "Search Result 1" },
      slug: "search-1",
      authors: [],
      categories: [Section.NEWS],
      featured_media: 100,
      date: "2023-10-01T10:00:00Z",
      excerpt: { rendered: "<p>Search excerpt</p>" },
    },
  ];

  it("validates pageOffset and pageSize before calling fetch", async () => {
    await expect(retrieveArticlesFromSearch("term", -1, 5)).rejects.toThrow(
      "Offset must be non-negative: -1",
    );
    await expect(retrieveArticlesFromSearch("term", 0, 0)).rejects.toThrow(
      "Page size must be greater than zero: 0",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("calls the WordPress API with search term, orderby=relevance, and offset", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "X-WP-Total": "10" }),
      json: async () => mockApiPosts,
    } as Response);

    const result = await retrieveArticlesFromSearch("ateneo", 1, 5);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/posts")).toBe(true);
    expect(calledUrl.searchParams.get("search")).toBe("ateneo");
    expect(calledUrl.searchParams.get("orderby")).toBe("relevance");
    expect(calledUrl.searchParams.get("offset")).toBe("1");
    expect(calledUrl.searchParams.get("per_page")).toBe("5");
    expect(result.posts).toHaveLength(1);
    expect(result.posts[0].title).toBe("Search Result 1");
    expect(result.hasMore).toBe(true);
  });

  it("throws an error if fetch fails or response is not ok", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    await expect(retrieveArticlesFromSearch("ateneo", 0, 5)).rejects.toThrow(
      "Could not load search results (500)",
    );
  });
});

describe("retrieveTagsFromSearch", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("calls the WordPress tags endpoint with hide_empty and returns mapped Tag[]", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: "Basketball", slug: "basketball" },
        { id: 2, name: "Football", slug: "football" },
      ],
    } as Response);

    const result = await retrieveTagsFromSearch("ball");

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.pathname.endsWith("/tags")).toBe(true);
    expect(calledUrl.searchParams.get("search")).toBe("ball");
    expect(calledUrl.searchParams.get("hide_empty")).toBe("true");
    expect(calledUrl.searchParams.get("per_page")).toBe("10");
    expect(calledUrl.searchParams.get("_fields")).toBe("id,name,slug");
    expect(result).toEqual([
      { id: 1, name: "Basketball", slug: "basketball" },
      { id: 2, name: "Football", slug: "football" },
    ]);
  });

  it("throws an error when fetch fails or response is not ok", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    await expect(retrieveTagsFromSearch("missing")).rejects.toThrow(
      "Could not load tags (404)",
    );
  });
});

describe("retrievePopularPosts", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  const mockPopularPosts = [
    {
      id: 101,
      title: { rendered: "Popular <em>Post</em> 1" },
      slug: "popular-post-1",
      authors: [
        {
          term_id: 5,
          display_name: "Jane Doe",
          slug: "jane-doe",
        },
      ],
      categories: [Section.BEYONDLOYOLA],
      featured_media: 201,
      date: "2026-04-01T08:00:00",
      excerpt: { rendered: "<p>Popular excerpt</p>" },
    },
  ];

  it("throws an error for an invalid section ID before calling fetch", async () => {
    await expect(retrievePopularPosts(999)).rejects.toThrow(
      "Invalid category ID: 999",
    );
    await expect(retrievePopularPosts(0)).rejects.toThrow(
      "Invalid category ID: 0",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fetches top 10 weekly popular posts without a category filter", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockPopularPosts,
    } as Response);

    const result = await retrievePopularPosts();

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.origin + calledUrl.pathname).toBe(
      "https://theguidon.com/wp-json/wordpress-popular-posts/v1/popular-posts",
    );
    expect(calledUrl.searchParams.get("range")).toBe("last7days");
    expect(calledUrl.searchParams.get("limit")).toBe("10");
    expect(calledUrl.searchParams.get("cat")).toBeNull();
    expect(calledUrl.searchParams.get("_fields")).toBe(
      ARTICLE_CARD_FIELDS.join(","),
    );
    expect(result).toEqual([
      {
        id: 101,
        title: "Popular Post 1",
        slug: "popular-post-1",
        authors: [{ id: 5, slug: "jane-doe", display_name: "Jane Doe" }],
        featured_media: 201,
        category: Section.BEYONDLOYOLA,
        categories: [Section.BEYONDLOYOLA],
        pubDate: "2026-04-01T08:00:00",
        excerpt: "Popular excerpt",
      },
    ]);
  });

  it("includes cat query param when a valid section ID is provided", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockPopularPosts,
    } as Response);

    await retrievePopularPosts(Section.BEYONDLOYOLA);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as URL;
    expect(calledUrl.searchParams.get("range")).toBe("last7days");
    expect(calledUrl.searchParams.get("limit")).toBe("10");
    expect(calledUrl.searchParams.get("cat")).toBe("11");
  });

  it("throws an error if fetch fails to resolve", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network failure"));

    await expect(retrievePopularPosts()).rejects.toThrow("Network failure");
  });

  it("throws an error if response is not ok", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    await expect(retrievePopularPosts()).rejects.toThrow(
      "Could not load popular posts (500)",
    );
  });

  it("throws a validation error if payload is malformed", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [{ id: "invalid" }],
    } as Response);

    await expect(retrievePopularPosts()).rejects.toThrow();
  });
});
