import { describe, expect, it } from "vitest";
import { DEFAULT_PUBLIC_HOME_SETTINGS, applyPublicVisualChanges, normalizePublicHomeSettings, parsePublicVisualChanges, publicVisualChanges, publicVisualId, publicVisualPreview, publicVisualUrl, publicVisualVariant } from "@/lib/publicHome";

const hash = "a".repeat(64);
const url = publicVisualUrl(hash);
describe("public visual configuration", () => {
  it("retains historical values and updates only the selected slot", () => {
    const previous = normalizePublicHomeSettings({ landing: { mobileImageUrl: "data:image/webp;base64,AAAA", desktopImageUrl: "/existing.webp" }, menuHero: { active: true, imageUrl: "/old-menu.webp" } });
    const next = applyPublicVisualChanges(previous, { landingDesktop: url });
    expect(next).toEqual({ ...previous, landing: { ...previous.landing, desktopImageUrl: url } });
    expect(publicVisualChanges(previous, next)).toEqual({ landingDesktop: url });
    expect(applyPublicVisualChanges(next, { menuHero: "" }).menuHero).toEqual({ active: false, imageUrl: "" });
  });
  it("validates exact references and rejects arbitrary paths, data URLs and unexpected keys", () => {
    expect(parsePublicVisualChanges({ landingMobile: url, menuHero: "" })).toEqual({ landingMobile: url, menuHero: "" });
    for (const value of [null, [], { extra: url }, { menuHero: "https://evil.example/file.png" }, { menuHero: "data:image/png;base64,AAAA" }, { menuHero: url + "?variant=small" }, { landingMobile: 12 }]) expect(parsePublicVisualChanges(value)).toBeNull();
    expect(publicVisualId(url)).toBe(hash);
    expect(publicVisualPreview(url, true)).toBe("/api/public-home-admin?image=" + hash + "&variant=small");
    expect(publicVisualVariant(url, "high")).toBe(url + "?variant=high");
    expect(publicVisualVariant("/legacy.png", "small")).toBe("/legacy.png");
    expect(publicVisualChanges(DEFAULT_PUBLIC_HOME_SETTINGS, DEFAULT_PUBLIC_HOME_SETTINGS)).toEqual({});
  });
});
