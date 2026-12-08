/**
 * Pure state and interpolation utilities mirroring the math used by the
 * standalone Nova Agent landing page in index.html.
 */

export interface CameraPose {
  camZ: number;
  camY: number;
  lookY: number;
  bodyYaw: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
}

export const INTRO_POSE: CameraPose = {
  camZ: 11.6,
  camY: 1.1,
  lookY: 0.55,
  bodyYaw: -0.42,
  headYaw: -0.6,
  headPitch: 0.16,
  headRoll: 0.22,
};

export const PRODUCT_POSE: CameraPose = {
  camZ: 6.9,
  camY: 1.95,
  lookY: 1.72,
  bodyYaw: -0.2,
  headYaw: -0.06,
  headPitch: 0.04,
  headRoll: 0,
};

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return (1 - t) * a + t * b;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Converts a 60fps per-frame smoothing factor (e.g. 0.08 or 0.06)
 * into a frame-rate-independent alpha for arbitrary delta time.
 */
export function frameRateIndependentAlpha(factorAt60Fps: number, dtSeconds: number): number {
  const clampedDt = clamp(dtSeconds, 0, 0.25);
  return 1 - Math.pow(1 - factorAt60Fps, clampedDt * 60);
}

/**
 * Computes scroll progress p = clamp(scrollY / innerHeight, 0, 2).
 */
export function computeScrollProgress(scrollY: number, innerHeight: number): number {
  if (innerHeight <= 0) return 0;
  return clamp(scrollY / innerHeight, 0, 2);
}

/**
 * Blends Intro -> Product -> Reviews camera and robot pose from smoothed scroll progress p in [0, 2].
 * Reviews shares the Product close-up pose. On viewports < 900px, camera z is multiplied by 1.25.
 */
export function evaluateScrollPose(smoothedP: number, viewportWidth: number): CameraPose {
  const blend = easeInOutCubic(clamp(smoothedP, 0, 1));
  const zScale = viewportWidth < 900 ? 1.25 : 1;
  return {
    camZ: lerp(INTRO_POSE.camZ, PRODUCT_POSE.camZ, blend) * zScale,
    camY: lerp(INTRO_POSE.camY, PRODUCT_POSE.camY, blend),
    lookY: lerp(INTRO_POSE.lookY, PRODUCT_POSE.lookY, blend),
    bodyYaw: lerp(INTRO_POSE.bodyYaw, PRODUCT_POSE.bodyYaw, blend),
    headYaw: lerp(INTRO_POSE.headYaw, PRODUCT_POSE.headYaw, blend),
    headPitch: lerp(INTRO_POSE.headPitch, PRODUCT_POSE.headPitch, blend),
    headRoll: lerp(INTRO_POSE.headRoll, PRODUCT_POSE.headRoll, blend),
  };
}

/**
 * Returns true when the face canvas should switch from eyes to quote mode.
 */
export function isQuoteFaceMode(smoothedP: number): boolean {
  return smoothedP > 1.55;
}

/**
 * Remaps extruded ring vertex (x, y) coordinates into normalized [0, 1] UVs
 * across the ring's outer bounds so the conic gradient wraps around the face frame.
 */
export function remapRingUV(
  x: number,
  y: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
): [number, number] {
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  return [(x - minX) / spanX, (y - minY) / spanY];
}

/**
 * Advances review index cyclically by delta (+1 or -1).
 */
export function cycleIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return ((current + delta) % length + length) % length;
}

/**
 * Rail percentage positions for INTRO (0%), PRODUCT (31%), REVIEWS (62%).
 */
export function getRailTopPercent(sectionIndex: 0 | 1 | 2): number {
  const stops: Record<0 | 1 | 2, number> = {0: 0, 1: 31, 2: 62};
  return stops[sectionIndex];
}

export interface GazeTarget {
  x: number;
  y: number;
}

/**
 * Computes normalized [-1, 1] gaze coordinates from a live caret position on screen.
 */
export function computeCaretGaze(
  caretClientX: number,
  caretClientY: number,
  viewportWidth: number,
  viewportHeight: number,
): GazeTarget {
  const w = Math.max(1, viewportWidth);
  const h = Math.max(1, viewportHeight);
  return {
    x: clamp((caretClientX / w) * 2 - 1, -1, 1),
    y: clamp((caretClientY / h) * 2 - 1, -1, 1),
  };
}

/**
 * Blends mouse pointer gaze with live headline typing gaze based on pointer recency.
 */
export function blendGaze(
  pointer: GazeTarget,
  textGaze: GazeTarget,
  textWatchWeight: number,
): GazeTarget {
  const w = clamp(textWatchWeight, 0, 1);
  return {
    x: lerp(pointer.x, textGaze.x, w),
    y: lerp(pointer.y, textGaze.y, w),
  };
}

/**
 * Maps normalized gaze [-1, 1] into pixel offsets for the two glowing eyes on the 512px face canvas.
 */
export function computeEyeOffsets(gazeX: number, gazeY: number): {dx: number; dy: number} {
  return {
    dx: clamp(gazeX * 64, -72, 72),
    dy: clamp(gazeY * 48, -54, 58),
  };
}

/**
 * Computes responsive head yaw/pitch/roll deltas for high-sensitivity pointer & text tracking.
 */
export function computeHeadTrackingDeltas(
  gazeX: number,
  gazeY: number,
): {yaw: number; pitch: number; roll: number} {
  return {
    yaw: clamp(gazeX * 0.82, -0.88, 0.88),
    pitch: clamp(gazeY * 0.40, -0.45, 0.45),
    roll: clamp(-gazeX * 0.14, -0.18, 0.18),
  };
}

/**
 * Returns 0 on the Intro screen (robot watches the typed headline only)
 * and smoothly ramps to 1 as the user scrolls down into Solutions/Partners.
 */
export function computeScrollMouseWeight(smoothedP: number): number {
  return easeInOutCubic(clamp((smoothedP - 0.15) / 0.55, 0, 1));
}

export type RobotFaceMode = 'eyes' | 'smile' | 'quote';

/**
 * Determines the 4-stage corporate robot face expression:
 * - Stage 4 (CTA hover / consultation modal active): warm welcoming 'smile' (^ ^)
 * - Stage 3 (Partner reviews, smoothedP > 1.55): editorial quote mark 'quote'
 * - Stage 1 & 2 (Intro / Solutions): attentive glowing 'eyes'
 */
export function computeCorporateFaceMode(
  smoothedP: number,
  ctaSmiling: boolean,
): RobotFaceMode {
  if (ctaSmiling) return 'smile';
  return isQuoteFaceMode(smoothedP) ? 'quote' : 'eyes';
}

/**
 * Computes a smooth damped single-nod pitch offset (radians) given elapsed time since trigger.
 */
export function computeNodEnvelope(elapsedSeconds: number, durationSeconds = 0.55): number {
  if (elapsedSeconds < 0 || elapsedSeconds >= durationSeconds) return 0;
  const u = elapsedSeconds / durationSeconds;
  return Math.sin(u * Math.PI) * Math.exp(-u * 1.4) * 0.14;
}

export const SERVICE_LED_PALETTES: readonly [number, number, number][] = [
  [0x38bdf8, 0x2563eb, 0x0d9488],
  [0x60a5fa, 0x1d4ed8, 0x0ea5e9],
  [0x22d3ee, 0x0284c7, 0x2563eb],
  [0x2dd4bf, 0x0d9488, 0x0284c7],
  [0x38bdf8, 0x0891b2, 0x1d4ed8],
  [0x818cf8, 0x4f46e5, 0x2563eb],
  [0x60a5fa, 0x3b82f6, 0x14b8a6],
  [0x5eead4, 0x14b8a6, 0x0284c7],
  [0x34d399, 0x059669, 0x0ea5e9],
  [0x38bdf8, 0x2563eb, 0x0d9488],
];

export function getServiceLedPalette(serviceIndex: number): [number, number, number] {
  const len = SERVICE_LED_PALETTES.length;
  const idx = ((serviceIndex % len) + len) % len;
  return [...SERVICE_LED_PALETTES[idx]] as [number, number, number];
}

export interface CornerDockTransform {
  dockBlend: number;
  x: number;
  y: number;
  scale: number;
  pedestalY: number;
  bodyYaw: number;
}

/**
 * Computes the robot's smooth glide from center stage (Intro, p = 0)
 * down into the bottom-right corner (Solutions & Partners, p >= 1),
 * adapting dynamically to viewport aspect ratio so center content stays clear.
 */
export function computeCornerDockPose(
  smoothedP: number,
  viewportWidth: number,
  viewportHeight: number,
  camZ = 11.6,
  fovDeg = 30,
): CornerDockTransform {
  const dockBlend = easeInOutCubic(clamp(smoothedP, 0, 1));
  const isMobile = viewportWidth < 900;
  const aspect = Math.max(0.35, viewportWidth / Math.max(1, viewportHeight));
  const effCamZ = camZ * (isMobile ? 1.25 : 1);
  const halfH = Math.tan(((fovDeg * 0.5) * Math.PI) / 180) * effCamZ;
  const halfW = halfH * aspect;

  const targetX = isMobile ? halfW * 0.58 : halfW * 0.77;
  const targetY = isMobile ? -halfH * 0.62 : -halfH * 0.50;
  const targetScale = isMobile ? 0.35 : 0.52;
  const targetBodyYaw = -0.36;

  return {
    dockBlend,
    x: lerp(0, targetX, dockBlend),
    y: lerp(0, targetY, dockBlend),
    scale: lerp(1, targetScale, dockBlend),
    pedestalY: lerp(-2.22, -5.6, dockBlend),
    bodyYaw: lerp(-0.06, targetBodyYaw, dockBlend),
  };
}

export interface WaveArmAngles {
  shoulderZ: number;
  shoulderX: number;
  forearmZ: number;
  forearmX: number;
}

/**
 * Computes smooth raised-arm waving angles for the robot's right arm (side = -1, viewer's left)
 * when hovered in its docked corner position.
 */
export function computeWaveArmAngles(
  elapsedSeconds: number,
  waveBlend: number,
  idleShoulderX = 0,
  idleForearmX = -0.35,
): WaveArmAngles {
  const w = clamp(waveBlend, 0, 1);
  const waveOsc = Math.sin(elapsedSeconds * 9.5);
  return {
    shoulderZ: lerp(-0.16, -2.38, w),
    shoulderX: lerp(idleShoulderX, -0.32, w),
    forearmZ: w === 0 ? 0 : waveOsc * 0.42 * w,
    forearmX: lerp(idleForearmX, -0.22, w),
  };
}

export type PageId =
  | 'home'
  | 'gioi-thieu'
  | 'dich-vu'
  | 'tin-tuc'
  | 'lien-he'
  | 'chinh-sach-bao-mat';

const VALID_PAGES = new Set<PageId>([
  'home',
  'gioi-thieu',
  'dich-vu',
  'tin-tuc',
  'lien-he',
  'chinh-sach-bao-mat',
]);

/**
 * Parses URL hash routes like "#/dich-vu" or "#lien-he" into a canonical PageId.
 */
export function parseRouteHash(hash: string): PageId {
  const cleaned = String(hash || '')
    .replace(/^#\/?/, '')
    .split('?')[0]
    .trim()
    .toLowerCase();
  if (!cleaned || cleaned === 'trang-chu' || cleaned === 'intro') return 'home';
  if (VALID_PAGES.has(cleaned as PageId)) return cleaned as PageId;
  return 'home';
}

/**
 * Returns the target dock progress [0, 1] for the 3D robot:
 * - On subpages, the robot always stays docked in the bottom-right corner (1).
 * - On home, it glides smoothly from center pedestal (0) to corner (1) on scroll.
 */
export function computeEffectiveDockTarget(pageId: PageId, scrollProgress: number): number {
  if (pageId !== 'home') return 1;
  return clamp(scrollProgress, 0, 1);
}

export interface ContactActionLinks {
  telHref: string;
  zaloHref: string;
  whatsappHref: string;
}

/**
 * Builds unified tel:, Zalo, and WhatsApp links from a single Vietnamese phone number.
 */
export function buildPhoneLinks(rawPhone: string): ContactActionLinks {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  const intlDigits = digits.startsWith('0') ? `84${digits.slice(1)}` : digits;
  return {
    telHref: `tel:${digits}`,
    zaloHref: `https://zalo.me/${digits}`,
    whatsappHref: `https://wa.me/${intlDigits}`,
  };
}


