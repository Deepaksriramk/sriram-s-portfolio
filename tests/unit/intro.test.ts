import { describe, expect, it } from "vitest";
import { introInitScript } from "@/lib/intro";

/** Runs the inline <head> script against a fake browser and returns data-intro. */
function decide(opts: {
  path: string;
  search?: string;
  seen?: string | null;
  reduced?: boolean;
  storageThrows?: boolean;
}) {
  const dataset: Record<string, string> = {};
  const env = {
    document: { documentElement: { dataset } },
    location: { pathname: opts.path, search: opts.search ?? "" },
    sessionStorage: {
      getItem: () => {
        if (opts.storageThrows) throw new Error("blocked");
        return opts.seen ?? null;
      },
    },
    matchMedia: () => ({ matches: Boolean(opts.reduced) }),
  };
  new Function(...Object.keys(env), introInitScript)(...Object.values(env));
  return dataset.intro;
}

describe("intro init script", () => {
  it("plays on the first visit to the home page", () => {
    expect(decide({ path: "/" })).toBe("play");
  });
  it("plays only once per session", () => {
    expect(decide({ path: "/", seen: "1" })).toBe("skip");
  });
  it("replays on demand with ?intro", () => {
    expect(decide({ path: "/", search: "?intro", seen: "1" })).toBe("play");
    expect(decide({ path: "/", search: "?introduction", seen: "1" })).toBe("skip");
    expect(decide({ path: "/", search: "?intro", reduced: true })).toBe("skip");
  });
  it("never plays with reduced motion", () => {
    expect(decide({ path: "/", reduced: true })).toBe("skip");
  });
  it("does not play on other pages", () => {
    expect(decide({ path: "/work/igen" })).toBe("skip");
  });
  it("still plays when session storage is blocked", () => {
    expect(decide({ path: "/", storageThrows: true })).toBe("play");
  });
});
