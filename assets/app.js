/*!
 * SellerMargin UI v1.0.0
 * 의존: engine.js(SM), data.js(플랫폼 요율 데이터)
 */
(function () {
  'use strict';

  var IS_PRO = !!window.SM_PRO;
  var PURCHASE_URL = window.SM_PURCHASE_URL || 'https://soondoopaper.gumroad.com/l/sellermargin-pro';
  var LS_KEY = 'sellermargin.v1.inputs';
  var LS_PRODUCTS = 'sellermargin.v1.products';

  var $ = function (id) { return document.getElementById(id); };
  var fmtKRW = SM.format.krw, fmtUSD = SM.format.usd, fmtPct = SM.format.pct;
  var money = SM.format.money;

  var state = {
    price: 9.99,
    cur: 'USD',
    units: 20,
    fx: null,
    platformId: 'etsy',
    options: {},
    plan: 'free',
    rbTier: 'standard',
    markupPct: 20,
    targetNet: 500000,
    compareIds: ['etsy', 'gumroad', 'kmong', 'notion', 'payhip', 'kofi', 'custom'],
    products: []
  };

  function loadState() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        for (var k in s) { if (Object.prototype.hasOwnProperty.call(s, k) && k !== 'products') { state[k] = s[k]; } }
      }
      var p = localStorage.getItem(LS_PRODUCTS);
      if (p) { state.products = JSON.parse(p) || []; }
    } catch (e) { /* 저장소를 못 쓰면 기본값으로 동작 */ }
  }
  function saveState() {
    try {
      var out = {};
      for (var k in state) { if (Object.prototype.hasOwnProperty.call(state, k) && k !== 'products') { out[k] = state[k]; } }
      localStorage.setItem(LS_KEY, JSON.stringify(out));
    } catch (e) { /* private mode 등 */ }
  }
  function saveProducts() {
    try { localStorage.setItem(LS_PRODUCTS, JSON.stringify(state.products)); } catch (e) {}
  }

  // ---------- 숫자 입력 ----------
  function parseNum(str, fallback) {
    if (typeof str === 'number') { return isFinite(str) ? str : fallback; }
    var cleaned = String(str == null ? '' : str).replace(/[^0-9.\-]/g, '');
    var n = parseFloat(cleaned);
    return isFinite(n) ? n : fallback;
  }
  function priceKRW() {
    return SM.convert(state.price, state.cur, 'KRW', state.fx);
  }
  function localPrice(p) {
    return SM.convert(priceKRW(), 'KRW', p.currency || 'USD', state.fx);
  }
  function buildInput(p, extra) {
    var input = {
      platformId: p.id,
      price: localPrice(p),
      unitsPerMonth: state.units,
      fx: state.fx,
      options: state.options[p.id] || {},
      plan: state.plan,
      rbTier: state.rbTier,
      markupPercent: state.markupPct / 100,
      licensePrice: (p.model === 'royalty')
        ? p.royalty.defaultLicensePrice
        : (state.cur === 'USD' ? state.price : SM.convert(state.price, state.cur, 'USD', state.fx)),
      salesPlan: 'regular'
    };
    if (extra) { for (var k in extra) { input[k] = extra[k]; } }
    return input;
  }

  // ---------- 입력 UI ----------
  function renderPlatformSelect() {
    var sel = $('in-platform');
    var groups = {};
    SM.platforms().forEach(function (p) {
      (groups[p.groupKo] = groups[p.groupKo] || []).push(p);
    });
    var html = '';
    Object.keys(groups).forEach(function (g) {
      html += '<optgroup label="' + esc(g) + '">';
      groups[g].forEach(function (p) {
        html += '<option value="' + p.id + '">' + esc(p.nameKo + ' · ' + p.name) + '</option>';
      });
      html += '</optgroup>';
    });
    sel.innerHTML = html;
    sel.value = state.platformId;
  }

  function renderOptions() {
    var p = SM.getPlatform(state.platformId);
    var box = $('in-options');
    var html = '';
    (p.optionalFees || []).forEach(function (o) {
      var on = state.options[p.id] && Object.prototype.hasOwnProperty.call(state.options[p.id], o.id)
        ? state.options[p.id][o.id] : !!o.default;
      html += '<label class="check"><input type="checkbox" data-opt="' + esc(o.id) + '"' + (on ? ' checked' : '') + '>' +
        '<span>' + esc(o.label) + (o.note ? '<span class="note">' + esc(o.note) + '</span>' : '') + '</span></label>';
    });
    if (p.id === 'payhip') {
      html += '<div class="field mt8"><label for="in-plan">요금제</label><select id="in-plan">' +
        '<option value="free">Free (5%)</option><option value="plus">Plus $29/월 (2%)</option><option value="pro">Pro $99/월 (0%)</option>' +
        '</select></div>';
    } else if (p.id === 'kofi') {
      html += '<div class="field mt8"><label for="in-plan">요금제</label><select id="in-plan">' +
        '<option value="free">무료 (5%)</option><option value="gold">Gold $12/월 (0%)</option>' +
        '</select></div>';
    }
    if (p.model === 'markup_share') {
      html += '<div class="field mt8"><label for="in-rbtier">판매자 등급</label><select id="in-rbtier">' +
        '<option value="standard">Standard (수수료 50%)</option><option value="premium">Premium (20%)</option><option value="pro">Pro (0%)</option>' +
        '</select></div>' +
        '<div class="field"><label for="in-markup">작가 마진율 <span class="sub">판매가 중 내 마진</span></label>' +
        '<input id="in-markup" type="text" inputmode="decimal" value="' + state.markupPct + '">%</div>';
    }
    box.innerHTML = html;
    if ($('in-plan')) { $('in-plan').value = state.plan; }
    if ($('in-rbtier')) { $('in-rbtier').value = state.rbTier; }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- 수익 계산 ----------
  function renderCalc() {
    var p = SM.getPlatform(state.platformId);
    var input = buildInput(p);
    var r = SM.compute(input);
    var box = $('calc-out');
    if (!r.ok) { box.innerHTML = '<p class="muted">계산할 수 없습니다.</p>'; return; }

    var rows = '';
    r.lines.forEach(function (l) {
      var cls = l.kind === 'earning' ? ' class="earning"' : '';
      rows += '<tr' + cls + '><td>' + esc(l.label) + (l.note ? '<span class="note">' + esc(l.note) + '</span>' : '') + '</td>' +
        '<td class="amt">' + (l.kind === 'earning' ? '+' : '−') + money(l.amount, r.currency) +
        '<span class="note">' + fmtKRW(l.amountKRW) + '</span></td></tr>';
    });

    var headline = r.basis === 'flat' ? r.netKRW : r.netKRW;
    var perUnitCurrency = r.currency === 'KRW' ? fmtKRW(r.net) : fmtUSD(r.net);

    var warn = '';
    if (r.warnings.length) {
      warn = '<div class="notice"><b>확인하세요</b><ul>' + r.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>';
    }
    if (r.basis === 'flat' || r.basis === 'license_price') {
      warn += '<div class="notice info">이 플랫폼은 판매가를 내가 정하는 구조가 아닙니다. 위 금액은 ' +
        (r.basis === 'flat' ? '상품 1건당 정액' : '라이선스 1건당 로열티') + ' 기준입니다.</div>';
    }

    var payoutLine = '';
    if (r.payout) {
      payoutLine = '<p class="small muted mt8">정산: ' + esc(r.payout.method) + ' · ' + esc(r.payout.note || '') + '</p>';
    }

    box.innerHTML =
      '<div class="result-top">' +
        '<div>' +
          '<div class="net-amount num">' + fmtKRW(headline) + '<small>/ 건</small></div>' +
          '<div class="net-sub">' + (r.basis === 'product_price'
            ? '판매가 ' + money(r.price, r.currency) + ' 중 내 몫 (' + fmtPct(r.netRate) + ')'
            : '단위 수익 ' + perUnitCurrency) + '</div>' +
        '</div>' +
        '<div class="stat-row">' +
          '<div class="stat"><div class="k">수수료 합계</div><div class="v bad">' +
            (r.currency === 'KRW' ? fmtKRW(r.feeTotal) : fmtUSD(r.feeTotal)) + '</div></div>' +
          '<div class="stat"><div class="k">실효 수수료율</div><div class="v">' +
            (r.effectiveFeeRate == null ? '–' : fmtPct(r.effectiveFeeRate)) + '</div></div>' +
          '<div class="stat"><div class="k">월 ' + state.units + '건 순수익</div><div class="v good">' +
            fmtKRW(r.monthlyNetKRW) + '</div></div>' +
        '</div>' +
      '</div>' +
      '<table class="fees"><thead><tr><th>항목</th><th style="text-align:right">금액</th></tr></thead><tbody>' +
      rows +
      '<tr class="total"><td>내 통장에 남는 금액</td><td class="amt">' + fmtKRW(r.netKRW) +
      '<span class="note">' + perUnitCurrency + ' × 환율 ' + SM.round(r.fx, 2) + '</span></td></tr>' +
      '</tbody></table>' +
      warn + payoutLine +
      '<p class="source-line">요율 확인 ' + esc(r.verifiedAt || '') + ' · 출처: ' +
      (r.sources || []).map(function (s) { return '<a href="' + esc(s.url) + '" rel="noopener nofollow" target="_blank">' + esc(s.label) + '</a>'; }).join(' · ') +
      ' · 계산 결과는 참고용 추정치입니다.</p>';

    renderLadder(p, r);
  }

  function renderLadder(p, base) {
    var ladder = SM.priceLadder({ platformId: p.id, price: base.price, fx: state.fx, options: state.options[p.id],
      plan: state.plan, rbTier: state.rbTier, markupPercent: state.markupPct / 100 });
    var max = 0;
    ladder.forEach(function (l) { max = Math.max(max, l.netKRW); });
    var rows = ladder.map(function (l) {
      var w = max > 0 ? Math.max(2, Math.round(l.netKRW / max * 100)) : 0;
      var isBase = Math.abs(l.multiplier - 1) < 0.001;
      return '<tr><td class="num">' + money(l.price, p.currency) + (isBase ? ' <span class="pill ok">현재</span>' : '') + '</td>' +
        '<td><div class="bar-track" style="max-width:220px"><div class="bar-fill' + (isBase ? '' : ' alt') + '" style="width:' + w + '%"></div></div></td>' +
        '<td class="r num">' + fmtKRW(l.netKRW) + '</td><td class="r num">' + (l.netRate == null ? '–' : fmtPct(l.netRate)) + '</td></tr>';
    }).join('');
    $('ladder-out').innerHTML = '<div class="table-wrap"><table class="data"><thead><tr>' +
      '<th>판매가</th><th>비교</th><th class="r">실수령</th><th class="r">마진율</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  // ---------- 플랫폼 비교 ----------
  function renderCompareList() {
    var html = '';
    SM.platforms().forEach(function (p) {
      var on = state.compareIds.indexOf(p.id) >= 0;
      html += '<label class="check"><input type="checkbox" data-cmp="' + esc(p.id) + '"' + (on ? ' checked' : '') + '>' +
        '<span>' + esc(p.nameKo) + ' <span class="note" style="display:inline">' + esc(p.name) + ' · ' + esc(p.groupKo) + '</span></span></label>';
    });
    $('cmp-list').innerHTML = html;
  }

  function renderCompare() {
    var ids = state.compareIds.length ? state.compareIds : SM.platforms().map(function (p) { return p.id; });
    var rows = SM.compare({ priceKRW: priceKRW(), unitsPerMonth: state.units, fx: state.fx, platformIds: ids,
      options: state.options, plans: {}, rbTier: state.rbTier, markupPercent: state.markupPct / 100,
      licensePrice: state.cur === 'USD' ? state.price : SM.convert(state.price, state.cur, 'USD', state.fx) });

    var priced = rows.filter(function (r) { return r.basis === 'product_price'; });
    var others = rows.filter(function (r) { return r.basis !== 'product_price'; });
    var max = 0;
    priced.forEach(function (r) { max = Math.max(max, r.netKRW); });
    var best = priced.length ? priced[0] : null;

    var bars = priced.map(function (r) {
      var w = max > 0 ? Math.max(2, Math.round(r.netKRW / max * 100)) : 0;
      return '<div class="bar-row"><div class="bar-name">' + esc(r.platformName) +
        (best && r.platformId === best.platformId ? ' <span class="tag">최고</span>' : '') + '</div>' +
        '<div class="bar-track"><div class="bar-fill' + (best && r.platformId === best.platformId ? '' : ' alt') + '" style="width:' + w + '%"></div></div>' +
        '<div class="bar-amt">' + fmtKRW(r.netKRW) + '</div></div>';
    }).join('');

    var tableRows = priced.map(function (r) {
      return '<tr><td><b>' + esc(r.platformName) + '</b> <span class="muted small">' + esc(r.nameEn) + '</span></td>' +
        '<td class="r num">' + money(r.price, r.currency) + '</td>' +
        '<td class="r num">' + (r.effectiveFeeRate == null ? '–' : fmtPct(r.effectiveFeeRate)) + '</td>' +
        '<td class="r num">' + fmtKRW(r.netKRW) + '</td>' +
        '<td class="r num">' + fmtKRW(r.monthlyNetKRW) + '</td></tr>';
    }).join('');

    var otherRows = others.map(function (r) {
      return '<tr><td><b>' + esc(r.platformName) + '</b></td><td class="r num">' + fmtKRW(r.netKRW) + '</td>' +
        '<td class="r num">' + fmtKRW(r.monthlyNetKRW) + '</td><td class="small muted">' +
        (r.basis === 'flat' ? '상품당 정액' : '라이선스 1건 기준') + '</td></tr>';
    }).join('');

    var html = '';
    if (!priced.length) {
      html += '<p class="muted">비교할 플랫폼을 하나 이상 선택하세요.</p>';
    } else {
      html += '<div class="bars">' + bars + '</div>';
      html += '<div class="legend"><span><i style="background:var(--accent)"></i>가장 많이 남는 곳</span>' +
        '<span><i style="background:#9ca3af"></i>나머지</span><span>판매가 ' + fmtKRW(priceKRW()) + ' 기준 · 월 ' + state.units + '건</span></div>';
      html += '<div class="table-wrap mt16"><table class="data"><thead><tr><th>플랫폼</th><th class="r">플랫폼 통화 판매가</th>' +
        '<th class="r">수수료율</th><th class="r">건당 실수령</th><th class="r">월 순수익</th></tr></thead><tbody>' + tableRows + '</tbody></table></div>';
      if (best) {
        html += '<div class="notice info mt16"><b>' + esc(best.platformName) + '</b> 기준 건당 ' + fmtKRW(best.netKRW) +
          ' · 같은 가격이라면 1위와 꼴찌의 차이는 건당 ' + fmtKRW(priced[0].netKRW - priced[priced.length - 1].netKRW) +
          '입니다. (수수료율만 보면 놓치는 고정비 차이까지 반영한 값)</div>';
      }
    }
    if (otherRows) {
      html += '<div class="card-head mt24"><h2>가격과 무관한 단위 수익</h2><span class="hint">정액·로열티 구조</span></div>' +
        '<div class="table-wrap"><table class="data"><thead><tr><th>플랫폼</th><th class="r">건당</th><th class="r">월 순수익</th><th>기준</th></tr></thead><tbody>' + otherRows + '</tbody></table></div>';
    }
    $('cmp-out').innerHTML = html;
  }

  // ---------- 목표 역산 ----------
  function renderTarget() {
    var p = SM.getPlatform(state.platformId);
    var input = buildInput(p);
    var base = SM.compute(input);
    var goal = SM.unitGoal(buildInput(p, { targetNetKRW: state.targetNet }));
    var solve = SM.solvePrice({ platformId: p.id, targetNetKRW: state.targetNet, fx: state.fx,
      options: state.options[p.id], plan: state.plan, rbTier: state.rbTier,
      markupPercent: state.markupPct / 100, licensePrice: input.licensePrice });

    var html = '<div class="grid-2">';
    html += '<div><h3 style="font-size:15px">① 지금 가격으로 팔면</h3>' +
      (goal.ok ?
        '<p class="net-amount num mt8">' + goal.unitsPerMonth + '<small>건 / 월</small></p>' +
        '<p class="net-sub">월 ' + fmtKRW(state.targetNet) + '을 받으려면 필요한 판매량<br>' +
        '하루 ' + goal.unitsPerDay + '건 · 주 ' + goal.unitsPerWeek + '건 · 건당 ' + fmtKRW(goal.netPerUnitKRW) + '</p>' +
        '<table class="fees mt16"><tbody>' +
        '<tr><td>필요 월 매출</td><td class="amt">' + fmtKRW(goal.monthlyGrossKRW) + '</td></tr>' +
        '<tr><td>그때 플랫폼에 내는 수수료</td><td class="amt">' + fmtKRW(goal.monthlyFeeKRW) + '</td></tr>' +
        '<tr class="total"><td>내 통장에 남는 금액</td><td class="amt">' + fmtKRW(state.targetNet) + '</td></tr></tbody></table>'
        : '<p class="notice danger mt8">이 조건에서는 판매 1건당 남는 금액이 없어 목표를 채울 수 없습니다. 판매가를 올리거나 플랫폼을 바꾸세요.</p>');
    html += '</div>';

    html += '<div><h3 style="font-size:15px">② 가격을 올린다면</h3>' +
      (solve.ok ?
        '<p class="net-amount num mt8">' + money(solve.price, solve.currency) + '<small>/ 건</small></p>' +
        '<p class="net-sub">' + fmtKRW(solve.priceKRW) + ' · 이 가격이면 1건당 ' + fmtKRW(solve.netKRW) +
        '이 남아 목표 금액을 1건 차이 없이 맞춥니다<br>지금 가격과 차이: ' + fmtKRW(solve.priceKRW - base.priceKRW) + '</p>' +
        '<p class="small muted mt8">※ ' + esc(p.nameKo) + ' 기준, 목표 실수령 ' + fmtKRW(state.targetNet) + '/월</p>'
        : '<p class="notice danger mt8">이 플랫폼은 가격을 올려도 수익이 늘지 않는 구조입니다(정액·로열티). ①의 판매량으로 목표를 맞추세요.</p>');
    html += '</div></div>';
    $('target-out').innerHTML = html;
  }

  // ---------- 정산 캘린더 ----------
  function renderPayout() {
    var p = SM.getPlatform(state.platformId);
    var input = buildInput(p);
    var todayISO = new Date().toISOString().slice(0, 10);
    var sched = SM.payoutSchedule(buildInput(p, { todayISO: todayISO }));
    var box = $('payout-out');
    if (!sched.ok) { box.innerHTML = '<p class="muted">정산 정보를 계산할 수 없습니다.</p>'; return; }

    var items = sched.events.map(function (e) {
      return '<div class="payout-item"><div class="payout-date num">' + esc(e.date) + '<small>' + esc(sched.cadenceLabel) + '</small></div>' +
        '<div><b class="num">' + fmtKRW(e.receivedKRW) + '</b>' +
        '<div class="small muted">정산액 ' + fmtKRW(e.amountKRW) + ' · 판매 ' + e.periodUnits + '건' +
        (e.withdrawFeeKRW ? ' · 출금 비용 ' + fmtKRW(e.withdrawFeeKRW) : '') + '</div>' +
        (e.note ? '<div class="payout-note">' + esc(e.note) + '</div>' : '') + '</div>' +
        '<div>' + (e.belowMin ? '<span class="pill warn">최소 미달</span>' : '<span class="pill ok">입금 예상</span>') + '</div></div>';
    }).join('');

    box.innerHTML = '<div class="grid-2"><div>' +
      '<h3 style="font-size:15px">다음 정산 ' + sched.events.length + '회</h3>' +
      '<p class="small muted mt8">지급 방식: ' + esc(sched.method) + '</p>' +
      '<div class="payout-list mt16">' + items + '</div>' +
      '</div><div>' +
      '<h3 style="font-size:15px">' + esc(p.nameKo) + ' 정산 조건</h3>' +
      '<table class="fees"><tbody>' +
      '<tr><td>정산 주기</td><td class="amt">' + esc(sched.cadenceLabel) + '</td></tr>' +
      '<tr><td>최소 지급액</td><td class="amt">' + (sched.minKRW > 0 ? fmtKRW(sched.minKRW) : '없음') + '</td></tr>' +
      '<tr><td>보류 기간</td><td class="amt">' + (p.payout.holdDays ? p.payout.holdDays + '일' : '없음') + '</td></tr>' +
      '<tr><td>출금·환전 비용</td><td class="amt">' + (p.payout.withdrawPercent ? p.payout.withdrawPercent + '%' : '없음') + '</td></tr>' +
      '</tbody></table>' +
      '<p class="notice">' + esc(sched.note || '') + '</p>' +
      '<p class="small muted mt8">판매가 매달 일정하다고 가정한 추정치입니다. 실제 지급일은 공휴일·플랫폼 심사에 따라 달라집니다.</p>' +
      '</div></div>';
  }

  // ---------- Pro: 내 상품 ----------
  function renderPro() {
    var box = $('pro-out');
    if (!IS_PRO) {
      box.innerHTML =
        '<div class="feature-grid">' +
        '<div class="feature"><b>여러 상품 한 번에</b><span>상품을 최대 20개 저장하고 플랫폼별 실수령을 표로 비교합니다.</span></div>' +
        '<div class="feature"><b>CSV 내보내기</b><span>엑셀·구글시트로 바로 여는 정산표. 세무·장부 정리에 그대로 씁니다.</span></div>' +
        '<div class="feature"><b>내 요율 직접 입력</b><span>Shopify 플랜, PayPal, 국내 PG처럼 목록에 없는 수수료 구조도 계산합니다.</span></div>' +
        '<div class="feature"><b>인쇄용 리포트</b><span>가격 결정 근거를 한 장으로 출력해 남겨 둘 수 있습니다.</span></div>' +
        '</div>' +
        '<div class="center mt16"><p class="price-tag">$9 <small>1회 결제 · 평생 사용</small></p>' +
        '<p class="small muted mt8">결제는 Gumroad에서 안전하게 처리되며, 결제 후 Pro 파일을 바로 받습니다.</p>' +
        '<p class="mt16"><a class="btn primary" href="' + esc(PURCHASE_URL) + '" rel="noopener" target="_blank">Pro 구매하기</a></p>' +
        '<p class="small muted mt16">Pro는 결제 후 내려받는 단일 파일이라 인터넷 없이도 열립니다.</p></div>';
      return;
    }
    // Pro 빌드
    var rows = state.products.map(function (pr, i) {
      var pl = SM.getPlatform(pr.platformId) || SM.getPlatform('custom');
      var r = SM.compute({ platformId: pr.platformId, price: pr.price, fx: pr.fx || state.fx, unitsPerMonth: pr.units || 0 });
      return '<tr><td>' + esc(pr.name) + '</td><td>' + esc(pl.nameKo) + '</td>' +
        '<td class="r num">' + money(pr.price, pl.currency) + '</td>' +
        '<td class="r num">' + (r.ok ? fmtKRW(r.netKRW) : '–') + '</td>' +
        '<td class="r num">' + (r.ok ? fmtKRW(r.monthlyNetKRW) : '–') + '</td>' +
        '<td><button class="btn small" data-del="' + i + '">삭제</button></td></tr>';
    }).join('');
    box.innerHTML =
      '<div class="grid-2"><div><h3 style="font-size:15px">상품 추가</h3>' +
      '<div class="field mt8"><label for="p-name">상품명</label><input id="p-name" type="text" placeholder="예: 2027 예산 플래너"></div>' +
      '<div class="field"><label for="p-platform">플랫폼</label><select id="p-platform">' +
      SM.platforms().map(function (p) { return '<option value="' + p.id + '">' + esc(p.nameKo) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="input-row"><div class="field" style="flex:1"><label for="p-price">판매가(플랫폼 통화)</label><input id="p-price" type="text" inputmode="decimal" value="9.99"></div>' +
      '<div class="field" style="flex:1"><label for="p-units">월 판매량</label><input id="p-units" type="text" inputmode="numeric" value="10"></div></div>' +
      '<div class="btns"><button class="btn primary" id="p-add">추가</button>' +
      '<button class="btn" id="p-csv">CSV 내보내기</button><button class="btn" id="p-print">인쇄용 리포트</button></div>' +
      '<p class="small muted mt8">최대 20개. 이 브라우저에만 저장되며 서버로 전송되지 않습니다.</p></div>' +
      '<div><h3 style="font-size:15px">저장한 상품 ' + state.products.length + '개</h3>' +
      (rows ? '<div class="table-wrap mt8"><table class="data"><thead><tr><th>상품</th><th>플랫폼</th><th class="r">판매가</th><th class="r">건당</th><th class="r">월</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<p class="muted small mt8">아직 저장한 상품이 없습니다.</p>') +
      '</div></div>';
    bindPro();
  }

  function bindPro() {
    var add = $('p-add');
    if (add) {
      add.addEventListener('click', function () {
        var name = ($('p-name').value || '').trim() || '이름 없는 상품';
        if (state.products.length >= 20) { alert('상품은 최대 20개까지 저장할 수 있습니다.'); return; }
        state.products.push({
          name: name,
          platformId: $('p-platform').value,
          price: parseNum($('p-price').value, 0),
          units: parseNum($('p-units').value, 0),
          fx: state.fx
        });
        saveProducts(); renderPro();
      });
    }
    var csv = $('p-csv');
    if (csv) {
      csv.addEventListener('click', function () {
        var lines = [['상품', '플랫폼', '판매가', '통화', '건당 실수령(원)', '월 판매량', '월 순수익(원)'].join(',')];
        state.products.forEach(function (pr) {
          var pl = SM.getPlatform(pr.platformId);
          var r = SM.compute({ platformId: pr.platformId, price: pr.price, fx: pr.fx || state.fx, unitsPerMonth: pr.units || 0 });
          lines.push([pr.name, pl.nameKo, pr.price, pl.currency, r.ok ? r.netKRW : 0, pr.units || 0, r.ok ? r.monthlyNetKRW : 0]
            .map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','));
        });
        download('sellermargin-products.csv', '\ufeff' + lines.join('\n'), 'text/csv;charset=utf-8');
      });
    }
    var pr = $('p-print');
    if (pr) { pr.addEventListener('click', function () { window.print(); }); }
    Array.prototype.forEach.call(document.querySelectorAll('[data-del]'), function (btn) {
      btn.addEventListener('click', function () {
        state.products.splice(parseInt(btn.getAttribute('data-del'), 10), 1);
        saveProducts(); renderPro();
      });
    });
  }

  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  // ---------- 탭 ----------
  function selectTab(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-tab') === id ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.panel'), function (p) {
      p.hidden = p.id !== 'tab-' + id;
    });
    if (id === 'compare') { renderCompareList(); renderCompare(); }
    if (id === 'target') { renderTarget(); }
    if (id === 'payout') { renderPayout(); }
    if (id === 'pro') { renderPro(); }
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }

  function renderAll() {
    renderOptions();
    renderCalc();
    var active = document.querySelector('.tab[aria-selected="true"]');
    if (active) { selectTab(active.getAttribute('data-tab')); }
  }

  // ---------- 초기화 ----------
  function init() {
    SM.setData(window.PLATFORM_DATA);
    loadState();
    if (!state.fx) { state.fx = SM.getData().meta.fx.usdKrw; }

    // 링크로 플랫폼을 지정해 들어올 수 있게 (?platform=etsy&price=9.99&cur=USD)
    try {
      var qs = new URLSearchParams(location.search || '');
      if (qs.get('platform') && SM.getPlatform(qs.get('platform'))) { state.platformId = qs.get('platform'); }
      if (qs.get('price')) { state.price = parseNum(qs.get('price'), state.price); }
      if (qs.get('cur') === 'USD' || qs.get('cur') === 'KRW') { state.cur = qs.get('cur'); }
    } catch (e) { /* 구형 브라우저 */ }

    if (IS_PRO && document.title.indexOf('Pro') < 0) { document.title += ' · Pro'; }
    $('in-price').value = state.price;
    $('in-currency').value = state.cur;
    $('in-units').value = state.units;
    $('in-fx').value = state.fx;
    $('in-target').value = state.targetNet;

    renderPlatformSelect();
    renderOptions();
    renderCalc();

    $('in-price').addEventListener('input', function () {
      state.price = parseNum(this.value, 0); saveState(); renderAll();
    });
    $('in-currency').addEventListener('change', function () {
      state.cur = this.value; saveState(); renderAll();
    });
    $('in-units').addEventListener('input', function () {
      state.units = parseNum(this.value, 0); saveState(); renderAll();
    });
    $('in-fx').addEventListener('input', function () {
      state.fx = parseNum(this.value, null); saveState(); renderAll();
    });
    $('in-platform').addEventListener('change', function () {
      state.platformId = this.value; saveState(); renderAll();
    });
    $('in-target').addEventListener('input', function () {
      state.targetNet = parseNum(this.value, 0); saveState(); renderTarget();
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.getAttribute && t.getAttribute('data-opt')) {
        var id = t.getAttribute('data-opt');
        state.options[state.platformId] = state.options[state.platformId] || {};
        state.options[state.platformId][id] = t.checked;
        saveState(); renderAll();
      }
      if (t.id === 'in-plan') { state.plan = t.value; saveState(); renderAll(); }
      if (t.id === 'in-rbtier') { state.rbTier = t.value; saveState(); renderAll(); }
      if (t.getAttribute && t.getAttribute('data-cmp')) {
        var pid = t.getAttribute('data-cmp');
        var idx = state.compareIds.indexOf(pid);
        if (t.checked && idx < 0) { state.compareIds.push(pid); }
        if (!t.checked && idx >= 0) { state.compareIds.splice(idx, 1); }
        saveState(); renderCompare();
      }
    });
    document.addEventListener('input', function (e) {
      if (e.target.id === 'in-markup') {
        state.markupPct = parseNum(e.target.value, 20); saveState(); renderCalc();
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      t.addEventListener('click', function () { selectTab(t.getAttribute('data-tab')); });
    });
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('hashchange', function () {
        var h = (location.hash || '').replace('#', '');
        if (['calc', 'compare', 'target', 'payout', 'pro'].indexOf(h) >= 0) { selectTab(h); }
      });
    }
    var hash = (location.hash || '').replace('#', '');
    if (['calc', 'compare', 'target', 'payout', 'pro'].indexOf(hash) >= 0) { selectTab(hash); }
    else { selectTab('calc'); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
