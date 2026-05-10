// Heuristic chopstick-grip analysis from a single MediaPipe hand
// (21 landmarks, normalized image coordinates).
//
// MediaPipe Hands landmark order:
//  0  WRIST
//  1-4   THUMB:  CMC, MCP, IP, TIP
//  5-8   INDEX:  MCP, PIP, DIP, TIP
//  9-12  MIDDLE: MCP, PIP, DIP, TIP
// 13-16  RING:   MCP, PIP, DIP, TIP
// 17-20  PINKY:  MCP, PIP, DIP, TIP

export type Landmark = { x: number; y: number; z: number };

export type CheckId =
  | 'indexExtended'
  | 'middleAligned'
  | 'ringPinkyCurled'
  | 'thumbAnchor'
  | 'handStable';

export type CheckResult = { id: CheckId; ok: boolean; value: number };

export type Analysis = {
  checks: CheckResult[];
  score: number;
};

// Distance in normalized image space.
const dist = (a: Landmark, b: Landmark) =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z || 0);

// Hand scale = wrist → middle MCP, used to make ratios scale-invariant.
const handScale = (lm: Landmark[]) => Math.max(dist(lm[0], lm[9]), 1e-6);

// Curl ratio for a finger: 0 = fully curled, 1 = fully extended.
// Compares straight-line MCP→TIP vs the polyline length through PIP+DIP.
const fingerExtension = (
  lm: Landmark[],
  mcp: number,
  pip: number,
  dip: number,
  tip: number,
) => {
  const straight = dist(lm[mcp], lm[tip]);
  const polyline =
    dist(lm[mcp], lm[pip]) + dist(lm[pip], lm[dip]) + dist(lm[dip], lm[tip]);
  return straight / Math.max(polyline, 1e-6);
};

const indexExtension = (lm: Landmark[]) => fingerExtension(lm, 5, 6, 7, 8);
const middleExtension = (lm: Landmark[]) => fingerExtension(lm, 9, 10, 11, 12);
const ringExtension = (lm: Landmark[]) => fingerExtension(lm, 13, 14, 15, 16);
const pinkyExtension = (lm: Landmark[]) => fingerExtension(lm, 17, 18, 19, 20);

// Distance between index and middle fingertips, normalized by hand scale.
const indexMiddleGap = (lm: Landmark[]) => dist(lm[8], lm[12]) / handScale(lm);

// Thumb-tip to index-MCP distance, normalized.
// When the thumb is anchoring the lower stick, the tip sits near the index MCP.
const thumbAnchorRatio = (lm: Landmark[]) =>
  dist(lm[4], lm[5]) / handScale(lm);

// Stability ring buffer of recent wrist positions.
export class Stability {
  private buf: { x: number; y: number; t: number }[] = [];
  private cap = 30;
  push(p: Landmark) {
    this.buf.push({ x: p.x, y: p.y, t: performance.now() });
    if (this.buf.length > this.cap) this.buf.shift();
  }
  reset() {
    this.buf = [];
  }
  // Mean displacement per sample, lower = steadier.
  jitter(): number {
    if (this.buf.length < 5) return 0;
    let sum = 0;
    for (let i = 1; i < this.buf.length; i++) {
      const a = this.buf[i - 1];
      const b = this.buf[i];
      sum += Math.hypot(a.x - b.x, a.y - b.y);
    }
    return sum / (this.buf.length - 1);
  }
}

export type AnalyzeOptions = {
  stability?: Stability;
};

// Pull a check definition into one place; tweak thresholds here.
const THRESH = {
  // Index should be mostly extended (not fully straight, but uncurled).
  indexExtMin: 0.78,
  // Middle should be partially extended too (it supports the upper stick).
  middleExtMin: 0.7,
  // Ring + pinky should be curled in (rest for the lower stick).
  ringExtMax: 0.78,
  pinkyExtMax: 0.82,
  // Index–middle fingertip gap stays in a moderate band.
  indexMiddleGapMin: 0.18,
  indexMiddleGapMax: 0.7,
  // Thumb tip near (but not on top of) the index MCP — anchoring with the pad.
  thumbAnchorMin: 0.35,
  thumbAnchorMax: 0.95,
  // Wrist jitter (normalized image units per sample).
  jitterMax: 0.012,
};

export function analyze(lm: Landmark[], opts: AnalyzeOptions = {}): Analysis {
  const idxExt = indexExtension(lm);
  const midExt = middleExtension(lm);
  const ringExt = ringExtension(lm);
  const pinkyExt = pinkyExtension(lm);
  const gap = indexMiddleGap(lm);
  const thumb = thumbAnchorRatio(lm);

  const indexExtended = idxExt >= THRESH.indexExtMin;
  const middleAligned =
    midExt >= THRESH.middleExtMin &&
    gap >= THRESH.indexMiddleGapMin &&
    gap <= THRESH.indexMiddleGapMax;
  const ringPinkyCurled =
    ringExt <= THRESH.ringExtMax && pinkyExt <= THRESH.pinkyExtMax;
  const thumbAnchor =
    thumb >= THRESH.thumbAnchorMin && thumb <= THRESH.thumbAnchorMax;

  let handStable = true;
  let jitter = 0;
  if (opts.stability) {
    opts.stability.push(lm[0]);
    jitter = opts.stability.jitter();
    handStable = jitter <= THRESH.jitterMax;
  }

  const checks: CheckResult[] = [
    { id: 'indexExtended', ok: indexExtended, value: idxExt },
    { id: 'middleAligned', ok: middleAligned, value: gap },
    { id: 'ringPinkyCurled', ok: ringPinkyCurled, value: (ringExt + pinkyExt) / 2 },
    { id: 'thumbAnchor', ok: thumbAnchor, value: thumb },
    { id: 'handStable', ok: handStable, value: jitter },
  ];
  const score = Math.round(
    (checks.filter((c) => c.ok).length / checks.length) * 100,
  );
  return { checks, score };
}

export const CHECK_IDS: CheckId[] = [
  'indexExtended',
  'middleAligned',
  'ringPinkyCurled',
  'thumbAnchor',
  'handStable',
];
