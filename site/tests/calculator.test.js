/*
 * 라켓노트 계산 로직 단위 테스트 — 실행: node --test tests/
 * 기준값은 rates.js 상단 주석의 출처(tenniseye/stringgoat/headkorea 등) 참고.
 * 기대값은 rates.js 계수를 손으로 검산한 값이다.
 */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../assets/js/calc-core.js');

/* 1. 스트링 텐션 추천 */
test('텐션: 폴리·중급·밸런스·팔부담없음 → 20~25kg(44~55lbs)', () => {
  const r = C.estimateStringTension('poly', 'intermediate', 'balanced', false);
  assert.deepEqual(r, { minKg: 20, maxKg: 25, minLbs: 44, maxLbs: 55 });
});

test('텐션: 폴리·초급·파워형·팔부담있음 → 하한 클램프(16kg) 적용', () => {
  const r = C.estimateStringTension('poly', 'beginner', 'power', true);
  assert.equal(r.minKg, 16); // 20-6=14 -> clampMin 16
  assert.equal(r.maxKg, 19);
  assert.equal(r.minLbs, 35);
  assert.equal(r.maxLbs, 42);
});

test('텐션: 천연거트·상급·컨트롤형 → 26~30kg', () => {
  const r = C.estimateStringTension('natural', 'advanced', 'control', false);
  assert.equal(r.minKg, 26);
  assert.equal(r.maxKg, 30);
  assert.equal(r.minLbs, 57);
  assert.equal(r.maxLbs, 66);
});

test('텐션: 잘못된 재질·구력·스타일 값 거부', () => {
  assert.throws(() => C.estimateStringTension('gut', 'intermediate', 'balanced', false), RangeError);
  assert.throws(() => C.estimateStringTension('poly', 'pro', 'balanced', false), RangeError);
  assert.throws(() => C.estimateStringTension('poly', 'intermediate', 'spin', false), RangeError);
});

/* 2. 스트링 교체 주기 */
test('교체주기: 폴리·주2회·1.5시간·보통강도 → 42일', () => {
  const r = C.estimateStringLife('poly', 2, 1.5, 'normal');
  assert.equal(r.weeklyHours, 3);
  assert.equal(r.hoursBasedDays, 42);
  assert.equal(r.calendarCapDays, 120);
  assert.equal(r.estimatedDays, 42);
});

test('교체주기: 천연거트·주1회·1시간·약한강도 → 달력 상한(90일)이 시간기준(231일)을 대체', () => {
  const r = C.estimateStringLife('natural', 1, 1, 'light');
  assert.equal(r.hoursBasedDays, 231);
  assert.equal(r.calendarCapDays, 90);
  assert.equal(r.estimatedDays, 90);
});

test('교체주기: 신세틱·주3회·2시간·강한강도 → 28일', () => {
  const r = C.estimateStringLife('synthetic', 3, 2, 'heavy');
  assert.equal(r.weeklyHours, 6);
  assert.equal(r.estimatedDays, 28);
});

test('교체주기: 잘못된 입력 거부', () => {
  assert.throws(() => C.estimateStringLife('poly', 0, 1, 'normal'), RangeError);
  assert.throws(() => C.estimateStringLife('poly', 2, 0, 'normal'), RangeError);
  assert.throws(() => C.estimateStringLife('gut', 2, 1, 'normal'), RangeError);
  assert.throws(() => C.estimateStringLife('poly', 2, 1, 'extreme'), RangeError);
});

/* 3. 그립 사이즈 추천 */
test('그립: 10.8cm → L2', () => {
  const r = C.recommendGripSize(10.8);
  assert.equal(r.grade, 'L2');
});

test('그립: 11.0cm(L2~L3 사이) → 작은 쪽 L2 권장', () => {
  const r = C.recommendGripSize(11.0);
  assert.equal(r.grade, 'L2');
});

test('그립: 11.75cm → L5', () => {
  const r = C.recommendGripSize(11.75);
  assert.equal(r.grade, 'L5');
});

test('그립: 매우 작은 손(9cm)은 최소 등급 L0으로 표시', () => {
  const r = C.recommendGripSize(9);
  assert.equal(r.grade, 'L0');
});

test('그립: 0 이하 입력 거부', () => {
  assert.throws(() => C.recommendGripSize(0), RangeError);
  assert.throws(() => C.recommendGripSize(-5), RangeError);
});

/* 4. 라켓 선택 가이드 */
test('라켓: 입문·밸런스·팔부담없음 → 무게255~280g/헤드105~115', () => {
  const r = C.recommendRacket('beginner', 'balanced', false);
  assert.deepEqual(r, { weightMin: 255, weightMax: 280, headMin: 105, headMax: 115, balance: 'headHeavy', pattern: '16x19(오픈)' });
});

test('라켓: 상급·파워형·팔부담있음 → 무게285~320g/헤드90~102', () => {
  const r = C.recommendRacket('advanced', 'power', true);
  assert.equal(r.weightMin, 285);
  assert.equal(r.weightMax, 320);
  assert.equal(r.headMin, 90);
  assert.equal(r.headMax, 102);
});

test('라켓: 중급·컨트롤형 → 무게290~315g/헤드93~99', () => {
  const r = C.recommendRacket('intermediate', 'control', false);
  assert.equal(r.weightMin, 290);
  assert.equal(r.weightMax, 315);
  assert.equal(r.headMin, 93);
  assert.equal(r.headMax, 99);
});

test('라켓: 잘못된 구력·스타일 거부', () => {
  assert.throws(() => C.recommendRacket('pro', 'balanced', false), RangeError);
  assert.throws(() => C.recommendRacket('beginner', 'spin', false), RangeError);
});
