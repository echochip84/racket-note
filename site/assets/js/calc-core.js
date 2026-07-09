/*
 * 계산 로직 — DOM과 분리된 순수 함수(functional-site-builder 스킬 03-implementation.md 5.6).
 */
'use strict';

const R = (typeof RATES !== 'undefined') ? RATES : require('./rates.js').RATES;

/** 부동소수점 안전 반올림 */
function round(v, digits) {
  const f = Math.pow(10, digits || 0);
  return Math.round(Math.round(v * f * 1000) / 1000) / f;
}

/* ────────────────────── 1. 스트링 텐션 추천 ────────────────────── */
/**
 * @param {'poly'|'synthetic'|'multi'|'natural'} material
 * @param {'beginner'|'intermediate'|'advanced'} level
 * @param {'power'|'balanced'|'control'} style
 * @param {boolean} armConcern 팔꿈치·손목 부담 우려 여부
 */
function estimateStringTension(material, level, style, armConcern) {
  const T = R.tension;
  const base = T.baseByMaterial[material];
  if (!base) throw new RangeError('invalid material: ' + material);
  if (!(level in T.levelAdjust)) throw new RangeError('invalid level: ' + level);
  if (!(style in T.styleAdjust)) throw new RangeError('invalid style: ' + style);

  const adjust = T.levelAdjust[level] + T.styleAdjust[style] + (armConcern ? T.armConcernAdjust : 0);
  let minKg = base.min + adjust;
  let maxKg = base.max + adjust;
  minKg = Math.min(Math.max(minKg, T.clampMin), T.clampMax);
  maxKg = Math.min(Math.max(maxKg, T.clampMin), T.clampMax);
  if (maxKg < minKg) maxKg = minKg;

  return {
    minKg: round(minKg, 1),
    maxKg: round(maxKg, 1),
    minLbs: round(minKg * T.kgToLbs, 0),
    maxLbs: round(maxKg * T.kgToLbs, 0),
  };
}

/* ────────────────────── 2. 스트링 교체 주기 ────────────────────── */
/**
 * @param {'poly'|'synthetic'|'multi'|'natural'} material
 * @param {number} sessionsPerWeek 주당 플레이 횟수
 * @param {number} hoursPerSession 1회 평균 플레이 시간(시간)
 * @param {'light'|'normal'|'heavy'} intensity 스윙 강도·스핀 사용량
 * @returns {{hoursBasedDays:number, calendarCapDays:number, estimatedDays:number, weeklyHours:number}}
 */
function estimateStringLife(material, sessionsPerWeek, hoursPerSession, intensity) {
  const S = R.stringLife;
  const baseHours = S.baseHoursByMaterial[material];
  if (!baseHours) throw new RangeError('invalid material: ' + material);
  if (!(sessionsPerWeek > 0)) throw new RangeError('sessionsPerWeek must be > 0');
  if (!(hoursPerSession > 0)) throw new RangeError('hoursPerSession must be > 0');
  if (!(intensity in S.intensityMultiplier)) throw new RangeError('invalid intensity: ' + intensity);

  const weeklyHours = sessionsPerWeek * hoursPerSession;
  const effectiveHours = baseHours * S.intensityMultiplier[intensity];
  const hoursBasedDays = round((effectiveHours / weeklyHours) * 7, 0);
  const calendarCapDays = S.calendarCapDaysByMaterial[material];
  const estimatedDays = Math.min(hoursBasedDays, calendarCapDays);

  return { hoursBasedDays, calendarCapDays, estimatedDays, weeklyHours: round(weeklyHours, 1) };
}

/* ────────────────────── 3. 그립 사이즈 추천 ────────────────────── */
/**
 * @param {number} handLengthCm 손바닥 아래 가로선~약지 끝 길이(cm)
 */
function recommendGripSize(handLengthCm) {
  const G = R.gripSize;
  if (!(handLengthCm > 0)) throw new RangeError('handLengthCm must be > 0');

  const inches = handLengthCm / G.inchToCm;
  // 두 사이즈 사이에 걸치면 작은 쪽을 권장(오버그립으로 키우는 보정은 쉬워도 줄이는 보정은 어려움)
  const table = G.table;
  let matched = table[0];
  for (const row of table) {
    if (inches >= row.inches) matched = row;
  }
  return {
    grade: matched.grade,
    inches: round(matched.inches, 3),
    mm: round(matched.inches * 25.4, 1),
    measuredCm: round(handLengthCm, 1),
  };
}

/* ────────────────────── 4. 라켓 선택 가이드 ────────────────────── */
/**
 * @param {'beginner'|'intermediate'|'advanced'} level
 * @param {'power'|'balanced'|'control'} style
 * @param {boolean} armConcern
 */
function recommendRacket(level, style, armConcern) {
  const RK = R.racket;
  const base = RK.baseByLevel[level];
  if (!base) throw new RangeError('invalid level: ' + level);
  const adj = RK.styleAdjust[style];
  if (!adj) throw new RangeError('invalid style: ' + style);

  const armAdjust = armConcern ? RK.armConcernWeightAdjust : 0;
  return {
    weightMin: round(base.weightMin + adj.weight + armAdjust, 0),
    weightMax: round(base.weightMax + adj.weight + armAdjust, 0),
    headMin: round(base.headMin + adj.head, 0),
    headMax: round(base.headMax + adj.head, 0),
    balance: base.balance,
    pattern: base.pattern,
  };
}

const CalcCore = {
  round, estimateStringTension, estimateStringLife, recommendGripSize, recommendRacket,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CalcCore;
}
