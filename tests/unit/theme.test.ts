import { describe, expect, it } from "vitest";
import { THEME_KEY, resolveTheme, themeInitScript, toggleTheme } from "@/lib/theme";

describe("resolveTheme", () => {
  it("uses a saved choice over the system setting", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
  it("follows the system when nothing valid is saved", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(undefined, false)).toBe("light");
    expect(resolveTheme("purple", false)).toBe("light");
  });
});

describe("toggleTheme", () => {
  it("flips between light and dark", () => {
    expect(toggleTheme("dark")).toBe("light");
    expect(toggleTheme("light")).toBe("dark");
    expect(toggleTheme(undefined)).toBe("dark");
  });
});

describe("themeInitScript", () => {
  it("reads the same storage key the toggle writes", () => {
    expect(themeInitScript).toContain(`localStorage.getItem("${THEME_KEY}")`);
  });
});
