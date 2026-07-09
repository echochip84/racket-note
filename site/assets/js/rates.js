/*
 * 라켓노트 기준값 — 테니스 장비 선택 가이드 계산기 4종의 경험적 기준.
 * 세율·법령처럼 단일 공식 출처가 있는 영역이 아니라, 스트링 전문 사이트(tenniseye, stringgoat,
 * headkorea)와 스트린저 커뮤니티(테니스 갤러리 등)의 합치된 경험칙을 종합해 만든 "추천 범위"다.
 * 절대적 정답이 아니라 출발점이므로, 각 계산기 페이지에 이 점을 명시한다.
 * 기준일: 2026-07-10
 */
'use strict';

const RATES = {
  baseDate: '2026-07-10',

  // ── 1. 스트링 텐션 추천 ──
  tension: {
    // 재질별 기본 텐션 범위(kg) — 국내 스트링샵 텐션기는 대부분 kg 단위 사용
    baseByMaterial: {
      poly: { min: 20, max: 25 },        // 폴리에스터: 단단해 낮은 텐션에서도 반발력 확보, 팔 부담 큰 편
      synthetic: { min: 23, max: 27 },   // 신세틱거트/나일론: 무난한 입문용
      multi: { min: 23, max: 26 },       // 멀티필라멘트: 부드러운 타구감, 충격 흡수
      natural: { min: 23, max: 27 },     // 천연거트: 텐션 로스 적음, 부드러움+반발력 모두 우수(고가)
    },
    levelAdjust: { beginner: -2, intermediate: 0, advanced: 1 },
    styleAdjust: { power: -2, balanced: 0, control: 2 },
    armConcernAdjust: -2,      // 팔꿈치·손목 부담 우려 있으면 추가로 낮춤
    clampMin: 16,
    clampMax: 32,
    kgToLbs: 2.2046,
  },

  // ── 2. 스트링 교체 주기 ──
  stringLife: {
    // 재질별 기준 플레이 시간(시간) — 이 시간을 넘기면 반발력·컨트롤이 눈에 띄게 떨어짐
    baseHoursByMaterial: { poly: 18, synthetic: 28, multi: 22, natural: 30 },
    // 재질별 달력 상한(일) — 안 쳐도 시간 경과·산화로 성능이 떨어지는 한계선
    calendarCapDaysByMaterial: { poly: 120, synthetic: 150, multi: 140, natural: 90 },
    intensityMultiplier: { light: 1.1, normal: 1.0, heavy: 0.85 }, // 스윙 강도·스핀량에 따른 소모 속도
  },

  // ── 3. 그립 사이즈 추천 ──
  gripSize: {
    // L0~L5, 그립 원둘레 inch 기준(1/8인치 간격)
    table: [
      { grade: 'L0', inches: 4.000 },
      { grade: 'L1', inches: 4.125 },
      { grade: 'L2', inches: 4.250 },
      { grade: 'L3', inches: 4.375 },
      { grade: 'L4', inches: 4.500 },
      { grade: 'L5', inches: 4.625 },
    ],
    inchToCm: 2.54,
  },

  // ── 4. 라켓 선택 가이드 ──
  racket: {
    baseByLevel: {
      beginner:     { weightMin: 255, weightMax: 280, headMin: 105, headMax: 115, balance: 'headHeavy', pattern: '16x19(오픈)' },
      intermediate: { weightMin: 280, weightMax: 305, headMin: 98,  headMax: 104, balance: 'even',      pattern: '16x19 또는 18x20' },
      advanced:     { weightMin: 305, weightMax: 340, headMin: 85,  headMax: 97,  balance: 'headLight',  pattern: '18x20(덴스)' },
    },
    styleAdjust: {
      power:   { weight: -10, head: 5 },
      balanced:{ weight: 0,   head: 0 },
      control: { weight: 10,  head: -5 },
    },
    armConcernWeightAdjust: -10, // 팔꿈치 부담 우려 있으면 더 가벼운 쪽 권장
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RATES };
}
