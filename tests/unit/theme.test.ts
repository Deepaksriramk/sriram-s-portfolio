import { describe, expect, it } from "vitest";
import { THEME_KEY, resolveTheme, themeInitScript, toggleTheme } from "@/lib/theme";

describe("resolveTheme", () => {
  it("uses a saved choice", () => {
    expect(resolveTheme("light")).toBe("light");
    expect(resolveTheme("dark")).toBe("dark");
  });
  it("defaults to dark when nothing valid is saved", () => {
    expect(resolveTheme(null)).toBe("dark");
    expect(resolveTheme(undefined)).toBe("dark");
    expect(resolveTheme("purple")).toBe("dark");
  });
});

describe("toggleTheme", () => {
  it("flips between light and dark", () => {
    expect(toggleTheme("dark")).toBe("light");
    expect(toggleTheme("light")).toBe("dark");
    // No theme set yet means the dark default is showing.
    expect(toggleTheme(undefined)).toBe("light");
  });
});

describe("themeInitScript", () => {
  it("reads the same storage key the toggle writes", () => {
    expect(themeInitScript).toContain(`localStorage.getItem("${THEME_KEY}")`);
  });
  it("ignores the system setting (dark is the default)", () => {
    expect(themeInitScript).not.toContain("prefers-color-scheme");
  });
  it("is valid JavaScript", () => {
    expect(() => new Function(themeInitScript)).not.toThrow();
  });
});
