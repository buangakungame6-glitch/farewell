/**
 * FAREWELL — DNA visual (port dari golden-dna-remotion v8.1, engine/core/rng.js).
 * RNG deterministik — tidak pernah Math.random().
 */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface RngApi {
  next: () => number;
  float: (a?: number, b?: number) => number;
  range: (a: number, b: number) => number;
  int: (a: number, b: number) => number;
  pick: <T>(arr: T[]) => T;
  chance: (p: number) => boolean;
  sign: () => number;
  gauss: (mu?: number, sigma?: number) => number;
  disc: () => [number, number];
  sphere: () => [number, number, number];
}

export function rng(seed: string | number = 1): RngApi {
  const r = mulberry32(typeof seed === 'string' ? hashString(seed) : seed);
  return {
    next: r,
    float: (a = 0, b = 1) => a + (b - a) * r(),
    range: (a, b) => a + (b - a) * r(),
    int: (a, b) => Math.floor(a + (b - a + 1) * r()),
    pick: <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)],
    chance: (p) => r() < p,
    sign: () => (r() < 0.5 ? -1 : 1),
    gauss: (mu = 0, sigma = 1) => {
      let u = 0, v = 0;
      while (u === 0) u = r();
      while (v === 0) v = r();
      return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    disc: () => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      return [Math.cos(a) * d, Math.sin(a) * d];
    },
    sphere: () => {
      const z = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - z * z);
      return [s * Math.cos(a), z, s * Math.sin(a)];
    },
  };
}
