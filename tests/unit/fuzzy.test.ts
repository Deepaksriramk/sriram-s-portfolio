import { describe, expect, it } from "vitest";
import { fuzzyFilter, fuzzyScore } from "@/lib/fuzzy";

describe("fuzzyScore", () => {
  it("matches characters in order and rejects the rest", () => {
    expect(fuzzyScore("wrk", "Work")).not.toBeNull();
    expect(fuzzyScore("krw", "Work")).toBeNull();
    expect(fuzzyScore("", "Anything")).toBe(0);
  });
  it("ignores case and spaces in the query", () => {
    expect(fuzzyScore("SAAI c", "SAAI Clinic")).not.toBeNull();
  });
});

describe("fuzzyFilter", () => {
  const items = ["Skills", "SAAI Clinic", "Waste Detection", "Toggle theme"];
  it("returns everything for an empty query", () => {
    expect(fuzzyFilter(items, "  ", (s) => s)).toEqual(items);
  });
  it("ranks prefixes and word starts first", () => {
    expect(fuzzyFilter(items, "sa", (s) => s)[0]).toBe("SAAI Clinic");
    expect(fuzzyFilter(items, "theme", (s) => s)).toEqual(["Toggle theme"]);
    expect(fuzzyFilter(items, "wd", (s) => s)[0]).toBe("Waste Detection");
  });
});
