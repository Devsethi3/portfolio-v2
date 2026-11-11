"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Pixel-art koi pond on a 2D canvas (208 x 115 logical px, drawn at 4x).
 *
 * - Static layers (water, vines, petals / lily pads, flowers) are cached offscreen.
 * - Koi are rasterised per frame on the logical pixel grid, so they stay crisp.
 * - Reeds sway gently. Everything pauses when hidden / offscreen and respects
 *   `prefers-reduced-motion`.
 *
 * Interaction hooks for later: `KOI` (fish definitions), `PADS`, `REEDS` and the
 * `loop` inside the effect are the places to plug in pointer logic.
 */

export const POND_W = 208;
export const POND_H = 115;
const SCALE = 4;

type Ctx = CanvasRenderingContext2D;

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const rnd = (x: number, y: number, s = 0) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return n - Math.floor(n);
};

const vnoise = (x: number, y: number, s: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = rnd(xi, yi, s);
    const b = rnd(xi + 1, yi, s);
    const c = rnd(xi, yi + 1, s);
    const d = rnd(xi + 1, yi + 1, s);
    return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
};

const px = (g: Ctx, x: number, y: number, c: string, w = 1, h = 1) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
};

const disc = (g: Ctx, cx: number, cy: number, r: number, c: string) => {
    const R = r + 0.4;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
        for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
            const dx = x - cx;
            const dy = y - cy;
            if (dx * dx + dy * dy <= R * R) px(g, x, y, c);
        }
    }
};

/* ------------------------------------------------------------------ */
/* water, vines, petals                                                */
/* ------------------------------------------------------------------ */

const WATER_BANDS: [number, string][] = [
    [0.4, "#030f1c"],
    [0.5, "#05172a"],
    [0.58, "#071f32"],
    [0.66, "#0a2a3c"],
    [0.74, "#0e3446"],
    [9, "#123e4f"],
];

function drawWater(g: Ctx) {
    for (let y = 0; y < POND_H; y++) {
        for (let x = 0; x < POND_W; x++) {
            const n =
                0.55 * vnoise(x / 26, y / 20, 3) +
                0.3 * vnoise(x / 11, y / 9, 7) +
                0.15 * vnoise(x / 5, y / 4, 11) +
                (rnd(x, y, 2) - 0.5) * 0.035;
            const band = WATER_BANDS.find(([t]) => n < t)!;
            px(g, x, y, band[1]);
        }
    }
}

/** Thin reddish-brown roots that loop through the water. */
function drawVines(g: Ctx) {
    g.globalAlpha = 0.8;
    for (let k = 0; k < 18; k++) {
        let x = rnd(k, 1, 50) * 190 + 5;
        let y = rnd(k, 2, 50) * 75 + 25;
        let a = rnd(k, 3, 50) * Math.PI * 2;
        const n = 28 + Math.floor(rnd(k, 4, 50) * 42);
        for (let i = 0; i < n; i++) {
            a += (rnd(k, i, 51) - 0.5) * 0.85 + Math.sin(i * 0.33 + k) * 0.13;
            x += Math.cos(a);
            y += Math.sin(a) * 0.8;
            px(g, x, y, rnd(k, i, 52) > 0.5 ? "#4d2733" : "#632e39");
        }
    }
    g.globalAlpha = 1;
}

const PETALS: [number, number, number, string][] = [
    [66, 3, 4, "#a8323c"],
    [111, 22, 4, "#8c2a38"],
    [131, 34, 5, "#7a3a46"],
    [163, 14, 4, "#8c2a38"],
    [126, 8, 3, "#a8323c"],
    [150, 28, 3, "#6e2a38"],
];

function drawPetals(g: Ctx) {
    for (const [x, y, len, c] of PETALS) {
        for (let i = 0; i < len; i++) px(g, x + i, y - Math.floor(i * 0.35), c);
        px(g, x + 1, y + 1 - Math.floor(0.35), "#5a2230", Math.max(1, len - 2), 1);
    }
}

/* ------------------------------------------------------------------ */
/* lily pads and flowers                                               */
/* ------------------------------------------------------------------ */

type Tone = "b" | "m" | "d";
type PadDef = [number, number, number, number, Tone];

const PAD_TONES: Record<Tone, { hi: string; mid: string; lo: string; edge: string }> = {
    b: { hi: "#3ee476", mid: "#17c354", lo: "#0f9a46", edge: "#08703a" },
    m: { hi: "#22b95e", mid: "#139549", lo: "#0b6e3c", edge: "#075230" },
    d: { hi: "#198a6c", mid: "#10695a", lo: "#0b504a", edge: "#073b3f" },
};

const PADS: PadDef[] = [
    // top-left cluster
    [11, 13, 12, 6, "b"], [40, 11, 8, 3, "b"], [28, 21, 9, 5, "b"], [40, 25, 9, 5, "b"],
    [64, 19, 8, 4, "m"], [73, 25, 7, 4, "b"], [62, 31, 8, 4, "b"], [60, 26, 7, 4, "b"],
    [14, 30, 9, 5, "b"], [26, 30, 8, 4, "b"], [47, 33, 8, 4, "b"], [27, 41, 9, 5, "b"],
    [6, 40, 6, 4, "b"], [18, 22, 6, 3, "m"], [53, 28, 5, 3, "m"],
    // top-centre
    [116, 4, 9, 4, "b"], [126, 7, 6, 3, "m"], [147, 5, 6, 3, "b"], [181, 4, 8, 3, "m"],
    [196, 3, 10, 3, "b"], [135, 2, 6, 2, "d"],
    // middle
    [89, 77, 6, 4, "b"], [96, 73, 5, 3, "m"], [102, 64, 6, 3, "b"], [109, 66, 7, 3, "b"],
    [78, 72, 4, 2, "m"], [119, 75, 7, 4, "b"], [125, 80, 4, 2, "m"], [111, 87, 9, 4, "b"],
    [116, 91, 6, 3, "m"], [132, 64, 6, 3, "b"], [138, 60, 5, 3, "m"], [140, 83, 10, 5, "b"],
    [133, 96, 6, 3, "b"], [59, 95, 5, 2, "b"], [100, 81, 5, 2, "d"], [68, 80, 5, 3, "d"],
    // bottom-left
    [17, 100, 12, 5, "b"], [7, 105, 7, 3, "b"], [44, 107, 14, 4, "b"], [34, 110, 6, 2, "m"],
    [3, 98, 4, 2, "m"],
    // right cluster
    [142, 71, 12, 6, "b"], [150, 67, 12, 5, "b"], [162, 75, 13, 6, "b"], [172, 64, 8, 4, "b"],
    [181, 67, 10, 4, "b"], [160, 60, 6, 3, "m"], [184, 75, 10, 5, "b"], [200, 72, 8, 4, "m"],
    [180, 87, 11, 5, "b"], [160, 87, 8, 4, "b"], [190, 92, 8, 4, "b"], [203, 96, 8, 4, "m"],
    [174, 97, 10, 4, "b"], [145, 81, 8, 4, "m"], [135, 67, 6, 3, "m"], [196, 82, 6, 3, "m"],
];

const FLOWERS: [number, number][] = [
    [18, 16], [60, 26], [14, 30], [26, 30], [176, 66], [160, 68], [179, 74], [163, 85], [191, 68],
];

function drawPad(g: Ctx, [cx, cy, rx, ry, tone]: PadDef) {
    const P = PAD_TONES[tone];
    const notch = rnd(cx, cy, 9) * Math.PI * 2;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
            const dx = (x - cx) / rx;
            const dy = (y - cy) / ry;
            const d = dx * dx + dy * dy;
            if (d > 1 + (rnd(x, y, 3) - 0.5) * 0.14) continue;
            const ang = Math.atan2(dy, dx);
            const da = Math.atan2(Math.sin(ang - notch), Math.cos(ang - notch));
            if (Math.abs(da) < 0.3 && d > 0.04) continue; // pie-slice notch
            const light = -dx * 0.5 - dy * 0.8 + (rnd(x, y, 4) - 0.5) * 0.3;
            let c: string;
            if (d > 0.78) c = light > 0.4 ? P.hi : P.edge;
            else if (Math.abs(Math.sin((ang - notch) * 3.5)) < 0.07 && d > 0.1) c = P.lo;
            else if (light > 0.25) c = P.hi;
            else if (light > -0.2) c = P.mid;
            else c = P.lo;
            px(g, x, y, c);
        }
    }
}

function drawFlower(g: Ctx, x: number, y: number) {
    px(g, x - 1, y + 1, "#0a5a3a", 3, 1); // soft shadow on the pad
    px(g, x, y - 1, "#ffffff");
    px(g, x - 1, y, "#ffffff");
    px(g, x + 1, y, "#ffffff");
    px(g, x, y + 1, "#e6f4ee");
    px(g, x, y, "#f3e7a0");
    px(g, x - 1, y - 1, "#c9e6dc");
}

function drawMound(g: Ctx) {
    const tones = ["#0c4a38", "#0a3a33", "#0e5a3c"];
    for (let i = 0; i < 70; i++) {
        disc(g, 142 + rnd(i, 1, 80) * 56, 49 + rnd(i, 2, 80) * 13, 2 + rnd(i, 3, 80) * 3, tones[i % 3]);
    }
}

/* ------------------------------------------------------------------ */
/* reeds and blue flowers                                              */
/* ------------------------------------------------------------------ */

const REEDS = Array.from({ length: 190 }, (_, i) => {
    const x = 142 + Math.pow(rnd(i, 1, 70), 0.9) * 66;
    const base = 50 + rnd(i, 2, 70) * 13;
    const top = 19 + Math.abs(x - 170) * 0.32 + rnd(i, 3, 70) * 13;
    return {
        x,
        base,
        h: Math.round(base - top),
        lean: ((x - 170) / 40) * 1.6 + (rnd(i, 4, 70) - 0.5) * 0.8,
        ph: rnd(i, 5, 70) * Math.PI * 2,
        dark: rnd(i, 6, 70) > 0.55,
    };
});

const REED_LIGHT = ["#0c6a3e", "#18a653", "#34cf70", "#8cf5b2"];
const REED_DARK = ["#094a30", "#0f7a40", "#1fa85a", "#5fe090"];

const BLUE_FLOWERS: [number, number][] = [
    [158, 27], [168, 23], [167, 30], [179, 30], [186, 28], [178, 35],
    [158, 37], [190, 37], [150, 46], [197, 39], [205, 46], [164, 32],
];

function drawReeds(g: Ctx, t: number) {
    for (const b of REEDS) {
        const pal = b.dark ? REED_DARK : REED_LIGHT;
        for (let j = 0; j < b.h; j++) {
            const u = j / b.h;
            const sway = Math.sin(t * 1.1 + b.ph + u * 2) * u * u * 1.1;
            const x = b.x + b.lean * u * u * b.h * 0.15 + sway;
            px(g, x, b.base - j, pal[u < 0.3 ? 0 : u < 0.6 ? 1 : u < 0.85 ? 2 : 3]);
        }
    }
    for (const [x, y] of BLUE_FLOWERS) {
        const s = Math.round(Math.sin(t * 1.1 + x) * 0.5);
        px(g, x + s, y, "#2a62ee", 2, 2);
        px(g, x + s, y, "#5aa8ff");
        px(g, x + s + 1, y + 1, "#1c3fb0");
    }
}

/* ------------------------------------------------------------------ */
/* koi                                                                 */
/* ------------------------------------------------------------------ */

type Patch = { t0: number; t1: number; s0: number; s1: number; c: string };
type Koi = {
    head: [number, number];
    tail: [number, number];
    W: number; // half body width
    base: string;
    shade: string;
    edge: string;
    fin: string;
    finLight: string;
    eye: string;
    patches: Patch[];
    seed: number;
    phase: number;
    speed: number;
    amp: number;
};

const RED = "#e2464c";
const RED_DEEP = "#b72f3d";

const KOI: Koi[] = [
    {
        head: [68, 49], tail: [47, 62], W: 3.2,
        base: "#eef0f6", shade: "#d4dbe8", edge: "#a9b7d1", fin: "#8ea2c4", finLight: "#c3d0e6",
        eye: "#2a1a22", seed: 1, phase: 0, speed: 1.5, amp: 2.2,
        patches: [
            { t0: 0.03, t1: 0.2, s0: -0.75, s1: 0.75, c: RED },
            { t0: 0.26, t1: 0.46, s0: -0.9, s1: 0.35, c: RED },
            { t0: 0.3, t1: 0.38, s0: -0.5, s1: 0.0, c: RED_DEEP },
            { t0: 0.5, t1: 0.7, s0: -0.2, s1: 0.95, c: RED },
            { t0: 0.56, t1: 0.64, s0: 0.1, s1: 0.5, c: RED_DEEP },
        ],
    },
    {
        head: [60, 76], tail: [31, 84], W: 3.2,
        base: "#eef0f6", shade: "#d4dbe8", edge: "#a9b7d1", fin: "#8ea2c4", finLight: "#c3d0e6",
        eye: "#2a1a22", seed: 2, phase: 2.4, speed: 1.3, amp: 2.4,
        patches: [
            { t0: 0.05, t1: 0.22, s0: -0.7, s1: 0.7, c: "#e8505a" },
            { t0: 0.3, t1: 0.52, s0: -0.9, s1: 0.8, c: RED },
            { t0: 0.36, t1: 0.46, s0: -0.4, s1: 0.3, c: RED_DEEP },
            { t0: 0.58, t1: 0.78, s0: -0.6, s1: 0.6, c: RED },
        ],
    },
    {
        head: [39, 66], tail: [15, 58], W: 2.6,
        base: "#d99a1e", shade: "#b97a12", edge: "#a86a10", fin: "#c98a1c", finLight: "#e8b440",
        eye: "#2a1a10", seed: 3, phase: 4.1, speed: 1.7, amp: 2.8,
        patches: [
            { t0: 0.15, t1: 0.55, s0: -0.8, s1: 0.2, c: "#f0b83a" },
            { t0: 0.5, t1: 0.75, s0: -0.4, s1: 0.6, c: "#e9a82c" },
        ],
    },
];

const halfWidth = (u: number, W: number) =>
    u < 0.14 ? W * (0.5 + (0.5 * u) / 0.14)
        : u < 0.55 ? W
            : u < 0.8 ? W * (1 - ((u - 0.55) / 0.25) * 0.72)
                : W * (0.28 + ((u - 0.8) / 0.3) * 1.1);

function koiColor(k: Koi, u: number, s: number) {
    const as = Math.abs(s);
    if (u > 0.8) {
        if (as > 0.86) return k.edge;
        return Math.floor((s + 1) * 2.5 + u * 6) % 2 === 0 ? k.fin : k.finLight;
    }
    if (as > 0.82) return k.edge;
    const j = (rnd(Math.round(u * 70), Math.round(s * 5), k.seed) - 0.5) * 0.05;
    for (const p of k.patches) {
        if (u + j >= p.t0 && u + j <= p.t1 && s >= p.s0 && s <= p.s1) return p.c;
    }
    return as > 0.55 ? k.shade : k.base;
}

function drawKoi(g: Ctx, k: Koi, t: number) {
    const [hx, hy] = k.head;
    const dx = k.tail[0] - hx;
    const dy = k.tail[1] - hy;
    const L = Math.hypot(dx, dy);
    const ux = dx / L;
    const uy = dy / L;
    const nx = -uy;
    const ny = ux;
    const spine = (u: number): [number, number] => {
        const sway = Math.sin(t * k.speed + k.phase - u * 4.2) * k.amp * u * u;
        return [hx + ux * L * u + nx * sway, hy + uy * L * u + ny * sway];
    };

    // tail first, head last, so the head overlaps everything behind it
    for (let u = 1.1; u >= 0; u -= 0.01) {
        const [cx, cy] = spine(u);
        const r = halfWidth(u, k.W);
        const R = r + 0.4;
        for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
            for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
                const ox = x - cx;
                const oy = y - cy;
                if (ox * ox + oy * oy > R * R) continue;
                const s = Math.max(-1, Math.min(1, (ox * nx + oy * ny) / r));
                px(g, x, y, koiColor(k, u, s));
            }
        }
    }

    // pectoral fins
    const [fx, fy] = spine(0.3);
    for (const side of [-1, 1]) {
        const x = fx + nx * side * k.W * 1.05 + ux;
        const y = fy + ny * side * k.W * 1.05 + uy;
        px(g, x, y, k.finLight);
        px(g, x + ux * 1.5, y + uy * 1.5, k.fin);
    }

    // eyes
    const [ex, ey] = spine(0.13);
    px(g, ex + nx * k.W * 0.62, ey + ny * k.W * 0.62, k.eye);
    px(g, ex - nx * k.W * 0.62, ey - ny * k.W * 0.62, k.eye);
}

/* ------------------------------------------------------------------ */
/* component                                                           */
/* ------------------------------------------------------------------ */

export default function PixelKoiPond({ className }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

        const layer = (paint: (g: Ctx) => void) => {
            const c = document.createElement("canvas");
            c.width = POND_W * SCALE;
            c.height = POND_H * SCALE;
            const g = c.getContext("2d")!;
            g.imageSmoothingEnabled = false;
            g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
            paint(g);
            return c;
        };

        // behind the fish
        const back = layer((g) => {
            drawWater(g);
            drawVines(g);
            drawPetals(g);
        });

        // in front of the fish
        const front = layer((g) => {
            drawMound(g);
            const order: Tone[] = ["d", "m", "b"];
            for (const tone of order) for (const p of PADS) if (p[4] === tone) drawPad(g, p);
            for (const [x, y] of FLOWERS) drawFlower(g, x, y);
        });

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let reduceMotion = motion.matches;
        const onMotion = () => {
            reduceMotion = motion.matches;
        };
        motion.addEventListener("change", onMotion);

        let raf = 0;
        let last = performance.now();
        let clock = 0;
        let inView = false;
        let running = false;

        const loop = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            clock += dt;
            const t = reduceMotion ? 0.8 : clock;

            ctx.drawImage(back, 0, 0, POND_W, POND_H);
            for (const k of KOI) drawKoi(ctx, k, t);
            ctx.drawImage(front, 0, 0, POND_W, POND_H);
            drawReeds(ctx, t);

            if (running) raf = requestAnimationFrame(loop);
        };

        const sync = () => {
            const shouldRun = inView && !document.hidden;
            if (shouldRun === running) return;
            running = shouldRun;
            if (running) {
                last = performance.now();
                raf = requestAnimationFrame(loop);
            } else cancelAnimationFrame(raf);
        };

        const observer = new IntersectionObserver(([e]) => {
            inView = e.isIntersecting;
            sync();
        });
        observer.observe(canvas);
        document.addEventListener("visibilitychange", sync);

        // first frame immediately so there is never an empty canvas
        loop(performance.now());

        return () => {
            cancelAnimationFrame(raf);
            running = false;
            observer.disconnect();
            document.removeEventListener("visibilitychange", sync);
            motion.removeEventListener("change", onMotion);
        };
    }, []);

    return (
        <div className={cn("relative overflow-hidden rounded-2xl bg-[#030f1c]", className)}>
            <canvas
                ref={canvasRef}
                width={POND_W * SCALE}
                height={POND_H * SCALE}
                className="block h-auto w-full touch-manipulation [image-rendering:pixelated]"
                role="img"
                aria-label="Pixel art pond at night with three koi swimming among green lily pads, white flowers and tall reeds with blue blossoms."
            />
        </div>
    );
}