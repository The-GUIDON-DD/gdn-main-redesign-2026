import { describe, expect, it } from "vitest";
import {
  bylinesToP,
  formatDate,
  plainText,
  plainTextFallback,
  pubDateLink,
} from "./utils";

describe("plainTextFallback", () => {
  it("strips script and style blocks", () => {
    expect(plainTextFallback("<script>alert(1)</script>Hello")).toBe("Hello");
    expect(plainTextFallback("<style>.a{color:red}</style>World")).toBe(
      "World",
    );
  });

  it("strips standard HTML tags and preserves inner text", () => {
    expect(
      plainTextFallback(
        "Title <strong>with bold</strong>, <em>italics</em>, and <a href='#'>a link</a>",
      ),
    ).toBe("Title with bold, italics, and a link");
  });

  it("removes HTML comments", () => {
    expect(plainTextFallback("Text <!-- comment --> more")).toBe("Text more");
  });
});

describe("plainText", () => {
  it("strips HTML and decodes HTML entities", () => {
    expect(plainText("<p>Hello &amp; welcome</p>")).toBe("Hello & welcome");
  });
});

describe("formatDate and pubDateLink", () => {
  it("accepts both Date instances and ISO date strings", () => {
    const iso = "2025-03-05T14:30:00";
    expect(pubDateLink(iso)).toBe("2025/03");
    expect(pubDateLink(new Date(iso))).toBe("2025/03");
    expect(formatDate(iso)).toContain("March 5 2025");
  });
});

describe("bylinesToP", () => {
  it("formats zero, one, two, and three authors from Author[]", () => {
    expect(bylinesToP([])).toBe("");
    expect(bylinesToP([{ id: 1, slug: "a", display_name: "Alice" }])).toContain(
      "By <span class='font-bold text-[#1c4480]'>Alice</span>",
    );
    expect(
      bylinesToP([
        { id: 1, slug: "a", display_name: "Alice" },
        { id: 2, slug: "b", display_name: "Bob" },
      ]),
    ).toContain("Alice</span> and <span");
    expect(
      bylinesToP([
        { id: 1, slug: "a", display_name: "Alice" },
        { id: 2, slug: "b", display_name: "Bob" },
        { id: 3, slug: "c", display_name: "Charlie" },
      ]),
    ).toContain(", and <span");
  });
});
