import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_POSE,
  PRODUCT_POSE,
  blendGaze,
  buildPhoneLinks,
  computeCaretGaze,
  computeCornerDockPose,
  computeCorporateFaceMode,
  computeEffectiveDockTarget,
  computeEyeOffsets,
  computeHeadTrackingDeltas,
  computeNodEnvelope,
  computeScrollMouseWeight,
  computeScrollProgress,
  computeWaveArmAngles,
  cycleIndex,
  easeInOutCubic,
  evaluateScrollPose,
  frameRateIndependentAlpha,
  getRailTopPercent,
  getServiceLedPalette,
  isQuoteFaceMode,
  parseRouteHash,
  remapRingUV,
} from './novaLogic';

test('easeInOutCubic matches endpoints and midpoint', () => {
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(-0.5), 0);
  assert.equal(easeInOutCubic(1.5), 1);
});

test('computeScrollProgress clamps between 0 and 2', () => {
  assert.equal(computeScrollProgress(0, 900), 0);
  assert.equal(computeScrollProgress(900, 900), 1);
  assert.equal(computeScrollProgress(1800, 900), 2);
  assert.equal(computeScrollProgress(2700, 900), 2);
  assert.equal(computeScrollProgress(-100, 900), 0);
});

test('evaluateScrollPose blends Intro to Product and holds for Reviews', () => {
  const intro = evaluateScrollPose(0, 1440);
  assert.deepEqual(intro, INTRO_POSE);

  const product = evaluateScrollPose(1, 1440);
  assert.deepEqual(product, PRODUCT_POSE);

  const reviews = evaluateScrollPose(2, 1440);
  assert.deepEqual(reviews, PRODUCT_POSE);

  const mobileIntro = evaluateScrollPose(0, 390);
  assert.ok(Math.abs(mobileIntro.camZ - INTRO_POSE.camZ * 1.25) < 1e-6);
});

test('isQuoteFaceMode switches strictly past 1.55', () => {
  assert.equal(isQuoteFaceMode(0), false);
  assert.equal(isQuoteFaceMode(1.55), false);
  assert.equal(isQuoteFaceMode(1.56), true);
  assert.equal(isQuoteFaceMode(2.0), true);
});

test('frameRateIndependentAlpha matches exact factor at 60fps', () => {
  const a60 = frameRateIndependentAlpha(0.08, 1 / 60);
  assert.ok(Math.abs(a60 - 0.08) < 1e-9);
  const a15 = frameRateIndependentAlpha(0.08, 1 / 15);
  assert.ok(a15 > a60 && a15 < 1);
});

test('remapRingUV maps outer frame coordinates to [0, 1]', () => {
  assert.deepEqual(remapRingUV(-0.75, -0.72, -0.75, 0.75, -0.72, 0.72), [0, 0]);
  assert.deepEqual(remapRingUV(0, 0, -0.75, 0.75, -0.72, 0.72), [0.5, 0.5]);
  assert.deepEqual(remapRingUV(0.75, 0.72, -0.75, 0.75, -0.72, 0.72), [1, 1]);
});

test('cycleIndex wraps forwards and backwards cleanly', () => {
  assert.equal(cycleIndex(0, -1, 3), 2);
  assert.equal(cycleIndex(2, 1, 3), 0);
  assert.equal(cycleIndex(1, 1, 3), 2);
});

test('getRailTopPercent returns exact section rail percentages', () => {
  assert.equal(getRailTopPercent(0), 0);
  assert.equal(getRailTopPercent(1), 31);
  assert.equal(getRailTopPercent(2), 62);
});

test('computeCaretGaze normalizes caret coordinates across viewport', () => {
  const left = computeCaretGaze(360, 720, 1440, 900);
  assert.ok(Math.abs(left.x - -0.5) < 1e-6);
  assert.ok(Math.abs(left.y - 0.6) < 1e-6);

  const right = computeCaretGaze(1080, 720, 1440, 900);
  assert.ok(Math.abs(right.x - 0.5) < 1e-6);
});

test('blendGaze interpolates between mouse pointer and text gaze', () => {
  const p = {x: 0.8, y: -0.4};
  const t = {x: -0.6, y: 0.7};
  assert.deepEqual(blendGaze(p, t, 0), p);
  assert.deepEqual(blendGaze(p, t, 1), t);
  const mid = blendGaze(p, t, 0.5);
  assert.ok(Math.abs(mid.x - 0.1) < 1e-6);
  assert.ok(Math.abs(mid.y - 0.15) < 1e-6);
});

test('computeEyeOffsets and computeHeadTrackingDeltas scale sensitively and clamp', () => {
  const leftEye = computeEyeOffsets(-1, 0.5);
  assert.equal(leftEye.dx, -64);
  assert.equal(leftEye.dy, 24);

  const head = computeHeadTrackingDeltas(1, 0.5);
  assert.equal(head.yaw, 0.82);
  assert.equal(head.pitch, 0.2);
  assert.equal(head.roll, -0.14);
});

test('computeScrollMouseWeight keeps mouse disabled on Intro and enables on scroll down', () => {
  assert.equal(computeScrollMouseWeight(0), 0);
  assert.equal(computeScrollMouseWeight(0.15), 0);
  const mid = computeScrollMouseWeight(0.425);
  assert.ok(mid > 0.4 && mid < 0.6);
  assert.equal(computeScrollMouseWeight(0.7), 1);
  assert.equal(computeScrollMouseWeight(1.0), 1);
  assert.equal(computeScrollMouseWeight(2.0), 1);
});

test('computeCorporateFaceMode handles Intro/Solutions eyes, Reviews quote, and CTA smile', () => {
  assert.equal(computeCorporateFaceMode(0, false), 'eyes');
  assert.equal(computeCorporateFaceMode(1.0, false), 'eyes');
  assert.equal(computeCorporateFaceMode(1.8, false), 'quote');
  assert.equal(computeCorporateFaceMode(0, true), 'smile');
  assert.equal(computeCorporateFaceMode(1.8, true), 'smile');
});

test('computeNodEnvelope pulses smoothly and returns to 0 outside duration', () => {
  assert.equal(computeNodEnvelope(-0.1), 0);
  assert.equal(computeNodEnvelope(0), 0);
  const peak = computeNodEnvelope(0.2);
  assert.ok(peak > 0.05 && peak < 0.15);
  assert.equal(computeNodEnvelope(0.6), 0);
});

test('getServiceLedPalette wraps cleanly across all service indices', () => {
  const p0 = getServiceLedPalette(0);
  const p10 = getServiceLedPalette(10);
  assert.deepEqual(p0, p10);
  assert.equal(p0.length, 3);
});

test('computeCornerDockPose keeps robot centered on Intro and docks to bottom-right on scroll', () => {
  const intro = computeCornerDockPose(0, 1440, 900);
  assert.equal(intro.dockBlend, 0);
  assert.equal(intro.x, 0);
  assert.equal(intro.y, 0);
  assert.equal(intro.scale, 1);

  const docked = computeCornerDockPose(1, 1440, 900);
  assert.equal(docked.dockBlend, 1);
  assert.ok(docked.x > 3.2 && docked.x < 4.4);
  assert.ok(docked.y < -1.2 && docked.y > -2.0);
  assert.equal(docked.scale, 0.52);
  assert.ok(docked.pedestalY < -5.0);

  const mobileDocked = computeCornerDockPose(1, 390, 844);
  assert.equal(mobileDocked.scale, 0.35);
  assert.ok(mobileDocked.x > 0.8 && mobileDocked.x < 1.5);
});

test('computeWaveArmAngles stays idle at waveBlend=0 and raises & waves at waveBlend=1', () => {
  const idle = computeWaveArmAngles(1.2, 0, 0.05, -0.35);
  assert.equal(idle.shoulderZ, -0.16);
  assert.equal(idle.shoulderX, 0.05);
  assert.equal(idle.forearmZ, 0);

  const waving = computeWaveArmAngles(Math.PI / (2 * 9.5), 1, 0, -0.35);
  assert.ok(waving.shoulderZ < -2.3);
  assert.ok(waving.forearmZ > 0.35);
});

test('parseRouteHash resolves all corporate pages and defaults unknown routes to home', () => {
  assert.equal(parseRouteHash(''), 'home');
  assert.equal(parseRouteHash('#/'), 'home');
  assert.equal(parseRouteHash('#/trang-chu'), 'home');
  assert.equal(parseRouteHash('#/gioi-thieu'), 'gioi-thieu');
  assert.equal(parseRouteHash('#/dich-vu'), 'dich-vu');
  assert.equal(parseRouteHash('#/tin-tuc'), 'tin-tuc');
  assert.equal(parseRouteHash('#/lien-he?nhu-cau=ai'), 'lien-he');
  assert.equal(parseRouteHash('#/chinh-sach-bao-mat'), 'chinh-sach-bao-mat');
  assert.equal(parseRouteHash('#/khong-ton-tai'), 'home');
});

test('computeEffectiveDockTarget keeps robot docked on all subpages and scroll-driven on home', () => {
  assert.equal(computeEffectiveDockTarget('home', 0), 0);
  assert.equal(computeEffectiveDockTarget('home', 0.5), 0.5);
  assert.equal(computeEffectiveDockTarget('home', 1.4), 1);
  assert.equal(computeEffectiveDockTarget('gioi-thieu', 0), 1);
  assert.equal(computeEffectiveDockTarget('dich-vu', 0), 1);
  assert.equal(computeEffectiveDockTarget('tin-tuc', 0), 1);
  assert.equal(computeEffectiveDockTarget('lien-he', 0), 1);
  assert.equal(computeEffectiveDockTarget('chinh-sach-bao-mat', 0), 1);
});

test('buildPhoneLinks builds unified tel, Zalo, and E.164 WhatsApp links for 0347775677', () => {
  const links = buildPhoneLinks('0347 775 677');
  assert.equal(links.telHref, 'tel:0347775677');
  assert.equal(links.zaloHref, 'https://zalo.me/0347775677');
  assert.equal(links.whatsappHref, 'https://wa.me/84347775677');
});


