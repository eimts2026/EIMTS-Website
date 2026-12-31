export const frames = [
  ["Tall phone", 9, 20, 1080],
  ["Phone", 9, 16, 1080],
  ["Portrait tablet", 3, 4, 1200],
  ["Landscape tablet", 4, 3, 1600],
  ["Laptop", 16, 10, 1920],
  ["Desktop", 16, 9, 1920],
  ["Ultrawide", 21, 9, 2520],
] as const;

export type Crop = { x: number; y: number; zoom: number };
export type Framing = { focus: Crop; portrait: Crop; mobile: string; overrides: Record<number, Crop> };
export const center = { x: 50, y: 50, zoom: 1 };
export const defaults: Framing = { focus: center, portrait: center, mobile: "", overrides: {} };
export const portraitMedia = "(max-aspect-ratio: 1/1)";

export function cropAt(settings: Framing, index: number) {
  return settings.overrides[index] ?? (settings.mobile && index < 3 ? settings.portrait : settings.focus);
}

export function cropStyle({ x, y, zoom }: Crop) {
  const position = x + "% " + y + "%";
  return { objectPosition: position, transformOrigin: position, transform: "scale(" + zoom + ")" };
}

function validCrop(value: Crop) {
  return value && Number.isFinite(value.x) && value.x >= 0 && value.x <= 100 &&
    Number.isFinite(value.y) && value.y >= 0 && value.y <= 100 &&
    Number.isFinite(value.zoom) && value.zoom >= 1 && value.zoom <= 3;
}

export function parseFraming(raw: string): Framing {
  const data = JSON.parse(raw);
  const prefix = process.env.NEXT_PUBLIC_SUPABASE_URL + "/storage/v1/object/public/job-media/hero/";
  if (!validCrop(data.focus) || !validCrop(data.portrait) || typeof data.mobile !== "string" ||
    (data.mobile && (!data.mobile.startsWith(prefix) || !/^[a-f0-9-]{36}\.webp$/.test(data.mobile.slice(prefix.length))))) {
    throw new Error("Invalid hero settings");
  }
  const overrides: Record<number, Crop> = {};
  frames.forEach((_, i) => {
    const crop = data.overrides?.[i];
    if (validCrop(crop)) overrides[i] = crop;
  });
  return { focus: data.focus, portrait: data.portrait, mobile: data.mobile, overrides };
}

// Fragments stay out of storage requests and keep legacy image_url readers working.
const marker = "#frame-v1=";
export function encodeHero(url: string, raw: string) {
  if (!raw) return url;
  return url.split(marker)[0] + marker + encodeURIComponent(JSON.stringify(parseFraming(raw)));
}

export function decodeHero(value: string) {
  const [url, raw] = value.split(marker);
  if (raw) {
    try { return { url, framing: parseFraming(decodeURIComponent(raw)) }; }
    catch { /* Keep the original image usable if a saved crop is damaged. */ }
  }
  return { url, framing: undefined };
}
