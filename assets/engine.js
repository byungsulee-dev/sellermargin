/*!
 * SellerMargin engine v1.0.0 — pure calculation core (no DOM)
 * Data: data/platforms.json (검증 2026-12-15)
 * UMD: window.SM in the browser, module.exports in tests (quickjs).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  if (root) { root.SM = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DATA = null;
  var PLATFORMS = [];
  var BY_ID = {};

  // ---------- 기본 유틸 ----------
  function round(n, digits) {
    var f = Math.pow(10, digits == null ? 2 : digits);
    return Math.round((n + Number.EPSILON) * f) / f;
  }
  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
  function isNum(n) { return typeof n === 'number' && isFinite(n); }

  function setData(data) {
    DATA = data;
    PLATFORMS = data.platforms || [];
    BY_ID = {};
    for (var i = 0; i < PLATFORMS.length; i++) { BY_ID[PLATFORMS[i].id] = PLATFORMS[i]; }
    return api;
  }
  function getData() { return DATA; }
  function platforms() { return PLATFORMS.slice(); }
  function getPlatform(id) { return BY_ID[id] || null; }
  function fxRate(fx) {
    if (isNum(fx) && fx > 0) { return fx; }
    return (DATA && DATA.meta && DATA.meta.fx && DATA.meta.fx.usdKrw) || 1325.38;
  }

  /** amount 를 from 통화에서 to 통화로 */
  function convert(amount, from, to, fx) {
    if (from === to) { return amount; }
    var r = fxRate(fx);
    if (from === 'USD' && to === 'KRW') { return amount * r; }
    if (from === 'KRW' && to === 'USD') { return amount / r; }
    throw new Error('unsupported currency pair: ' + from + '->' + to);
  }

  function basisOf(p) {
    if (p.model === 'royalty') { return 'license_price'; }
    if (p.model === 'flat_earning') { return 'flat'; }
    return 'product_price';
  }

  // ---------- 수수료 모델 ----------
  function tieredFee(amount, tiers) {
    var total = 0, prev = 0;
    for (var i = 0; i < tiers.length; i++) {
      var t = tiers[i];
      var top = (t.upTo == null) ? amount : t.upTo;
      if (amount > prev) {
        var slice = Math.min(amount, top) - prev;
        if (slice > 0) { total += slice * t.rate; }
      }
      prev = top;
      if (t.upTo != null && amount <= t.upTo) { break; }
    }
    return total;
  }

  function optionEnabled(p, id, options) {
    if (options && Object.prototype.hasOwnProperty.call(options, id)) { return !!options[id]; }
    for (var i = 0; i < (p.optionalFees || []).length; i++) {
      if (p.optionalFees[i].id === id) { return !!p.optionalFees[i].default; }
    }
    return false;
  }

  function planRate(fee, plan) {
    if (fee.planRates && plan && Object.prototype.hasOwnProperty.call(fee.planRates, plan)) {
      return fee.planRates[plan];
    }
    return fee.rate;
  }

  /**
   * 한 상품·한 플랫폼의 정산 계산.
   * input: { platformId, price, currency?, unitsPerMonth?, fx?, options?, plan?, markupPercent?, salesPlan? }
   */
  function compute(input) {
    input = input || {};
    var p = getPlatform(input.platformId);
    if (!p) { return { ok: false, error: 'unknown_platform', platformId: input.platformId }; }

    var fx = fxRate(input.fx);
    var cur = p.currency || 'USD';
    var price = isNum(input.price) ? input.price : 0;
    var units = isNum(input.unitsPerMonth) ? input.unitsPerMonth : 0;
    var options = input.options || {};
    var lines = [];
    var warnings = [];

    function pushLine(label, amountCur, note, kind) {
      lines.push({
        label: label,
        amount: round(amountCur, 2),
        amountKRW: round(convert(amountCur, cur, 'KRW', fx), 0),
        note: note || null,
        kind: kind || 'fee'
      });
    }

    var netCur = 0;

    if (p.model === 'percent_fixed') {
      var gross = price;
      // Gumroad Discover: 단일 30% 정액(처리비 포함)
      if (optionEnabled(p, 'discover', options)) {
        pushLine('Discover 마켓 판매 30% (처리비 포함)', gross * 0.30, null, 'fee');
      } else {
        var feeSum = 0;
        for (var i = 0; i < (p.fees || []).length; i++) {
          var f = p.fees[i];
          var rate = planRate(f, input.plan);
          var part = 0;
          if (rate) { part += gross * rate; }
          if (f.fixed) { part += convert(f.fixed, f.currency || cur, cur, fx); }
          if (part !== 0) { pushLine(f.label, part, f.note, 'fee'); feeSum += part; }
        }
        for (var j = 0; j < (p.optionalFees || []).length; j++) {
          var o = p.optionalFees[j];
          if (!optionEnabled(p, o.id, options)) { continue; }
          if (o.flat) { continue; }
          var oPart = 0;
          if (o.rate) { oPart += gross * o.rate; }
          if (o.fixed) { oPart += convert(o.fixed, o.currency || cur, cur, fx); }
          pushLine(o.label, oPart, o.note, 'optional');
          feeSum += oPart;
        }
        netCur = gross - feeSum;
      }
      if (optionEnabled(p, 'discover', options)) { netCur = gross - gross * 0.30; }
      if (price <= 0) { warnings.push('판매가가 0원이면 고정 수수료만큼 손실이 생깁니다.'); }
    } else if (p.model === 'tiered_vat') {
      var g = price;
      var svc = tieredFee(g, p.tiers || []);
      pushLine('서비스 이용료(구간별)', svc, tierNote(g, p.tiers), 'fee');
      var pg = 0;
      for (var k = 0; k < (p.fees || []).length; k++) {
        pg += g * p.fees[k].rate;
        pushLine(p.fees[k].label, g * p.fees[k].rate, null, 'fee');
      }
      var vat = (svc + pg) * (p.vatOnFees || 0);
      if (vat) { pushLine('수수료 부가세 10%', vat, '수수료에만 붙는 부가세입니다(판매가의 10%가 아님).', 'fee'); }
      netCur = g - svc - pg - vat;
    } else if (p.model === 'flat_earning') {
      var plan = input.salesPlan === 'sale' ? 'sale' : 'regular';
      netCur = (p.flatEarning && p.flatEarning[plan]) || 0;
      pushLine('상품당 정액 수익', netCur, '가격을 판매자가 정하지 않는 구조라 수익이 판매가와 무관합니다.', 'earning');
      warnings.push('TeePublic은 판매가가 아니라 상품별 정액($4/$2)을 받습니다. 이 금액이 그대로 실수령입니다.');
    } else if (p.model === 'markup_share') {
      var markupPct = clamp(isNum(input.markupPercent) ? input.markupPercent : (p.markup.defaultPercent / 100), 0, 1);
      var earnings = price * markupPct;
      pushLine('작가 마진(판매가의 ' + round(markupPct * 100, 1) + '%)', earnings, '판매가 중 내 마진 부분이 수익의 기준입니다.', 'earning');
      var share = (p.markupShare && p.markupShare[input.rbTier || 'standard']);
      if (share == null) { share = 0.5; }
      var platformFee = earnings * share;
      if (platformFee > 0) {
        pushLine('플랫폼 수수료 ' + round(share * 100, 0) + '% (작가 마진 기준)', platformFee,
          p.markupShare.capPerPeriod ? '정산 기간당 $' + p.markupShare.capPerPeriod + '에서 멈춥니다.' : null, 'fee');
      }
      netCur = earnings - platformFee;
      warnings.push('마진율은 상품 원가에 따라 달라집니다. 기본값 20%는 티셔츠 기준 관례값이며 상품마다 다릅니다.');
    } else if (p.model === 'royalty') {
      var license = isNum(input.licensePrice) ? input.licensePrice : (p.royalty.defaultLicensePrice || 3);
      netCur = license * p.royalty.rate;
      pushLine('로열티 33% (라이선스 순매출 $' + round(license, 2) + ')', netCur, p.royalty.note, 'earning');
      warnings.push('스톡은 판매가를 정하지 않습니다. 구매자 플랜에 따라 건당 $0.33~$3.30로 달라집니다.');
    } else if (p.model === 'commission') {
      var comm = price * p.commission.rate;
      pushLine('제휴 수익 3%', comm, null, 'earning');
      var wh = comm * p.commission.withholding;
      pushLine('원천징수 3.3%', wh, '개인 회원은 수익에서 3.3%를 뗍니다.', 'fee');
      netCur = comm - wh;
      warnings.push('제휴는 상품 판매가 전체가 아니라 그 3%만 수익입니다. 링크 클릭 후 24시간 내 구매만 잡힙니다.');
    } else {
      return { ok: false, error: 'unknown_model', model: p.model };
    }

    netCur = round(netCur, 2);
    var feesOnly = lines.filter(function (l) { return l.kind !== 'earning'; });
    var feeTotal = feesOnly.reduce(function (s, l) { return s + l.amount; }, 0);

    return {
      ok: true,
      platformId: p.id,
      platformName: p.nameKo,
      nameEn: p.name,
      model: p.model,
      basis: basisOf(p),
      currency: cur,
      price: round(price, 2),
      priceKRW: round(convert(price, cur, 'KRW', fx), 0),
      fx: fx,
      lines: lines,
      feeTotal: round(feeTotal, 2),
      feeTotalKRW: round(convert(feeTotal, cur, 'KRW', fx), 0),
      net: round(netCur, 2),
      netKRW: round(convert(netCur, cur, 'KRW', fx), 0),
      netRate: price > 0 ? round(clamp(netCur / price, -9, 9), 4) : null,
      effectiveFeeRate: price > 0 ? round(clamp(feeTotal / price, 0, 9), 4) : null,
      unitsPerMonth: units,
      monthlyGrossKRW: round(convert(price, cur, 'KRW', fx), 0) * units,
      monthlyNetKRW: round(convert(netCur, cur, 'KRW', fx), 0) * units,
      payout: p.payout,
      warnings: warnings,
      sources: p.sources || [],
      verifiedAt: (DATA && DATA.meta && DATA.meta.verifiedAt) || null
    };
  }

  function tierNote(amount, tiers) {
    if (!tiers || !tiers.length) { return null; }
    var parts = [], prev = 0;
    for (var i = 0; i < tiers.length; i++) {
      var t = tiers[i], top = (t.upTo == null) ? amount : t.upTo;
      if (amount > prev) {
        parts.push(round((Math.min(amount, top) - prev) / 10000, 1) + '만원×' + round(t.rate * 100, 1) + '%');
      }
      prev = top;
      if (t.upTo != null && amount <= t.upTo) { break; }
    }
    return parts.join(' + ') + ' (구간별 계산)';
  }

  // ---------- 비교 ----------
  function compare(input) {
    input = input || {};
    var ids = input.platformIds || platforms().map(function (p) { return p.id; });
    var fx = fxRate(input.fx);
    var priceKRW = isNum(input.priceKRW) ? input.priceKRW : 0;
    var out = [];
    for (var i = 0; i < ids.length; i++) {
      var p = getPlatform(ids[i]);
      if (!p) { continue; }
      var cur = p.currency || 'USD';
      var localPrice = convert(priceKRW, 'KRW', cur, fx);
      var res = compute({
        platformId: p.id,
        price: localPrice,
        unitsPerMonth: input.unitsPerMonth,
        fx: fx,
        options: input.options && input.options[p.id],
        plan: input.plans && input.plans[p.id],
        rbTier: input.rbTier,
        markupPercent: input.markupPercent,
        licensePrice: input.licensePrice,
        salesPlan: input.salesPlan
      });
      if (res.ok) { out.push(res); }
    }
    out.sort(function (a, b) { return b.netKRW - a.netKRW; });
    return out;
  }

  // ---------- 역산(목표 실수령 → 필요 판매가) ----------
  function solvePrice(input) {
    input = input || {};
    var p = getPlatform(input.platformId);
    if (!p) { return { ok: false, error: 'unknown_platform' }; }
    var targetNetKRW = isNum(input.targetNetKRW) ? input.targetNetKRW : 0;
    if (targetNetKRW <= 0) { return { ok: false, error: 'target_required' }; }
    var cur = p.currency || 'USD';
    var fx = fxRate(input.fx);
    var lo = 0, hi = convert(targetNetKRW, 'KRW', cur, fx) * 3 + (cur === 'USD' ? 5 : 5000);
    function netAt(price) {
      var r = compute({
        platformId: p.id, price: price, fx: fx, options: input.options,
        plan: input.plan, rbTier: input.rbTier, markupPercent: input.markupPercent,
        licensePrice: input.licensePrice, salesPlan: input.salesPlan
      });
      return r.ok ? convert(r.net, cur, 'KRW', fx) : -Infinity;
    }
    if (netAt(0) >= targetNetKRW) { return { ok: false, error: 'impossible_zero_price' }; }
    for (var i = 0; i < 80 && netAt(hi) < targetNetKRW; i++) { hi *= 2; }
    if (netAt(hi) < targetNetKRW) { return { ok: false, error: 'unreachable' }; }
    for (var k = 0; k < 200; k++) {
      var mid = (lo + hi) / 2;
      if (netAt(mid) < targetNetKRW) { lo = mid; } else { hi = mid; }
    }
    var exact = hi;
    var nice = cur === 'USD' ? Math.ceil(exact * 100) / 100 : Math.ceil(exact / 100) * 100;
    var atNice = compute({
      platformId: p.id, price: nice, fx: fx, options: input.options, plan: input.plan,
      rbTier: input.rbTier, markupPercent: input.markupPercent, licensePrice: input.licensePrice, salesPlan: input.salesPlan
    });
    return {
      ok: true,
      platformId: p.id,
      currency: cur,
      exactPrice: round(exact, cur === 'USD' ? 4 : 1),
      price: nice,
      priceKRW: round(convert(nice, cur, 'KRW', fx), 0),
      netKRW: atNice.netKRW,
      net: atNice.net,
      basis: basisOf(p)
    };
  }

  // ---------- 가격 사다리 ----------
  function priceLadder(input) {
    input = input || {};
    var mult = input.multipliers || [0.5, 0.75, 1, 1.25, 1.5, 2];
    var out = [];
    for (var i = 0; i < mult.length; i++) {
      var price = round((input.price || 0) * mult[i], 2);
      var r = compute({
        platformId: input.platformId, price: price, fx: input.fx, options: input.options,
        plan: input.plan, rbTier: input.rbTier, markupPercent: input.markupPercent,
        licensePrice: input.licensePrice, salesPlan: input.salesPlan
      });
      if (r.ok) { out.push({ multiplier: mult[i], price: price, priceKRW: r.priceKRW, netKRW: r.netKRW, netRate: r.netRate }); }
    }
    return out;
  }

  // ---------- 광고 경제성 ----------
  function adEconomics(input) {
    var r = compute(input);
    if (!r.ok) { return r; }
    var cr = isNum(input.conversionRate) ? input.conversionRate : 0.02;
    var net = r.netKRW;
    var priceKRW = r.priceKRW;
    return {
      ok: true,
      netKRW: net,
      priceKRW: priceKRW,
      breakEvenRoas: net > 0 ? round(priceKRW / net, 2) : null,
      allowedCPA: net > 0 ? net : 0,
      allowedCPC: net > 0 ? round(net * clamp(cr, 0.0001, 1), 0) : 0,
      conversionRate: cr,
      note: 'ROAS = 매출 ÷ 광고비. 손익분기 ROAS보다 낮게 나오면 광고가 적자입니다.'
    };
  }

  // ---------- 목표 월 수익 → 필요 판매량 ----------
  function unitGoal(input) {
    var r = compute(input);
    if (!r.ok) { return r; }
    var target = isNum(input.targetNetKRW) ? input.targetNetKRW : 0;
    if (r.netKRW <= 0) { return { ok: false, error: 'no_margin' }; }
    var units = Math.ceil(target / r.netKRW);
    return {
      ok: true,
      unitsPerMonth: units,
      unitsPerWeek: round(units / 4.345, 1),
      unitsPerDay: round(units / 30.4, 2),
      netPerUnitKRW: r.netKRW,
      targetNetKRW: target,
      monthlyGrossKRW: units * r.priceKRW,
      monthlyFeeKRW: units * r.feeTotalKRW
    };
  }

  // ---------- 정산 캘린더 ----------
  var CADENCE = {
    'weekly-mon': { days: 7, weekday: 1, label: '매주 월요일' },
    'weekly-wed': { days: 7, weekday: 3, label: '매주 수요일' },
    'biweekly-thu': { days: 14, weekday: 4, label: '격주 목요일' },
    'monthly-15': { days: 30, dayOfMonth: 15, label: '매월 15일' },
    'monthly-d15-plus2': { days: 30, dayOfMonth: 15, monthsAhead: 2, label: '익익월 15일' },
    'monthly': { days: 30, dayOfMonth: 1, label: '월 1회' },
    'ondemand': { days: 7, label: '출금 신청 시(약 1주 주기)' },
    'instant': { days: 1, label: '즉시' },
    'manual': { days: 14, label: '수동 출금' }
  };

  function addDays(d, n) { var x = new Date(d.getTime()); x.setUTCDate(x.getUTCDate() + n); return x; }
  function ymd(d) { return d.toISOString().slice(0, 10); }

  function nextDate(base, cadenceId, offset) {
    var c = CADENCE[cadenceId] || CADENCE.monthly;
    if (c.weekday != null) {
      var d = new Date(base.getTime());
      while (d.getUTCDay() !== c.weekday) { d = addDays(d, 1); }
      if (c.days === 14) { d = addDays(d, 14 * offset); } else { d = addDays(d, 7 * offset); }
      return d;
    }
    if (c.dayOfMonth != null) {
      var y = base.getUTCFullYear(), m = base.getUTCMonth();
      var first = new Date(Date.UTC(y, m + offset + (c.monthsAhead || 0), c.dayOfMonth));
      while (first.getTime() < base.getTime()) { first = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, c.dayOfMonth)); }
      return first;
    }
    return addDays(base, c.days * (offset + 1));
  }

  /**
   * 정산 일정: 판매가 매달 일정하다고 가정.
   * input: { platformId, price, fx, options, todayISO, unitsPerMonth, events? }
   */
  function payoutSchedule(input) {
    var r = compute(input);
    if (!r.ok) { return r; }
    var p = getPlatform(input.platformId);
    var c = CADENCE[p.payout.cadence] || CADENCE.monthly;
    var today = input.todayISO ? new Date(input.todayISO + 'T00:00:00Z') : new Date();
    var base = addDays(today, p.payout.holdDays || 0);
    var units = isNum(input.unitsPerMonth) ? input.unitsPerMonth : 0;
    var events = [];
    for (var i = 0; i < 3; i++) {
      var d = nextDate(base, p.payout.cadence, i);
      var periodUnits = round(units * (c.days / 30.4), 2);
      var amount = round(r.netKRW * periodUnits, 0);
      var minKRW = p.payout.currency === 'USD' ? round(convert(p.payout.minAmount, 'USD', 'KRW', fxRate(input.fx)), 0) : p.payout.minAmount;
      var wd = p.payout.withdrawPercent ? round(amount * (p.payout.withdrawPercent / 100), 0) : 0;
      events.push({
        date: ymd(d),
        periodUnits: periodUnits,
        amountKRW: amount,
        withdrawFeeKRW: wd,
        receivedKRW: amount - wd,
        minimumKRW: minKRW,
        belowMin: minKRW > 0 && amount < minKRW,
        note: (minKRW > 0 && amount < minKRW) ? '최소 금액 미달 → 다음 정산으로 이월' : null
      });
    }
    return {
      ok: true,
      cadence: p.payout.cadence,
      cadenceLabel: c.label,
      method: p.payout.method,
      note: p.payout.note,
      minKRW: p.payout.currency === 'USD' ? round(convert(p.payout.minAmount, 'USD', 'KRW', fxRate(input.fx)), 0) : p.payout.minAmount,
      events: events
    };
  }

  // ---------- 표시 포맷 ----------
  function fmtKRW(n) {
    if (!isNum(n)) { return '–'; }
    var v = Math.round(n);
    var sign = v < 0 ? '-' : '';
    var s = Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return sign + s + '원';
  }
  function fmtUSD(n) {
    if (!isNum(n)) { return '–'; }
    var v = round(n, 2);
    var sign = v < 0 ? '-' : '';
    var parts = Math.abs(v).toFixed(2).split('.');
    return sign + '$' + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + parts[1];
  }
  function fmtMoney(n, cur) { return cur === 'KRW' ? fmtKRW(n) : fmtUSD(n); }
  function fmtPct(n, digits) {
    if (!isNum(n)) { return '–'; }
    return round(n * 100, digits == null ? 1 : digits) + '%';
  }

  var api = {
    version: '1.0.0',
    setData: setData,
    getData: getData,
    platforms: platforms,
    getPlatform: getPlatform,
    basisOf: basisOf,
    fxRate: fxRate,
    convert: convert,
    tieredFee: tieredFee,
    compute: compute,
    compare: compare,
    solvePrice: solvePrice,
    priceLadder: priceLadder,
    adEconomics: adEconomics,
    unitGoal: unitGoal,
    payoutSchedule: payoutSchedule,
    format: { krw: fmtKRW, usd: fmtUSD, money: fmtMoney, pct: fmtPct },
    round: round
  };
  return api;
});
