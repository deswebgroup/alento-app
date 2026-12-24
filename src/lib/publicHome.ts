export const PUBLIC_HOME_SETTING_KEY = "public.home";

export type PublicMenuHero = {
  active: boolean;
  imageUrl: string;
};

export type PublicHomeLanding = {
  mobileImageUrl: string;
  desktopImageUrl: string;
};

export type PublicHomeSettings = {
  landing: PublicHomeLanding;
  menuHero: PublicMenuHero;
};

export const DEFAULT_PUBLIC_HOME_SETTINGS: PublicHomeSettings = {
  landing: {
    mobileImageUrl: "",
    desktopImageUrl: "",
  },
  menuHero: {
    active: false,
    imageUrl: "",
  },
};

function normalizeMenuHero(value: unknown): PublicMenuHero {
  if (!value || typeof value !== "object") {
    return DEFAULT_PUBLIC_HOME_SETTINGS.menuHero;
  }

  const raw = value as Partial<PublicMenuHero>;
  return {
    active: raw.active === true,
    imageUrl:
      typeof raw.imageUrl === "string"
        ? raw.imageUrl.trim()
        : "",
  };
}

function normalizeLanding(
  value: unknown,
): PublicHomeLanding {
  if (!value || typeof value !== "object") {
    return DEFAULT_PUBLIC_HOME_SETTINGS.landing;
  }

  const raw = value as Partial<PublicHomeLanding>;
  return {
    mobileImageUrl:
      typeof raw.mobileImageUrl === "string"
        ? raw.mobileImageUrl.trim()
        : "",
    desktopImageUrl:
      typeof raw.desktopImageUrl === "string"
        ? raw.desktopImageUrl.trim()
        : "",
  };
}

export function normalizePublicHomeSettings(
  value: unknown,
): PublicHomeSettings {
  if (!value || typeof value !== "object") {
    return DEFAULT_PUBLIC_HOME_SETTINGS;
  }

  const raw = value as Partial<PublicHomeSettings>;

  return {
    landing: normalizeLanding(raw.landing),
    menuHero: normalizeMenuHero(raw.menuHero),
  };
}

export const PUBLIC_HOME_V2_KEY = "public.home.v2";
export const PUBLIC_VISUAL_ADMIN = "/api/public-home-admin";
export const PUBLIC_VISUAL_PREFIX = "/api/public-visual-images/";
export const PUBLIC_VISUAL_MAX_BYTES = 20 * 1024 * 1024;
export type PublicVisualSlot = "landingMobile" | "landingDesktop" | "menuHero";
export const PUBLIC_VISUAL_SLOTS = ["landingMobile", "landingDesktop", "menuHero"] as const;
export type PublicVisualMetadata = { sha256: string; filename: string; contentType: string; sizeBytes: number; width: number; height: number };
export type PublicVisualChanges = Partial<Record<PublicVisualSlot, string>>;
export function publicVisualUrl(id: string) { return PUBLIC_VISUAL_PREFIX + id; }
export function publicVisualId(url: string): string | null {
  if (!url.startsWith(PUBLIC_VISUAL_PREFIX)) return null;
  const id = url.slice(PUBLIC_VISUAL_PREFIX.length);
  return /^[a-f0-9]{64}$/.test(id) ? id : null;
}
export function publicVisualVariant(url: string, variant: "small" | "high") {
  return publicVisualId(url) ? url + "?variant=" + variant : url;
}
export function publicVisualPreview(url: string, small = false) {
  const id = publicVisualId(url);
  return id ? PUBLIC_VISUAL_ADMIN + "?image=" + id + (small ? "&variant=small" : "") : url;
}
export function publicVisualValues(settings: PublicHomeSettings): Record<PublicVisualSlot, string> {
  return { landingMobile: settings.landing.mobileImageUrl, landingDesktop: settings.landing.desktopImageUrl, menuHero: settings.menuHero.imageUrl };
}
export function publicVisualChanges(previous: PublicHomeSettings, current: PublicHomeSettings): PublicVisualChanges {
  const old = publicVisualValues(previous);
  const next = publicVisualValues(current);
  return Object.fromEntries(PUBLIC_VISUAL_SLOTS.filter(slot => old[slot] !== next[slot] || (slot === "menuHero" && previous.menuHero.active !== current.menuHero.active)).map(slot => [slot, next[slot]]));
}
export function applyPublicVisualChanges(previous: PublicHomeSettings, changes: PublicVisualChanges): PublicHomeSettings {
  return {
    landing: { mobileImageUrl: changes.landingMobile ?? previous.landing.mobileImageUrl, desktopImageUrl: changes.landingDesktop ?? previous.landing.desktopImageUrl },
    menuHero: changes.menuHero === undefined ? previous.menuHero : { active: Boolean(changes.menuHero), imageUrl: changes.menuHero },
  };
}
export function parsePublicVisualChanges(value: unknown): PublicVisualChanges | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const out: PublicVisualChanges = {};
  for (const [slot, url] of Object.entries(value)) {
    if (!PUBLIC_VISUAL_SLOTS.some(key => key === slot) || typeof url !== "string" || (url !== "" && !publicVisualId(url))) return null;
    out[slot as PublicVisualSlot] = url;
  }
  return out;
}
