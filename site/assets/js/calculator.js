/*
 * DOM 배선 — 계산은 전부 calc-core.js의 순수 함수에 위임한다.
 * 규격: 지침서 5.5(접근성), 5.7(계산 트리거·포맷팅·에러 타이밍·공유), 6.9(상태 디자인)
 */
'use strict';
(function () {
  const C = window.CalcCore || (typeof CalcCore !== 'undefined' ? CalcCore : null);
  const RT = window.RATES || (typeof RATES !== 'undefined' ? RATES : null);
  const form = document.querySelector('form[data-calc]');
  if (!C || !form) return;

  const $ = (id) => document.getElementById(id);
  const setText = (id, txt) => { const el = $(id); if (el) el.textContent = txt; };

  function debounce(fn, ms) {
    let t;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }

  function validateField(input) {
    const field = input.closest('.field');
    if (!field) return true;
    const err = field.querySelector('.error-text');
    const min = input.getAttribute('data-min');
    const max = input.getAttribute('data-max');
    let v = parseFloat(input.value);
    let msg = '';
    if (input.required && (input.value === '' || isNaN(v))) {
      msg = input.getAttribute('data-msg-required') || '값을 입력해 주세요';
    } else if (min !== null && v < Number(min)) {
      msg = input.getAttribute('data-msg-range') || `${Number(min).toLocaleString('ko-KR')} 이상으로 입력해 주세요`;
    } else if (max !== null && v > Number(max)) {
      msg = input.getAttribute('data-msg-range') || `${Number(max).toLocaleString('ko-KR')} 이하로 입력해 주세요`;
    }
    if (msg) {
      field.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = msg;
      return false;
    }
    field.classList.remove('has-error');
    input.removeAttribute('aria-invalid');
    return true;
  }
  form.querySelectorAll('input').forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
  });

  function readNum(name, fallback) {
    const input = form.elements[name];
    if (!input) return fallback;
    const v = parseFloat(input.value);
    return isNaN(v) ? fallback : v;
  }
  function readRadio(name, fallback) {
    const input = form.elements[name];
    if (!input) return fallback;
    return input.value || fallback;
  }
  function readChecked(name) {
    const input = form.elements[name];
    return !!(input && input.checked);
  }

  const resultCard = document.querySelector('.result-card');
  function markFresh() {
    if (!resultCard) return;
    resultCard.classList.remove('stale');
    const main = resultCard.querySelector('.result-main');
    if (main) { main.classList.remove('flash'); void main.offsetWidth; main.classList.add('flash'); }
  }
  function markStale() { if (resultCard) resultCard.classList.add('stale'); }

  function setWarning(msg) {
    const el = resultCard && resultCard.querySelector('.result-warning');
    if (!el) return;
    el.textContent = msg || '';
    el.style.display = msg ? 'inline-block' : 'none';
  }

  function copyText(text, btn) {
    const done = () => {
      const orig = btn.textContent;
      btn.textContent = '복사됨';
      setTimeout(() => { btn.textContent = orig; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      ta.remove();
    }
  }
  const shareBtn = $('btn-share');
  if (shareBtn) shareBtn.addEventListener('click', () => {
    const params = new URLSearchParams();
    form.querySelectorAll('input, select').forEach((el) => {
      if (!el.name) return;
      if (el.type === 'checkbox') { params.set(el.name, el.checked ? '1' : '0'); return; }
      if (el.type === 'radio') { if (el.checked) params.set(el.name, el.value); return; }
      if (el.value !== '') params.set(el.name, el.value);
    });
    copyText(location.origin + location.pathname + '?' + params.toString(), shareBtn);
  });
  const copyBtn = $('btn-copy');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const txt = resultCard ? resultCard.innerText.replace(/\n{3,}/g, '\n\n') : '';
    copyText(txt.trim(), copyBtn);
  });

  (function restore() {
    const params = new URLSearchParams(location.search);
    if ([...params.keys()].length === 0) return;
    params.forEach((val, key) => {
      const el = form.elements[key];
      if (!el) return;
      if (el.type === 'checkbox') { el.checked = val === '1'; return; }
      if (el instanceof RadioNodeList || el.type === 'radio') { try { el.value = val; } catch (e) {} return; }
      el.value = val;
    });
  })();

  const MATERIAL_LABEL = { poly: '폴리에스터', synthetic: '신세틱거트/나일론', multi: '멀티필라멘트', natural: '천연거트' };
  const BALANCE_LABEL = { headHeavy: '헤드 헤비(파워 보강)', even: '이븐 밸런스(균형형)', headLight: '헤드 라이트(조작성 우수)' };
  function fmtDays(n) {
    if (n >= 60) return Math.round(n / 30 * 10) / 10 + '개월(' + n + '일)';
    return n + '일';
  }
  function addDaysLabel(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  const RENDER = {
    /* 1. 스트링 텐션 추천 — 자동 재계산 */
    'string-tension': function () {
      const material = readRadio('material', 'poly');
      const level = readRadio('level', 'intermediate');
      const style = readRadio('style', 'balanced');
      const armConcern = readChecked('armConcern');
      let r;
      try { r = C.estimateStringTension(material, level, style, armConcern); }
      catch (e) { return false; }

      setText('r-main', r.minKg + '~' + r.maxKg + 'kg');
      setText('r-context', '파운드(lbs) 단위로는 ' + r.minLbs + '~' + r.maxLbs + 'lbs입니다. ' + MATERIAL_LABEL[material] + ' 기준으로 추천한 범위입니다.');
      const base = RT.tension.baseByMaterial[material];
      const adjust = RT.tension.levelAdjust[level] + RT.tension.styleAdjust[style] + (armConcern ? RT.tension.armConcernAdjust : 0);
      setText('d-base', base.min + '~' + base.max + 'kg');
      setText('d-adjust', (adjust > 0 ? '+' : '') + adjust + 'kg');
      setText('d-final', r.minKg + '~' + r.maxKg + 'kg (' + r.minLbs + '~' + r.maxLbs + 'lbs)');
      setWarning(armConcern ? '팔꿈치·손목 부담이 있다면 낮은 쪽 텐션부터 시작해 보세요' : '');
      return true;
    },

    /* 2. 스트링 교체 주기 — 자동 재계산 */
    'string-life': function () {
      const material = readRadio('material', 'poly');
      const sessions = readNum('sessions', NaN);
      const hours = readNum('hours', NaN);
      const intensity = readRadio('intensity', 'normal');
      if (!(sessions > 0) || !(hours > 0)) return false;
      let r;
      try { r = C.estimateStringLife(material, sessions, hours, intensity); }
      catch (e) { return false; }

      setText('r-main', fmtDays(r.estimatedDays));
      setText('r-context', '주당 플레이 시간 ' + r.weeklyHours + '시간 기준입니다. 다음 교체 예상일은 ' + addDaysLabel(r.estimatedDays) + '경입니다.');
      setText('d-hours-based', fmtDays(r.hoursBasedDays));
      setText('d-calendar-cap', fmtDays(r.calendarCapDays));
      setText('d-final', fmtDays(r.estimatedDays));
      setWarning(r.calendarCapDays < r.hoursBasedDays ? '플레이 빈도가 낮아도 시간 경과·산화로 성능이 떨어지므로 달력 상한을 기준으로 표시했습니다' : '');
      return true;
    },

    /* 3. 그립 사이즈 추천 — 자동 재계산 */
    'grip-size': function () {
      const cm = readNum('handLength', NaN);
      if (!(cm > 0)) return false;
      let r;
      try { r = C.recommendGripSize(cm); }
      catch (e) { return false; }

      setText('r-main', r.grade);
      setText('r-context', '측정값 ' + r.measuredCm + 'cm은 원둘레 ' + r.inches + '인치(' + r.mm + 'mm)에 해당하는 ' + r.grade + ' 등급입니다.');
      setText('d-measured', r.measuredCm + 'cm');
      setText('d-inches', r.inches + '인치');
      setText('d-mm', r.mm + 'mm');
      setText('d-grade', r.grade);
      return true;
    },

    /* 4. 라켓 선택 가이드 — 자동 재계산 */
    'racket-guide': function () {
      const level = readRadio('level', 'intermediate');
      const style = readRadio('style', 'balanced');
      const armConcern = readChecked('armConcern');
      let r;
      try { r = C.recommendRacket(level, style, armConcern); }
      catch (e) { return false; }

      setText('r-main', r.weightMin + '~' + r.weightMax + 'g');
      setText('r-context', '헤드사이즈는 ' + r.headMin + '~' + r.headMax + 'sq.in, 밸런스는 ' + BALANCE_LABEL[r.balance] + ', 스트링 패턴은 ' + r.pattern + '을 추천합니다.');
      setText('d-weight', r.weightMin + '~' + r.weightMax + 'g');
      setText('d-head', r.headMin + '~' + r.headMax + 'sq.in');
      setText('d-balance', BALANCE_LABEL[r.balance]);
      setText('d-pattern', r.pattern);
      setWarning(armConcern ? '팔꿈치 부담이 있다면 프레임 강성이 낮은(소프트) 라켓을 함께 고려하세요' : '');
      return true;
    },
  };

  const type = form.dataset.calc;
  const render = RENDER[type];
  if (!render) return;

  let hasRendered = false;
  function run() {
    let ok = false;
    try { ok = render(); } catch (e) { ok = false; }
    if (ok) { hasRendered = true; markFresh(); }
    else if (hasRendered) { markStale(); }
  }

  if (form.dataset.auto === 'true') {
    const debounced = debounce(run, 300);
    form.addEventListener('input', debounced);
    form.addEventListener('change', debounced);
  } else {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('input[required]').forEach((i) => { if (!validateField(i)) valid = false; });
      if (!valid) return;
      run();
      if (resultCard && window.matchMedia('(max-width: 767px)').matches) {
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  run();
})();
