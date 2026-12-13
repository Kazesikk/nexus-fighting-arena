import { defaults, roster, stages, paint, costumes } from "./content";
export const settings = {
  level: 2,
  quality: 3,
  limit: 0,
  res: 100,
  shake: 55,
  fx: 100,
  master: 65,
  music: 36,
  sound: 72,
  voices: 0,
  announcer: 0,
  ambient: 28,
  stats: false,
  skip: false,
  reduce: false,
  flash: false,
  contrast: false,
  scale: 100,
  vibrate: true,
  dead: 25,
  subtitles: true,
  colors: false,
  bindings: defaults.map((r) => [...r]),
  auto: true,
};
export const save = {
  schema: 1,
  title: 0,
  banner: 0,
  celebration: 0,
  xp: 0,
  wins: 0,
  losses: 0,
  mastery: Array(48).fill(0) as number[],
  history: [] as string[],
  paint: Array(48).fill(0) as number[],
  kit: Array(48).fill(0) as number[],
  hero: 0,
  stage: 0,
  combo: 0,
  training: 0,
  challenges: [] as number[],
  cups: 0,
  fastest: 0,
  settings,
};
let db: IDBDatabase | undefined;
export function apply(data: typeof save) {
  if (!data || data.schema !== 1 || !data.settings) throw Error("Unknown save");
  // Copy known properties into a fresh object. Validate everything before mutation.
  const config = { ...settings };
  for (const key of Object.keys(settings) as (keyof typeof settings)[]) {
    const value = data.settings[key];
    if (value === undefined || key === "bindings") continue;
    if (
      typeof value !== typeof settings[key] ||
      (typeof value === "number" &&
        (!Number.isFinite(value) || value < 0 || value > 360))
    )
      throw Error("Invalid setting");
    Object.assign(config, { [key]: value });
  }
  const keys = data.settings.bindings;
  if (
    !Array.isArray(keys) ||
    keys.length !== 2 ||
    keys.some(
      (row) =>
        !Array.isArray(row) ||
        row.length !== 13 ||
        row.some(
          (k) => typeof k !== "string" || !/^[A-Za-z0-9]{1,24}$/.test(k),
        ),
    )
  )
    throw Error("Invalid controls");
  if (
    config.res < 50 ||
    config.res > 150 ||
    config.scale < 80 ||
    config.scale > 115 ||
    config.level > 6 ||
    config.quality > 7 ||
    config.fx > 100
  )
    throw Error("Invalid settings");
  config.bindings = keys.map((row) => [...row]);
  const clean = { ...save };
  for (const k of [
    "xp",
    "wins",
    "losses",
    "hero",
    "stage",
    "combo",
    "training",
    "cups",
    "fastest",
    "title",
    "banner",
    "celebration",
  ] as const) {
    const n = data[k] ?? 0;
    if (!Number.isSafeInteger(n) || n < 0) throw Error("Invalid counter");
    clean[k] = n;
  }
  if (clean.title > 5 || clean.banner > 5 || clean.celebration > 4)
    throw Error("Invalid rewards");
  if (clean.hero >= roster.length || clean.stage >= stages.length)
    throw Error("Invalid selection");
  for (const k of ["kit", "paint", "mastery", "challenges"] as const) {
    const row = data[k];
    if (
      !Array.isArray(row) ||
      row.length > 48 ||
      row.some(
        (n) =>
          !Number.isSafeInteger(n) ||
          n < 0 ||
          (k === "kit" && n >= costumes.length) ||
          (k === "paint" && n >= paint.length),
      )
    )
      throw Error("Invalid collection");
    clean[k] =
      k === "challenges"
        ? [...row]
        : Array.from({ length: 48 }, (_, i) => row[i] ?? 0);
  }
  if (
    !Array.isArray(data.history) ||
    data.history.some((s) => typeof s !== "string" || s.length > 200)
  )
    throw Error("Invalid history");
  clean.history = data.history.slice(0, 50);
  Object.assign(settings, config);
  Object.assign(save, clean);
}
export async function restore() {
  try {
    await new Promise<void>((done, fail) => {
      const req = indexedDB.open("nexus-arena", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("progress");
      req.onerror = fail;
      req.onsuccess = () => {
        db = req.result;
        const read = db
          .transaction("progress")
          .objectStore("progress")
          .get("profile");
        read.onsuccess = () => {
          try {
            if (read.result) apply(read.result);
            done();
          } catch (e) {
            fail(e);
          }
        };
        read.onerror = fail;
      };
    });
  } catch {
    console.warn("Storage unavailable or invalid save. Using session data.");
    db = undefined;
  }
}
export function persist() {
  db?.transaction("progress", "readwrite")
    .objectStore("progress")
    .put(save, "profile");
}
