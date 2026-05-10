import { useEffect, type RefObject } from 'react';
import type { Landmark } from '../lib/analyze';

// Skeletal connections from MediaPipe Hands.
const CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

type Pt = { x: number; y: number };

const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const norm = (v: Pt): Pt => {
  const m = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / m, y: v.y / m };
};

// Rotate a 2D vector by `rad`. Positive = clockwise in screen coords
// (because the y-axis points down in canvas space).
const rotate = (v: Pt, rad: number): Pt => {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
};
const deg = (d: number) => (d * Math.PI) / 180;

// ── Tweak knobs ──
// Positive = clockwise on screen. Adjust in 5° increments while watching the
// preview; flip the sign if your hand orientation lands on the opposite side.
const LOWER_TILT_DEG = 30;
const UPPER_TILT_DEG = 10;
// Both sticks share this length so they look like the parallel pair they are
// in the real world. Length scales with `wrist→middle MCP` (handScale), so the
// sticks foreshorten when the user moves closer to / further from the camera.
const STICK_LEN_FACTOR = 1.5;
// Stick is split tail (held) / head (eating tip) around its anchor point.
const STICK_HEAD_FRAC = 0.88;
const STICK_TAIL_FRAC = 0.12;

type Props = {
  landmarks: Landmark[] | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  showSkeleton?: boolean;
};

export default function HandOverlay({
  landmarks,
  videoRef,
  canvasRef,
  showSkeleton = true,
}: Props) {
  useEffect(() => {
    const cv = canvasRef.current;
    const v = videoRef.current;
    if (!cv || !v) return;
    const w = v.videoWidth || cv.clientWidth || 1280;
    const h = v.videoHeight || cv.clientHeight || 720;
    if (cv.width !== w) cv.width = w;
    if (cv.height !== h) cv.height = h;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!landmarks) return;

    const px = (p: Pt) => ({ x: p.x * cv.width, y: p.y * cv.height });

    // ---- 1. Subtle skeleton underneath ----
    if (showSkeleton) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = '#fafaf7';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      for (const [a, b] of CONNECTIONS) {
        const p = px(landmarks[a]);
        const q = px(landmarks[b]);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
      ctx.fillStyle = '#fafaf7';
      for (let i = 0; i < landmarks.length; i++) {
        const p = px(landmarks[i]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // ---- 2. Compute virtual chopsticks ----
    // Each stick has a pivot (where the hand grips it) and a base direction
    // derived from two landmarks. The direction is then rotated by a small
    // tilt offset and normalized; both sticks are drawn at the same length
    // (handScale × STICK_LEN_FACTOR) so they read like a parallel pair of
    // physical chopsticks regardless of how foreshortened the underlying
    // landmark spans happen to be.
    const handScale = dist(landmarks[0], landmarks[9]);
    const stickLen = handScale * STICK_LEN_FACTOR;
    const fwdLen = stickLen * STICK_HEAD_FRAC;
    const backLen = stickLen * STICK_TAIL_FRAC;

    // Lower stick (anchor): rests in the thumb web and over the ring finger.
    const webPoint = mid(landmarks[1], landmarks[5]);
    const ringRest = landmarks[14];
    const lowerDir = norm(rotate(sub(ringRest, webPoint), deg(LOWER_TILT_DEG)));
    const lowerHead: Pt = {
      x: webPoint.x + lowerDir.x * fwdLen,
      y: webPoint.y + lowerDir.y * fwdLen,
    };
    const lowerTail: Pt = {
      x: webPoint.x - lowerDir.x * backLen,
      y: webPoint.y - lowerDir.y * backLen,
    };

    // Upper stick (movable): pivots at the thumb tip. Its tip lerps between
    // the lower stick's tip (when fingers are curled / closed grip) and a
    // "natural" position derived from the index+middle fingertips (when
    // fingers extend / open grip). This guarantees the tips meet exactly at
    // openness=0 and lift apart smoothly as the user opens.
    const thumbTip = landmarks[4];
    const fingerPad = mid(landmarks[8], landmarks[12]);
    const ext = (a: number, b: number, c: number, d: number) => {
      const straight = dist(landmarks[a], landmarks[d]);
      const path =
        dist(landmarks[a], landmarks[b]) +
        dist(landmarks[b], landmarks[c]) +
        dist(landmarks[c], landmarks[d]);
      return straight / Math.max(path, 1e-6);
    };
    const idxExt = ext(5, 6, 7, 8);
    const midExt = ext(9, 10, 11, 12);
    // Map [0.7, 0.95] avg-extension → [0, 1] openness. Curled fingers fall
    // below 0.7 (clamped to 0 = closed); fully extended sit near 0.97.
    const rawOpen = ((idxExt + midExt) / 2 - 0.7) / 0.25;
    const openness = Math.max(0, Math.min(1, rawOpen));

    const openDir = norm(rotate(sub(fingerPad, thumbTip), deg(UPPER_TILT_DEG)));
    const openTip: Pt = {
      x: thumbTip.x + openDir.x * fwdLen,
      y: thumbTip.y + openDir.y * fwdLen,
    };
    // Tip blend: closed → coincides with lower tip; open → natural.
    const upperHead: Pt = {
      x: lowerHead.x * (1 - openness) + openTip.x * openness,
      y: lowerHead.y * (1 - openness) + openTip.y * openness,
    };
    const upperDir = norm(sub(upperHead, thumbTip));
    const upperTail: Pt = {
      x: thumbTip.x - upperDir.x * backLen,
      y: thumbTip.y - upperDir.y * backLen,
    };

    // ---- 3. How well do the tips align? Used to color the sticks. ----
    // Compare directions of the two sticks. Closer to parallel = better grip.
    const lowerDx = lowerHead.x - lowerTail.x;
    const lowerDy = lowerHead.y - lowerTail.y;
    const upperDx = upperHead.x - upperTail.x;
    const upperDy = upperHead.y - upperTail.y;
    const lowerLen = Math.hypot(lowerDx, lowerDy) || 1;
    const upperLen = Math.hypot(upperDx, upperDy) || 1;
    const cos =
      (lowerDx * upperDx + lowerDy * upperDy) / (lowerLen * upperLen);
    const aligned = Math.max(0, Math.min(1, (cos - 0.6) / 0.4)); // 0..1

    // Tip gap normalized by hand scale → "openness".
    const handScaleNorm = dist(landmarks[0], landmarks[9]);
    const tipGap = dist(lowerHead, upperHead) / Math.max(handScaleNorm, 1e-6);

    // ---- 4. Draw sticks ----
    drawStick(ctx, px(lowerTail), px(lowerHead), {
      thickness: 11,
      tone: 0.95,
      label: 'A',
    });
    drawStick(ctx, px(upperTail), px(upperHead), {
      thickness: 11,
      tone: 0.6 + 0.4 * aligned,
      label: 'B',
    });

    // Tip indicator: ring around upper stick tip, bigger when "open".
    const lh = px(lowerHead);
    const uh = px(upperHead);
    const tipRadius = 6 + Math.min(28, tipGap * 12);
    ctx.save();
    ctx.strokeStyle = '#fafaf7';
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(uh.x, uh.y, tipRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Highlight the meeting tips
    ctx.save();
    ctx.fillStyle = '#0a0a0a';
    ctx.strokeStyle = '#fafaf7';
    ctx.lineWidth = 2;
    for (const t of [lh, uh]) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }, [landmarks, canvasRef, videoRef, showSkeleton]);

  return null;
}

// Draws a tapered chopstick from `tail` (thicker, near the hand) to `head`
// (thinner, the eating tip). `tone` ∈ [0,1] sets opacity.
function drawStick(
  ctx: CanvasRenderingContext2D,
  tail: { x: number; y: number },
  head: { x: number; y: number },
  opts: { thickness: number; tone: number; label: string },
) {
  const { thickness, tone } = opts;
  const dx = head.x - tail.x;
  const dy = head.y - tail.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len; // perpendicular unit
  const ny = dx / len;
  const halfTail = thickness / 2;
  const halfHead = thickness / 4;

  // Body: trapezoid (thicker at tail, thinner at head).
  const path = new Path2D();
  path.moveTo(tail.x + nx * halfTail, tail.y + ny * halfTail);
  path.lineTo(head.x + nx * halfHead, head.y + ny * halfHead);
  path.lineTo(head.x - nx * halfHead, head.y - ny * halfHead);
  path.lineTo(tail.x - nx * halfTail, tail.y - ny * halfTail);
  path.closePath();

  ctx.save();
  // White outline so it stays visible on busy webcam backgrounds.
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = `rgba(250, 250, 247, ${0.85 * tone})`;
  ctx.stroke(path);
  ctx.fillStyle = `rgba(10, 10, 10, ${0.92 * tone})`;
  ctx.fill(path);
  ctx.restore();
}
