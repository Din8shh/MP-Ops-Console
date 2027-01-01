/* The Kharif season pages in the Field look: Daily recap, Insights (season, month, week, yesterday), Cumulative, Products,
   MP products and Leaders. It only draws: recapAgg(), insAgg(), insWeekAgg(), insMonthAgg(), productAgg(), mppAgg(),
   oplbA() and the picture exports all live in index.html, so the classic pages and these always print the same figures. */
export function pages(F, K) {
  const { U, live, P, gr, delta, ranks, lim, moreB, call, mobC, bnr, skel, failed, esc, nf, pf, d1, dt, pl, ic, bt, ba, sq, chip, segc, mt, stk, donut, pn, hd, kt, sel, emp, mw, nice, bars, spark, lines, lgd, list, nameC } = F;
  const { PG, SN, nm, see, fillF } = K;
  const {
    state, STATE_NAMES, titleCase, track, gateAllowsState, gateCanSwitchStates, gateDefaultState, dataDayTxt, SNAKE, SNAKE_FYS, SNAKE_LEN, snakeDenseFor, snakeTodayOff, snakeOffLabel, snakeOffToDate, snakeDateToOff,
    recapAgg, insAgg, insSignals, INS_SIG, insDaySignals, insDayAgg, INS_DAY, insWeekAgg, insWeekWindow, insMonthAgg, insMonthWindow, insMonthISO, insISO, insWeekProducts, insMonthProducts, insWeekSegments,
    insMonthSegments, insMonthSrc, insMonthPaste, insTxRange, insProdTrend, INS_STATES, INS_SEGS, INS_TERR_MIN, INS_MON_FULL, insJunkTerr, insMach, wkpDated, wkpShiftNote, wkpSourceNote, wkpRangeLabel,
    monSourceNote, monSettled, monRefused, monResolve, apmSplit, apmSeriesFor, APM, PROD, TX, WKP, MON, MPP, OPLB, productAgg, mppAgg, oplbA, oplbCiBoard, scLangs, SC_M, CONTEST, oplbPretty,
  } = live;
  const SC = ['#a9b7af', '#6a4fc4', '#e8690b'], // two seasons ago, last season, this season
    SCD = ['#a9b7af', '#c4b5f3', '#ffb066'], // the same three on dark green
    CO = c => (c === 'UPL' ? 'o' : 't'),
    FY = k => SNAKE_FYS[k].label,
    lc0 = s => (s ? s[0].toLowerCase() + s.slice(1) : ''),
    brand = s => esc(String(s || '').replace(/_/g, ' ')),
    col12 = n => (U.mob ? 12 : n),
    dot = (t = '') => `<em style="font-size:18px;letter-spacing:0"> ${t}</em>`,
    q = (t, b) => pn(12, hd(t) + `<p style="color:var(--mu);font-size:14px;line-height:1.55;max-width:980px">${b}</p>`),
    note = (t, c = 'n', st = '') => `<p class="note ${c}"${st ? ` style="${st}"` : ''}>${t}</p>`,
    k4 = inner => `<div class="${U.mob ? 'k2' : 's5'}" style="${U.mob ? '' : 'display:grid;grid-template-columns:1fr 1fr;gap:14px'}">${inner}</div>`,
    sg1 = (v, n = 1) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(n)}`,
    two = (a, b) => `<div class="two"><div>${a}</div><div>${b}</div></div>`;
  const need = (X, load) => {
    if (!X.loaded && !X.loading && !X.error) setTimeout(load, 0);
  };
  const wait = (X, what, act) => (X.error ? `<div class="emp">${what} did not load.<br>${ba(act, 'Try again', 'btn')}</div>` : `<div class="sk" role="status" aria-label="Loading ${esc(what)}" style="height:150px;border-radius:16px"></div>`);
  const png = (id, file) => ba('dlcard', ic('dl', 15) + 'PNG', 'btn', `data-id="${id}" data-file="${esc(id + '_' + file)}" title="Download this as a picture for a slide"`);
  const pngC = kind => ba('dlChart', ic('dl', 15) + 'PNG', 'btn', `data-kind="${kind}" title="Download this chart as a picture"`);
  const stN = c => (c === 'ALL' || !c ? 'All India' : SN(c));
  let A = null,
    R = null;

  /* ================= Daily recap ================= */
  function pgRecap() {
    const mob = U.mob,
      r = R,
      day = dataDayTxt(),
      tp = r.topProduct,
      tc = r.topCrop;
    const wordP = r.pReady ? [tp && `${brand(tp.disp)} was the top product`, tc && `${esc(tc.crop)} the top crop`].filter(Boolean).join(' and ') : '';
    const hero = pn(
      col12(7),
      `<em>${esc(day)}</em><p style="font-size:${mob ? 22 : 28}px;line-height:1.25;font-weight:600;letter-spacing:-.02em;margin-top:6px">${nf(r.ranY)} of ${nf(r.deployed)} machines ran across ${pl(r.activeStates, 'state')} and sprayed ${nf(r.acresY)} acres.</p><p style="margin-top:8px;color:#3d1f00;font-size:15px">${r.topState && r.topState.acres > 0 ? `${esc(r.topState.name)} led with ${nf(r.topState.acres)} ac. ` : ''}${wordP ? wordP + '.' : ''}</p><div style="height:18px"></div><div class="two" style="gap:14px"><div><em>Machines ran</em><div class="hu" style="font-size:${mob ? 44 : 58}px">${nf(r.ranY)}</div><em>UPL ${nf(r.ranUpl)} · SWAL ${nf(r.ranSwal)}${r.ranOpen ? ' · Open ' + nf(r.ranOpen) : ''}</em></div><div><em>Acres sprayed</em><div class="hu" style="font-size:${mob ? 44 : 58}px">${nf(r.acresY)}</div></div></div>`,
      'or',
    );
    const no = PROD.error ? 'did not load' : 'loading';
    const small = [
      kt('Product-scanned acres', r.pReady ? nf(r.prodTotY) : '—', r.pReady ? 'ac' : '', r.pReady ? 'yesterday, from the product tab' : no),
      kt('Flagged breakdown', nf(r.bdY), '', 'across all states'),
      kt('Top state', r.topState ? esc(r.topState.name) : '—', '', r.topState ? `${pl(r.topState.ran, 'machine')} ran · ${nf(r.topState.acres)} ac` : ''),
      kt('Top product', r.pReady ? (tp ? brand(tp.disp) : 'None') : '—', '', r.pReady ? (tp ? `${tp.company} · ${nf(tp.y)} ac scanned, on ${esc(lc0(tp.crop))}` : 'nothing scanned yesterday') : no),
    ];
    const pc = (t, L, f) => pn(col12(4), hd(t, 'acres scanned yesterday') + (r.pReady ? (L.length ? ranks(L.slice(0, lim('rc' + t, 8)).map(f), { f: nf, u: 'ac' }) + moreB('rc' + t, L.length, 8) : emp('Nothing was scanned yesterday.')) : wait(PROD, 'The product sheet', 'productretry')));
    return gr(
      hero +
        k4(small.join('')) +
        pn(col12(4), hd('States', 'by acres sprayed') + ranks(r.states.map(s => [esc(s.name), s.acres, nf(s.ran) + ' machines ran']), { f: nf, u: 'ac' })) +
        pc('Top products', r.prodList, p => [brand(p.disp), p.y, `${p.company} · ${esc(p.crop)}`, [[1, CO(p.company)]]]) +
        pc('Top crops', r.cropList, c => [esc(c.crop), c.total, c.UPL && c.SWAL ? `UPL ${nf(c.UPL)} · SWAL ${nf(c.SWAL)}` : c.UPL ? 'UPL' : 'SWAL', [[c.UPL, 'o'], [c.SWAL, 't']]]),
    );
  }

  /* ================= Insights ================= */
  const MODES = ['season', 'month', 'week', 'yday'],
    mode = () => (MODES.includes(state.insMode) ? state.insMode : 'season');
  const MD = d => dt(insISO(d)),
    weekT = w => (w.d0.getMonth() === w.d1.getMonth() ? `${w.d0.getDate()} to ${MD(w.d1)}` : `${MD(w.d0)} to ${MD(w.d1)}`),
    monT = m => `${INS_MON_FULL[m.d0.getMonth()]} ${m.d0.getFullYear()}`;
  const people = () => {
    const uniq = (L, k) => [...new Set(L.map(m => String(m[k] || '').trim()).filter(v => v && !insJunkTerr(v)))].sort((a, b) => a.localeCompare(b)),
      rows = A.dep || [],
      ams = uniq(rows, 'am'),
      am = ams.includes(state.insAm) ? state.insAm : '',
      cos = uniq(am ? rows.filter(m => String(m.am || '').trim() === am) : rows, 'co'),
      co = cos.includes(state.insCo) ? state.insCo : '';
    return { ams, am, cos, co };
  };
  const src = () => `<div class="nt s12">Machines ${esc(live.lastUpdated || '—')} · season ${esc(SNAKE.at || '—')} · products ${esc(PROD.at || '—')} ${ba('insrefresh', 'Reload', 'btn', 'style="margin-left:8px"')}</div>`;
  function insTop() {
    const m = mode(),
      T = { season: 'The season so far' + (A.season ? ', through ' + esc(A.season.label) : ''), month: 'One completed calendar month', week: 'One completed week, Saturday to Friday', yday: `${dataDayTxt()}, from the machine sheet` };
    return `<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:14px">${segc('insm', [['season', 'Season'], ['month', 'Month'], ['week', 'Week'], ['yday', 'Yesterday']], m, 'dk w')}<em>${T[m]}${A.scoped ? ` · ${esc(A.og)} only` : ''}</em></div>`;
  }
  const TONE = t => (t === 'good' ? 't' : t === 'bad' ? 'r' : 'a');
  const sgRow = (k, title, detail, frac, own, drill) =>
    `<div class="sig"><i class="sg-${k}">${k === 'r' ? '▼' : k === 't' ? '▲' : k === 'b' ? ic('cloud', 15) : '●'}</i><div><b>${title}</b><p>${detail}</p>${frac != null ? mt(100 * frac, k) : ''}${own && own.name ? `<div class="own"><span><em>${esc(own.role)}</em> <b style="display:inline;font-size:13.5px">${nm(own.name)}</b></span>${call(titleCase(own.name), own.phone)}</div>` : ''}${drill && !A.gst && gateAllowsState(drill) ? bt('insst', drill, `Open ${esc(SN(drill))} ${ic('rt', 14)}`, 'btn', 'style="margin-top:6px"') : ''}</div></div>`;
  const sigs = L => L.map(x => sgRow(TONE(x.tone), esc(x.title), esc(x.detail), x.frac, x.owner, x.drill)).join('');
  const sigMore = (key, n, open) => (open || n > 0 ? ba('insmore', (open ? 'Show fewer ' : `Show ${n} more `) + ic(open ? 'up' : 'ch', 15), 'xp', `data-key="${key}" aria-expanded="${open}"`) : '');
  function sigCard(key, t, s, rows, top) {
    if (!rows.length) return '';
    const open = !!(state.insMore && state.insMore[key]),
      vis = open ? rows : top;
    return [pn, t, s, sigs(vis) + sigMore(key, rows.length - vis.length, open)];
  }
  const perHero = (W, lab, cells) =>
    pn(col12(7), `<em>${lab}</em><div class="hu" style="font-size:${U.mob ? 52 : 68}px">${nf(W.acres)}${dot('ac')}</div><div style="display:flex;gap:8px 22px;flex-wrap:wrap;margin-top:12px;font-size:16px">${cells.filter(c => c[0] != null).map(([p, b]) => `<span>${delta(p)} <em>${b}</em></span>`).join('')}</div>`, 'or');
  const side = L =>
    pn(col12(5), `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 14px">${L.map(([l, v, s]) => `<div><em style="font-size:13px">${l}</em><b style="display:block;font-size:${U.mob ? 24 : 30}px;letter-spacing:-.03em;line-height:1.15">${v}</b>${s ? `<em style="font-size:12.5px">${s}</em>` : ''}</div>`).join('')}</div>`, 'dg');
  /* where the period left the season: both measures, because the percentage and the acres can move apart */
  function posCard(X, per, la, lb, ctl) {
    const p = X.pos;
    if (!p || p.pct0 == null || p.pct1 == null || p.ac0 == null || p.ac1 == null) return '';
    const dP = p.pct1 - p.pct0,
      dA = p.ac1 - p.ac0,
      ah = p.pct1 >= 0,
      noun = ah ? 'lead' : 'gap',
      w = ok => (ok ? (ah ? 'grew' : 'narrowed') : ah ? 'shrank' : 'widened'),
      wp = w(dP >= 0),
      wa = w(dA <= 0),
      ac = v => `${nf(Math.abs(v))} ac ${v >= 0 ? 'behind' : 'ahead'}`,
      txt =
        dP >= 0 === dA <= 0
          ? `The season ${noun} ${wp} over ${per}, by ${Math.abs(dP).toFixed(1)} points and by ${nf(Math.abs(dA))} acres.`
          : `The two measures disagree. As a percentage the ${noun} ${wp} by ${Math.abs(dP).toFixed(1)} points, but counted in acres it ${wa} by ${nf(Math.abs(dA))}. Both are true: this season grew faster than the difference between the two seasons did.`;
    const c = (l, v, s) => `<div><em>${l}</em><b style="display:block;font-size:30px;letter-spacing:-.03em">${sg1(v)}%</b><em>${s}</em></div>`;
    return pn(col12(5), hd(`Where the ${ctl.w} left the season`, 'against last season', ctl.b) + `<div style="display:grid;grid-template-columns:1fr 24px 1fr;gap:8px;align-items:center">${c(la, p.pct0, ac(p.ac0))}<span style="color:var(--ac)">${ic('arr', 20)}</span>${c(lb, p.pct1, ac(p.ac1))}</div>${note(txt, 'n', 'margin-top:14px')}`);
  }
  /* paired columns: [label, this season, last season, small text] */
  function pairs(L, W, H) {
    const m = nice(Math.max(1, ...L.flatMap(x => [x[1] || 0, x[2] || 0]))),
      bw = W / L.length,
      top = 26,
      ax = 40,
      Y = v => ((H - ax - top) * (v || 0)) / m,
      k = Math.min(bw * 0.36, 54);
    let o = '';
    for (const g of [m / 2, m]) {
      const y = top + (H - ax - top) * (1 - g / m);
      o += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" class="gl"/><text x="0" y="${y - 4}" class="ax" font-size="12.5">${nf(g)}${g === m ? ' ac' : ''}</text>`;
    }
    L.forEach(([l, a, b, s], i) => {
      const x = i * bw + bw / 2,
        bar = (X, v, c) => `<rect x="${X.toFixed(1)}" y="${(H - ax - Math.max(1.5, Y(v))).toFixed(1)}" width="${k.toFixed(1)}" height="${Math.max(1.5, Y(v)).toFixed(1)}" rx="4" ${c}/>`;
      o += `<g data-tip="${esc(`${l}\nThis season: ${nf(a)} ac\nLast season: ${b == null ? '—' : nf(b) + ' ac'}`)}">${bar(x - k - 1.5, b, 'fill="#c4b5f3"')}${bar(x + 1.5, a, 'class="bl"')}<text x="${x}" y="${(H - ax - 7 - Math.max(Y(a), Y(b))).toFixed(1)}" text-anchor="middle" class="ax on" font-size="12.5">${nf(a)}${b && !U.mob ? `<tspan class="ax" font-weight="400"> ${a >= b ? '+' : '−'}${Math.abs(Math.round((a / b) * 100 - 100))}%</tspan>` : ''}</text><text x="${x}" y="${H - 22}" text-anchor="middle" class="ax on" font-size="13">${l}</text><text x="${x}" y="${H - 6}" text-anchor="middle" class="ax" font-size="12.5">${s}</text><rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/></g>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block" role="img" aria-label="This season beside last season">${o}</svg>`;
  }
  const stBtn = x => nameC(A.gst || !gateAllowsState(x.code) ? esc(x.name) : bt('insst', x.code, esc(x.name), 'mcb'));
  const stTab = (S, share, on, tot, k) =>
    list({
      min: 860,
      nocut: 1,
      cols: [
        { h: 'State', f: { s: stBtn } },
        { h: 'Acres', n: 1, c: 'Acres', f: { s: x => `<b>${nf(x.ac)}</b>` } },
        { h: share, c: share, w: 2, f: { s: x => `<span class="ob"><span style="display:flex;gap:8px;align-items:center"><span style="flex:1">${mt(P(x.ac, tot))}</span><em style="margin:0;min-width:34px;text-align:right">${pf(P(x.ac, tot))}</em></span></span>` } },
        { h: on, n: 1, c: on, f: { s: x => delta(x[k]) } },
        { h: 'On last year', n: 1, c: 'On last year', f: { s: x => delta(x.yoy) } },
        { h: 'Machines a day', n: 1, c: 'Machines a day', f: { s: x => (x.mach == null ? '—' : nf(x.mach)) } },
      ],
      nodes: S.map(r => ({ l: 's', r })),
    });
  /* the products of a week or a month, from whichever tab holds them */
  function prodCard(X, t, cover, ctl, top, foot, notes) {
    const big = Math.max(...X.products.map(p => p.ac)),
      hasM = X.prevTotal > 0,
      mom = p => (p.mom == null ? '' : p.prev < p.ac * 0.05 ? ` · from ${nf(p.prev)} ac` : ` · ${p.mom >= 0 ? '▲' : '▼'} ${Math.abs(p.mom).toFixed(0)}%`),
      n = top,
      T = X.products.slice(0, n),
      h = Math.ceil(T.length / 2),
      row = p => [brand(p.disp), p.ac, `${p.company} · ${pf(P(p.ac, X.total))}${hasM ? mom(p) : ''}`, [[1, CO(p.company)]]],
      rest = X.products.length - T.length,
      L = (a, b) => ranks(T.slice(a, b).map(row), { f: nf, from: a, max: big });
    return pn(
      12,
      hd(t, cover, ctl) +
        (notes && notes.top ? note(notes.top, 'a', 'margin-bottom:14px') : '') +
        `<div class="band"><div><em>Product acres</em><b>${nf(X.total)}</b><em>${hasM ? `${delta((X.total / X.prevTotal) * 100 - 100)} on ${esc(X.prevName)}` : pl(X.crops.length, 'crop')}</em></div><div><em>UPL</em><b>${nf(X.upl)}</b><em>${pf(P(X.upl, X.total))}</em></div><div><em>SWAL</em><b>${nf(X.swal)}</b><em>${pf(P(X.swal, X.total))}</em></div><div><em>Top crop</em><b>${X.crops.length ? esc(X.crops[0].key) : '—'}</b><em>${X.crops.length ? nf(X.crops[0].ac) + ' ac' : ''}</em></div></div>` +
        (U.mob || T.length < 7 ? L(0, n) : two(L(0, h), L(h, n))) +
        `<p class="nt" style="padding:10px 0 0">${rest > 0 ? `${nf(rest)} more account for ${nf(X.total - T.reduce((s, x) => s + x.ac, 0))} ac. ` : ''}${X.crops.length > 1 ? `By crop: ${X.crops.slice(0, 5).map(c => `${esc(c.key)} ${nf(c.ac)}`).join(' · ')}. ` : ''}${!A.gst && X.regions.length > 1 ? `By state: ${X.regions.slice(0, 5).map(r => `${esc(r.name)} ${pf(P(r.ac, X.total))}`).join(' · ')}.` : ''}</p>${foot ? `<p class="nt" style="padding:8px 0 0">${foot}</p>` : ''}`,
    );
  }
  const SGC = { Herbicide: 't', Insecticide: 'o', Fungicide: 'v', Other: 'g' };
  function segCard(G, t, s, ctl, foot) {
    const KS = INS_SEGS.concat('Other'),
      tl = L => (L || []).map(p => `${brand(p.disp)} ${nf(p.ac)}`).join(' · ') || '—',
      row = (r, b) => `<div class="sgr"><div><b>${esc(r.name)}</b><em>${nf(r.base)} ac</em></div><div>${stk(KS.map(k => [r[k], SGC[k]]), 14)}<div class="lgr" style="margin-top:5px">${KS.map(k => `<span>${sq(SGC[k])}${r.base ? pf(P(r[k], r.base)) : '—'}</span>`).join('')}</div></div><div><em>Products</em> ${tl(r.top)}<br><em>Crops</em> ${tl(r.topCrop)}</div></div>`;
    return pn(12, hd(t, s, ctl) + G.rows.map(r => row(r)).join('') + (G.rows.length > 1 ? row(G.tot) : '') + `<div class="lgr">${KS.map(k => `<span>${sq(SGC[k])}${k}</span>`).join('')}</div>${foot ? `<p class="nt" style="padding:10px 0 0">${foot}</p>` : ''}`);
  }
  function trendCard(win, per, ctl) {
    const T = insProdTrend(A, win),
      t = 'How two products are moving',
      mob = U.mob;
    if (!TX.loaded) return pn(12, hd(t, 'from the day-level product tab') + wait(TX, 'The day-level product tab', 'txretry'));
    if (!T || !T.options.length || T.empty) return pn(12, hd(t) + emp('There are no day-level product rows for this scope.'));
    const opts = T.options.map(o => [o.key, `${titleCase(o.disp)} (${o.company})`]),
      ix = d => T.series.findIndex(x => x.d === d),
      w = T.win,
      lab = T.sel.map(k => brand((T.options.find(o => o.key === k) || {}).disp)).join(' + ');
    const fg = w
      ? [
          [lab, nf(T.winTotal), 'ac', `in ${per}${w && T.winPartial ? ', the part the feed covers' : ''}`],
          [`The ${T.winDays} days before`, T.prior == null ? '—' : nf(T.prior), T.prior == null ? '' : 'ac', esc(T.prior == null ? T.priorShort || '' : T.priorLabel)],
        ]
      : [
          [lab, nf(T.total), 'ac', 'over the whole feed'],
          ['Last 7 days on the feed', nf(T.last7), 'ac', T.prior7 ? `${nf(T.prior7)} in the 7 before` : 'none in the 7 before'],
        ];
    fg.push(['Direction', T.trend == null ? '—' : `${T.trend >= 0 ? '▲' : '▼'} ${Math.abs(T.trend).toFixed(0)}%`, '', T.trend == null ? 'not enough to compare' : T.trend >= 0 ? 'rising' : 'falling'], ['Latest day on the feed', dt(T.to), '', `${T.series.length} days, from ${dt(T.from)}`]);
    return pn(
      12,
      hd(t, `acres scanned each day for the chosen products added together, ${dt(T.from)} to ${dt(T.to)}`, mob ? '' : ctl) +
        `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">${sel('insPa', opts, T.a, 'First product')}<em>+</em>${sel('insPb', [['none', 'No second product'], ...opts], T.b || 'none', 'Second product')}</div>` +
        (w ? '' : note(`The feed has no days in ${per}, so the figures are for its latest days.`, 'a', 'margin-bottom:12px')) +
        `<div class="band">${fg.map(([l, v, u, s]) => `<div><em>${l}</em><b>${v}${u ? `<em> ${u}</em>` : ''}</b><em>${s}</em></div>`).join('')}</div>` +
        lines({ W: mob ? mw(326) : 1290, H: mob ? 180 : 230, S: [{ v: T.series.map(x => x.v), c: '#bcd3c6', w: 1.6, name: 'Each day' }, { v: T.series.map(x => x.avg), c: SC[2], w: 3, name: '7-day average' }], n: T.series.length - 1, lab: i => dt(T.series[i].d), f: nf, unit: 'ac', band: w ? [ix(w.from), ix(w.to)] : null }) +
        lgd([[SC[2], '7-day average'], ['#bcd3c6', 'Each day'], ...(w ? [['#fbd3ae', esc(per)]] : [])]),
    );
  }
  const reg = () => (A.gst ? esc(A.regionName) : 'all India');
  function seaLines(code, a, n, last, W, H) {
    const S = [0, 1, 2].map(k => ({ v: fillF(snakeDenseFor(code, SNAKE_FYS[k].key)).map((v, i) => (k === 2 && i > last ? null : v)), c: SC[k], w: k === 2 ? 3 : 2, dot: k === 2, name: FY(k) }));
    return lines({ W, H, S, x0: a, n, lab: i => snakeOffLabel(i), f: nf, unit: 'ac' });
  }
  const seaLg = (code, o) => lgd([0, 1, 2].map(k => [SC[k], `${FY(k)} <b style="color:var(--tx)">${nf(fillF(snakeDenseFor(code, SNAKE_FYS[k].key))[o])}</b>`]));
  function insSeason() {
    const mob = U.mob,
      s = A.season,
      f = A.fleet,
      p = A.prod,
      w = mob ? mw(326) : 740;
    let o = '';
    const S = insSignals(A);
    if (!s) o += pn(12, hd('The season so far') + wait(SNAKE, 'The season sheet', 'snakeretry'));
    else {
      const behind = s.vsPrev != null && s.vsPrev < 0,
        turn = s.trendTurn == null ? '' : behind ? (s.trendTurn > 0 ? 'narrowed' : 'widened') : s.trendTurn > 0 ? 'grown' : 'shrunk';
      const verdict =
        s.vsPrev == null
          ? 'Last season has no matching day to measure this against.'
          : `${nf(Math.abs(s.gapAc))} acres ${behind ? 'behind' : 'ahead of'} last season on the same day.` +
            (s.momentum != null ? ` Over the past week the fleet covered ${Math.abs(Math.round(s.momentum))}% ${s.momentum >= 0 ? 'more' : 'less'} ground than in the same week last year` : '') +
            (turn ? `${s.momentum != null ? ', and' : ' And'} the ${behind ? 'gap' : 'lead'} has ${turn} over the past four weeks.` : s.momentum != null ? '.' : '');
      const vs = (v, l) => (v == null ? '' : `<span><b>${v >= 0 ? '▲' : '▼'} ${Math.abs(v).toFixed(1)}%</b> <em>on ${esc(l)}</em></span>`);
      o += pn(
        col12(7),
        `<em>${A.gst ? esc(A.regionName) + ', s' : 'S'}eason to ${esc(s.label)} · all crops, all companies</em><div class="hu" style="font-size:${mob ? 46 : 68}px">${nf(s.cur)}${dot('ac')}</div><div style="display:flex;gap:10px 22px;flex-wrap:wrap;margin:10px 0 12px;font-size:16px">${vs(s.vsPrev, FY(1))}${vs(s.vsPrev2, FY(0))}</div><p style="font-size:15px;line-height:1.5;max-width:640px">${verdict}</p>${A.scoped ? `<p style="font-size:13px;margin-top:8px">Machine and product figures below are ${esc(A.og)} only. The season figure covers every machine.</p>` : ''}`,
        'or',
      );
      o += side([['Last season, same day', s.prev != null ? nf(s.prev) : '—'], ['Two seasons ago', s.prev2 != null ? nf(s.prev2) : '—'], ['Acres a day, past week', s.roll7 != null ? nf(s.roll7) : '—'], ['Machines worked yesterday', s.machToday != null ? nf(s.machToday) : '—'], ['Machines deployed', nf(f.deployed)], ['On the books', nf(f.total)]]);
    }
    if (S.alert) o += `<div class="bnr er s12" style="margin:0"><span style="flex:none">${ic('bd', 20)}</span><span><b>${esc(S.alert.title)}</b> ${esc(S.alert.detail)}</span></div>`;
    const pair = [sigCard('peer', 'Clusters and area managers', 'against the rest of their own state', S.peer, S.peerTop), sigCard('trend', 'States, against last season', 'the same days of last season', S.trend, S.trend.slice(0, INS_SIG.TREND_SHOW))].filter(Boolean);
    o += pair.map(([, t, x, b]) => pn(pair.length > 1 ? col12(6) : 12, hd(t, x) + b)).join('');
    if (s) {
      const code = A.snCode,
        n = mob ? 13 : 20,
        day = k => {
          const D = fillF(snakeDenseFor(code, SNAKE_FYS[k].key));
          return Array.from({ length: n + 1 }, (_, i) => {
            const z = s.off - n + i;
            return z < 1 || D[z] == null ? null : Math.max(0, D[z] - (D[z - 1] || 0));
          });
        },
        H = s.hist,
        gm = Math.max(0.1, ...H.map(x => Math.abs(x.pct))),
        M = insMach(code),
        n0 = Math.max(0, s.off - 59),
        D60 = Array.from({ length: s.off - n0 + 1 }, (_, i) => n0 + i);
      o += pn(12, hd('The season so far', 'acres added up since 1 April') + seaLg(code, s.off) + `<div style="height:10px"></div>` + seaLines(code, 0, s.off, s.off, mob ? mw(326) : 1290, mob ? 190 : 300));
      o += pn(col12(6), hd('Each day, this season against last', `past ${n + 1} days`) + lines({ W: mob ? mw(326) : 620, H: mob ? 170 : 210, S: [{ v: day(1), c: SC[1], w: 2, name: 'Last season' }, { v: day(2), c: SC[2], w: 3, dot: 1, name: 'This season' }], n, lab: i => snakeOffLabel(s.off - n + i), f: nf, unit: 'ac' }) + lgd([[SC[2], `This season <b style="color:var(--tx)">${nf(s.roll7)} a day</b>, past week`], [SC[1], `Last season <b style="color:var(--tx)">${nf(s.roll7Prev)} a day</b>`]]));
      if (H.length > 1)
        o += pn(col12(6), hd('How the gap has moved', 'against last season, week by week') + H.map((g, i) => `<div class="rw" style="grid-template-columns:64px 1fr 62px;align-items:center;padding:9px 0"><em style="text-align:left">${snakeOffLabel(g.off)}</em>${mt((100 * Math.abs(g.pct)) / gm, i === H.length - 1 ? 'o' : 'g')}<b class="${g.pct >= 0 ? 'up' : ''}">${sg1(g.pct)}%</b></div>`).join(''));
      if (D60.some(x => M[x] > 0)) o += pn(12, hd('Machines working each day', `past ${D60.length} days: ${nf(s.machToday)} now, ${nf(s.machPeak)} at the busiest`) + bars({ W: mob ? mw(326) : 1290, H: mob ? 140 : 170, days: D60, vals: D60.map(x => M[x] || 0), lab: x => snakeOffLabel(x), unit: 'machines' }));
    }
    const cells = [
      ['Worked yesterday', nf(f.ran), pf(f.runPct) + ' of those deployed'],
      ['Acres covered', nf(f.acresY), f.ran ? nf(f.acresY / f.ran) + ' acres each' : ''],
      ['Flagged broken down', nf(f.breakdown), pf(f.bdPct) + ' of those deployed'],
      ['Never sprayed', nf(f.neverRan), 'not one acre since April'],
      ['No driver named', nf(f.noOp), 'nobody on the sheet'],
      ['Kharif acres', nf(f.kharif), 'season total on the machine sheet'],
    ];
    o += pn(12, hd('The fleet yesterday', `${nf(f.deployed)} of the ${nf(f.total)} machines on the books are deployed`) + `<div class="band six">${cells.map(([l, v, u]) => `<div><em>${l}</em><b>${v}</b><em>${u}</em></div>`).join('')}</div>`);
    if (!p) o += pn(12, hd('What has been sprayed this season') + wait(PROD, 'The product sheet', 'productretry'));
    else if (p.naOrg || !p.ytd) o += pn(12, hd('What has been sprayed this season') + emp(p.naOrg ? 'The product tab only splits UPL and SWAL.' : 'No product acres are recorded yet.'));
    else
      o += pn(
        12,
        hd('What has been sprayed this season', `${nf(p.ytd)} acres carry a brand name${p.coverage != null ? `, ${pf(p.coverage)} of the season` : ''} · ${nf(p.nBrands)} brands, ${nf(p.nCrops)} crops`) +
          `<div class="t3w"><div>${A.scoped ? '' : `<div style="display:flex;justify-content:space-between;font-size:14px"><span>UPL <b>${nf(p.upl)}</b></span><span>SWAL <b>${nf(p.swal)}</b></span></div><div style="height:8px"></div>${stk([[p.upl, 'o'], [p.swal, 't']], 14)}<div style="display:flex;justify-content:space-between;margin-top:5px"><em>${pf(P(p.upl, p.ytd))}</em><em>${pf(P(p.swal, p.ytd))}</em></div><div style="height:14px"></div>`}<b>By type</b>${ranks(p.portfolios.slice(0, 6).map(x => [esc(x.key), x.ytd]), { f: nf, nn: 1 })}</div><div><b>By crop</b>${ranks(p.crops.slice(0, 6).map(x => [esc(x.key), x.ytd]), { f: nf, nn: 1 })}</div><div><b>Top brands</b>${ranks(p.brands.slice(0, 6).map(x => [brand(x.disp), x.ytd, x.company, [[1, CO(x.company)]]]), { f: nf })}</div></div><p class="nt" style="padding:12px 0 0">Yesterday: ${nf(p.yday)} acres carried a product${f.acresY ? `, of ${nf(f.acresY)} logged by the fleet` : ''}.</p>`,
      );
    if (A.gst && A.terrs)
      o += pn(
        12,
        hd(`Territories in ${esc(A.regionName)}`, 'from the machine sheet; the season and product tabs stop at state') +
          (A.terrs.length
            ? list({
                min: 860,
                nocut: 1,
                cols: [
                  { h: 'Territory', f: { s: x => nameC(esc(x.name)) } },
                  { h: 'Deployed', n: 1, c: 'Deployed', f: { s: x => nf(x.deployed) } },
                  { h: 'Worked yesterday', n: 1, c: 'Worked yesterday', f: { s: x => `${nf(x.ran)}<em> · ${pf(x.runPct)}</em>` } },
                  { h: 'Never sprayed', n: 1, c: 'Never sprayed', f: { s: x => `${x.neverPct >= 50 ? `<b class="tr">${nf(x.never)}</b>` : nf(x.never)}<em> · ${pf(x.neverPct)}</em>` } },
                  { h: 'Broken down', n: 1, c: 'Broken down', f: { s: x => (x.breakdown ? `<b class="tr">${nf(x.breakdown)}</b>` : '0') } },
                  { h: 'Acres yesterday', n: 1, c: 'Acres yesterday', f: { s: x => `<b>${nf(x.acresY)}</b>` } },
                ],
                nodes: A.terrs.slice(0, lim('inst', mob ? 8 : 20)).map(r => ({ l: 's', r })),
              }) + moreB('inst', A.terrs.length, mob ? 8 : 20, 'territories')
            : emp('No territory has enough deployed machines to rank.')) +
          (A.terrHidden ? `<p class="nt" style="padding:10px 0 0">${A.terrHidden === 1 ? '1 territory' : A.terrHidden + ' territories'} with fewer than ${INS_TERR_MIN} machines ${A.terrHidden === 1 ? 'is' : 'are'} left out.</p>` : ''),
      );
    else if (A.league.length > 1)
      o += pn(
        12,
        hd('States', 'Press a state to open it. Worked and acres each are averages over the past 7 days.') +
          list({
            min: 900,
            nocut: 1,
            cols: [
              { h: 'State', f: { s: stBtn } },
              { h: 'Deployed', n: 1, c: 'Deployed', f: { s: x => `${nf(x.deployed)}<em> of ${nf(x.machines)}</em>` } },
              { h: 'Worked a day', n: 1, c: 'Worked a day', f: { s: x => (x.util == null ? '—' : (x.util < 10 ? x.util.toFixed(1) : Math.round(x.util)) + '%') } },
              { h: 'Acres each', n: 1, c: 'Acres each', f: { s: x => d1(x.acRun) } },
              { h: 'Broken down', n: 1, c: 'Broken down', f: { s: x => nf(x.breakdown) } },
              { h: 'Season acres', n: 1, c: 'Season acres', f: { s: x => (x.cur == null ? '—' : `<b>${nf(x.cur)}</b>`) } },
              { h: 'On last year', n: 1, c: 'On last year', f: { s: x => delta(x.vs) } },
              { h: 'With a brand name', n: 1, c: 'With a brand', f: { s: x => (x.prodYtd == null ? '—' : nf(x.prodYtd)) } },
            ],
            nodes: A.league.map(r => ({ l: 's', r })),
          }),
      );
    o += q('Why there are three acre totals', `${s ? nf(s.cur) : '—'} acres is everything sprayed since 1 April and the only total that can be set against last year. ${nf(f.kharif)} is the kharif figure the machine sheet keeps. ${p ? nf(p.ytd) : '—'} acres can be traced to a named brand. They come from three tabs that count different things.`);
    return o;
  }
  function insWeek() {
    const mob = U.mob,
      W = insWeekAgg(A, state.insWeekBack | 0);
    if (!W || !W.hasData) return pn(12, emp('No acres were logged in this week. Pick another week in the filters.'));
    const iso = insISO(W.d1),
      g = id => (mob ? '' : png(id, iso)),
      b = W.bestDay;
    let o =
      perHero(W, `Week of ${weekT(W)} · ${reg()}`, [[W.wow, 'on the week before'], [W.yoy, 'on the same week last season'], [W.yoy2, 'on two seasons ago']]) +
      side([
        ['Acres a day', nf(W.acres / 7), b ? `${b.dow} was the best, at ${nf(b.ac)}` : ''],
        ['Busiest day', W.machPeak != null ? nf(W.machPeak) : '—', W.machAvg != null ? `machines · ${nf(W.machAvg)} on an average day` : 'machines'],
        ['Acres each', W.acPerMachine != null ? nf(W.acPerMachine) : '—', 'a machine, on a day it worked'],
        ['Same week last year', W.ly != null ? nf(W.ly) : '—', W.ly != null ? `${nf(Math.abs(W.acres - W.ly))} acres ${W.acres >= W.ly ? 'more' : 'less'} this time` : ''],
      ]);
    const pos = posCard(W, 'the week', 'Before the week', 'After it', { w: 'week', b: g('wk-season') });
    o += pos;
    o += pn(pos ? col12(7) : 12, hd('Day by day', 'machines that worked are under each day', g('wk-daily')) + pairs(W.days.map(d => [d.dow, d.ac, d.ly, d.mc == null ? '' : nf(d.mc) + (mob ? '' : ' mc')]), mob ? mw(326) : pos ? 740 : 1290, mob ? 210 : 240) + lgd([[SC[2], `This week <b style="color:var(--tx)">${nf(W.acres)}</b>`], ['#c4b5f3', `Same week ${FY(1)} <b style="color:var(--tx)">${W.ly != null ? nf(W.ly) : '—'}</b>`]]));
    if (W.states.length > 1) o += pn(12, hd('States', 'most acres in the week first; press a state to open it', g('wk-states')) + stTab(W.states, 'Share of the week', 'On the week before', W.total || W.acres, 'wow'));
    const X = insWeekProducts(A, W),
      G = insWeekSegments(A, W);
    if (!wkpDated()) o += pn(12, hd('What was sprayed this week') + wait(WKP, 'The product-detail tab', 'wkpretry'));
    else if (!X || X.empty || !X.total) o += pn(12, hd('What was sprayed this week') + emp('No product acres are recorded for this scope.'));
    else {
      const sh = X.mt && !X.mt.exact,
        per = sh ? esc(wkpRangeLabel()) : 'this week';
      o += prodCard(X, `Products, ${per}`, `${pl(X.products.length, 'product')}${X.fleet ? ` · ${nf(X.total)} ac, ${pf(P(X.total, X.fleet))} of the ${nf(X.fleet)} ac the fleet sprayed over those days` : ''}`, g('wk-products'), 12, esc(wkpSourceNote() || ''), { top: esc((sh && wkpShiftNote(X.mt, W)) || '') });
      if (!PROD.loaded) o += pn(12, hd('Product types by state') + wait(PROD, 'The product sheet', 'productretry'));
      else if (G && !G.empty) o += segCard(G, `Product types by state, ${per}`, 'with the largest products and crops', g('wk-segments'), '');
    }
    return o + trendCard({ from: insISO(W.d0), to: iso, name: weekT(W) }, 'this week', g('wk-trend')) + q('Why this page stops at state level', 'Only the cumulative tab keeps a record day by day, and it stops at state. The machine sheet is written over every morning, so what one cluster did in a past week cannot be recovered.');
  }
  function insMonth() {
    const mob = U.mob,
      M = insMonthAgg(A, state.insMonthBack | 0);
    if (!M || !M.hasData) return pn(12, emp('No acres were logged in this month. Pick another month in the filters.'));
    const fl = `${M.y}-${String(M.m).padStart(2, '0')}`,
      g = id => (mob ? '' : png(id, fl)),
      b = M.bestDay,
      ms = esc(M.short);
    let o =
      perHero(M, `${esc(M.title)} · ${reg()}`, [[M.mom, 'on ' + esc(M.prevName || 'the month before')], [M.yoy, `on ${esc(M.name)} last season`], [M.yoy2, 'on two seasons ago']]) +
      side([
        ['Acres a day', nf(M.dayAvg), b ? `${b.dom} ${ms} was the best, at ${nf(b.ac)}` : ''],
        ['Busiest day', M.machPeak != null ? nf(M.machPeak) : '—', M.machAvg != null ? `machines · ${nf(M.machAvg)} on an average day` : 'machines'],
        ['Acres each', M.acPerMachine != null ? nf(M.acPerMachine) : '—', 'a machine, on a day it worked'],
        [`${esc(M.name)} last season`, M.ly != null ? nf(M.ly) : '—', M.ly != null ? `${nf(Math.abs(M.acres - M.ly))} acres ${M.acres >= M.ly ? 'more' : 'less'} this time` : ''],
      ]);
    const pos = posCard(M, esc(M.name), M.prevWin ? `${M.prevWin.len} ${esc(M.prevWin.short)}` : 'Before the month', `${M.len} ${ms}`, { w: 'month', b: g('mo-season') });
    o += pos;
    o += pn(pos ? col12(7) : 12, hd('How the month built up', 'machines on an average day are under each block', g('mo-blocks')) + pairs(M.blocks.map(x => [esc(x.label).replace('–', ' to '), x.ac, x.ly, x.part ? pl(x.days, 'day') : x.mach == null ? '' : nf(x.mach) + (mob ? '' : ' mc')]), mob ? mw(326) : pos ? 740 : 1290, mob ? 210 : 240) + lgd([[SC[2], 'This season'], ['#c4b5f3', 'Last season']]));
    const D = M.days || [];
    if (D.length) o += pn(12, hd(`${esc(M.name)} day by day`, 'each date against the same date last season', g('mo-daily')) + lines({ W: mob ? mw(326) : 1290, H: mob ? 180 : 240, S: [{ v: D.map(d => d.ly), c: SC[1], w: 2, name: `${M.short} ${FY(1)}` }, { v: D.map(d => d.ac), c: SC[2], w: 3, dot: 1, name: 'This ' + M.short }], n: D.length - 1, lab: i => `${i + 1} ${M.short}`, f: nf, unit: 'ac' }) + lgd([[SC[2], `This ${esc(M.name)} <b style="color:var(--tx)">${nf(M.acres)}</b>`], [SC[1], `${esc(M.name)} ${FY(1)} <b style="color:var(--tx)">${M.ly != null ? nf(M.ly) : '—'}</b>`]]));
    if (M.states.length > 1) o += pn(12, hd('States', 'most acres in the month first; press a state to open it', g('mo-states')) + stTab(M.states, 'Share of the month', 'On ' + (M.prevName || 'the month before'), M.total || M.acres, 'mom'));
    /* products: the monthly tab, the pasted week tab, or the day-level tab, whichever holds this month */
    const from = insMonthSrc(M),
      paste = insMonthPaste(from),
      X = insMonthProducts(A, M);
    let other = '';
    if (from !== 'mon' && MON.loaded && monSettled()) {
      const R0 = monResolve();
      other = monRefused(M) ? ` The monthly tab “${esc(MON.tabName)}” is named for ${esc(M.name)}, but its acres disagree with the day-level records, so it is not used here.` : R0 ? ` The monthly tab “${esc(MON.tabName)}” holds ${INS_MON_FULL[R0.m - 1]} ${R0.y}.` : '';
    }
    if (from === 'pending' || (from === 'wkp' && !WKP.loaded) || (from === 'tx' && !TX.loaded)) {
      const w = from === 'wkp' ? WKP : from === 'tx' ? TX : { error: false };
      o += pn(12, hd('What was sprayed this month') + wait(w, 'The product tab', from === 'wkp' ? 'wkpretry' : 'txretry'));
    } else if (!X || X.empty || !X.total) {
      const rg = paste ? '' : insTxRange();
      o += pn(12, hd('What was sprayed this month') + note(`No product rows for ${esc(M.title)}${A.gst ? ' in ' + esc(A.regionName) : ''}.${rg ? ` The day-level tab holds ${esc(rg)}.` : ''}${other}`));
    } else {
      const pX = insMonthPaste(X.src),
        part = X.nDays < X.span,
        den = part ? X.fleetOnDays : M.acres,
        shr = den ? `${nf(X.total)} ac, ${pf(P(X.total, den))} of the ${nf(den)} ac the fleet sprayed${part ? ' on those days' : ''}` : '',
        cover = pX ? `${pl(X.products.length, 'product')}, ${pl(X.crops.length, 'crop')} · ${shr}` : part ? `${X.nDays} of ${esc(M.name)}’s ${X.span} days have records, ${dt(X.first)} to ${dt(X.last)} · ${shr}` : `${pl(X.products.length, 'brand')} with day-level records · ${shr}`,
        foot = X.src === 'mon' ? `${esc(monSourceNote(M))} The tab holds no earlier month to compare with.` : X.src === 'wkp' ? `From the product-detail tab for ${esc(wkpRangeLabel())}. It holds no earlier month to compare with.` : `The day-level tab carries only the brands listed here, not the whole product mix.${other}`;
      o += prodCard(X, 'Products this month', cover, g('mo-products'), 14, foot);
      const G = insMonthSegments(A, M);
      if (pX && !PROD.loaded) o += pn(12, hd('Product types by state') + wait(PROD, 'The product sheet', 'productretry'));
      else if (G && !G.empty) o += segCard(G, `Product types by state, ${esc(M.title)}`, pX ? 'types come from the product summary tab; what it does not carry is in Other' : 'with the largest brands and crops' + (part ? `, over the ${X.nDays} days the tab covers` : ''), g('mo-segments'), '');
    }
    return o + trendCard({ ...insMonthISO(M), name: M.title }, esc(M.name), g('mo-trend')) + q('What this page covers', 'Only completed months appear, so the month that just ended is the newest. The list stops at April, where the season begins. Everything is at state level, because that is the only daily record the sheet keeps.');
  }
  function insYday() {
    const mob = U.mob,
      D = insDayAgg(A),
      DS = insDaySignals(A),
      pp = people(),
      bc = ['r', 'a', 'p', 'b'],
      norm = D.dayAc != null && D.norm ? (D.dayAc / D.norm) * 100 - 100 : null,
      who = pp.co ? nm(pp.co) : pp.am ? nm(pp.am) : '';
    const sm = (l, v, s) => `<div><em>${l}</em><b style="display:block;font-size:34px;letter-spacing:-.03em">${v}</b><em>${s}</em></div>`;
    let o = pn(
      col12(7),
      `<em>Worked on ${esc(dataDayTxt(true))} · ${who || reg()}</em><div style="display:flex;align-items:flex-end;gap:12px"><div class="hu">${nf(D.ran)}</div><em style="font-size:17px;padding-bottom:6px">of ${nf(D.deployed)} machines · ${pf(P(D.ran, D.deployed))}</em></div><div style="height:16px"></div><div class="two" style="gap:14px">${sm('Acres sprayed', nf(D.acres), D.ran ? nf(D.acres / D.ran) + ' acres each' : 'no machine ran')}${D.filtered ? '' : sm('Against a normal day', norm == null ? '—' : `${norm >= 0 ? '+' : '−'}${Math.abs(Math.round(norm))}%`, D.norm ? `a normal day is ${nf(D.norm)} acres` : 'the season sheet has no earlier days')}</div>`,
      'or',
    );
    o += side([
      ['Idle', nf(D.idle), pf(P(D.idle, D.deployed)) + ' of the deployed fleet'],
      ...(D.filtered
        ? []
        : [
            ['Traced to a product', D.prodY == null ? '—' : nf(D.prodY), D.prodY != null && D.acres ? `acres, ${pf(P(D.prodY, D.acres))} of the day` : 'acres'],
            ['Territories with acres', `${nf(D.terrActive)} of ${nf(D.terrTotal)}`, 'covered any acres at all'],
            ['Half the day’s acres', nf(D.machinesForHalf), 'machines covered it'],
          ]),
    ]);
    if (D.filtered) o += note('The comparison with a normal day and the acres traced to a product stop at state, so they are not shown for one person.', 'n', 'grid-column:1/-1');
    o += pn(
      col12(5),
      hd(`Why ${nf(D.idle)} machines did not work`, 'each machine counted once, under the first reason that fits') +
        (D.idle
          ? `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:center;margin-bottom:10px">${donut(D.buckets.map((b, i) => [b.n, bc[i % 4]]), D.idle, 'idle', 170)}</div>` +
            D.buckets.map((b, i) => `<div class="pr"><span>${sq(bc[i % 4])} <b>${esc(b.label)}</b><em>${esc(b.hint)}</em></span><b style="font-size:18px">${nf(b.n)}</b><em style="min-width:36px;text-align:right">${pf(P(b.n, D.idle))}</em></div>`).join('') +
            (D.unexplainedN ? note(`The ${pl(D.unexplainedN, 'machine')} in the last group have covered ${nf(D.unexplainedCapability)} acres this season. They have drivers and have worked before.`, 'n', 'margin-top:8px') : '')
          : emp('Every deployed machine worked.')),
    );
    const open = !!(state.insMore && state.insMore.day),
      vis = open ? DS.rows : DS.top;
    o += pn(
      col12(7),
      hd('What stands out', DS.depth === 3 ? `${who}’s machines, against the rest of the state` : DS.depth === 2 ? `${nm(pp.am)}’s clusters, against each other` : 'clusters and area managers, against the rest of their state') + (vis.length ? sigs(vis) + sigMore('day', DS.rows.length - vis.length, open) : emp('Nothing stands out for these machines.')),
    );
    const idle = (L, key, base, unit) =>
      L.slice(0, lim(key, base))
        .map(c => {
          const wet = c.rain != null && c.rain >= INS_DAY.WET_MM;
          return sgRow(wet ? 'b' : 'r', `${nm(c.name)}${A.gst ? '' : ` <em>· ${esc(SN(c.st))}</em>`} ${nf(c.n)} of ${nf(c.deployed)} stood still`, `${nf(c.cap)} acres between them this season. The rest of the ${unit} covered ${c.ranAcres > 0 ? nf(c.ranAcres) + ' acres yesterday' : 'nothing either'}.${wet ? ` ${(+c.rain).toFixed(1)} mm of rain fell, which may be why.` : ''}`, c.deployed ? c.n / c.deployed : null, c.owner);
        })
        .join('') + moreB(key, L.length, base, unit === 'area' ? 'area managers' : 'clusters');
    const two1 = !pp.am && D.ams.length;
    o += pn(two1 ? col12(6) : 12, hd('Which clusters they sit in', 'machines with a driver and a season record that did not run') + (D.clusters.length ? idle(D.clusters, 'ydc', INS_DAY.SLOTS, 'cluster') : emp('No cluster has three or more machines in this group.')));
    if (two1) o += pn(col12(6), hd('Which area managers they report to', 'the same machines, one level up') + idle(D.ams, 'yda', INS_DAY.AM_SLOTS, 'area'));
    if (!D.filtered)
      o += pn(12, hd('How the day was spread') + `<div class="band" style="margin:0;grid-template-columns:repeat(${mob ? 1 : 3},1fr)"><div><em>Territories that covered any acres</em><b>${nf(D.terrActive)}<em> of ${nf(D.terrTotal)}</em></b></div><div><em>Share from just ${INS_DAY.CONC_TOP} territories</em><b>${Math.round(D.topShare)}%</b><em>${D.topNames.map(nm).join(', ')}</em></div><div><em>Machines that covered half the day</em><b>${nf(D.machinesForHalf)}<em> of ${nf(D.ran)}</em></b></div></div>`);
    return o + q('How to read this page', 'Every figure is counted straight off the machine sheet. Nobody is given a target for the day. Rain is shown where it might explain a quiet day, and never changes the order.');
  }
  const pgIns = () => insTop() + gr({ season: insSeason, month: insMonth, week: insWeek, yday: insYday }[mode()]() + src());

  /* ================= Cumulative ================= */
  function pgSnake() {
    const mob = U.mob,
      code = state.snState || 'ALL',
      a = state.snFrom,
      z = state.snTo,
      w = mob ? mw(326) : 1290,
      pts = ((SNAKE.S[code] || {})[SNAKE_FYS[2].key] || []).filter(p => p.off >= a && p.off <= z),
      closed = pts.filter(p => p.off < snakeTodayOff()),
      last = (closed.length ? closed : pts).slice(-1)[0],
      edge = last ? last.off : z;
    const at = k => {
      const L = ((SNAKE.S[code] || {})[SNAKE_FYS[k].key] || []).filter(p => p.off >= a && p.off <= edge);
      return L.length ? L[L.length - 1].val : null;
    };
    const pv = last ? snakeDenseFor(code, SNAKE_FYS[1].key)[last.off] : null,
      df = last && pv != null ? last.val - pv : null,
      mx = Math.max(1, ...[0, 1, 2].map(k => at(k) || 0)) * 1.06;
    const tw = [10, 15, 30].includes(state.snTrendWin) ? state.snTrendWin : 30,
      t1 = snakeTodayOff(),
      t0 = Math.max(1, t1 - tw + 1),
      dy = k => {
        const D = snakeDenseFor(code, SNAKE_FYS[k].key);
        return Array.from({ length: t1 - t0 + 1 }, (_, i) => (D[t0 + i] != null && D[t0 + i - 1] != null ? Math.max(0, D[t0 + i] - D[t0 + i - 1]) : null));
      },
      DY = [0, 1, 2].map(dy), // today reads 0 until its acres arrive: no point is drawn for it, rather than a fall to nothing
      sum = v => v.reduce((s, x) => s + (x || 0), 0);
    if (!DY[2][t1 - t0]) DY[2][t1 - t0] = null;
    let o =
      pn(
        col12(7),
        `<em>${esc(stN(code))}, ${snakeOffLabel(a)} to ${snakeOffLabel(edge)}</em><div class="hu" style="font-size:${mob ? 46 : 68}px">${last ? nf(last.val) : '—'}${dot('ac')}</div><div style="height:10px"></div>${df == null ? '<p>Last season has no matching day to measure this against.</p>' : `<p style="font-size:17px"><b>${df >= 0 ? '▲' : '▼'} ${nf(Math.abs(df))} ac ${df >= 0 ? 'ahead of' : 'behind'} last season</b> ${pts.length && last && pts[pts.length - 1].off > last.off ? '<em>· today is not counted yet</em>' : ''}</p>`}`,
        'or',
      ) +
      pn(col12(5), [2, 1, 0].map(k => `<div class="rw" style="grid-template-columns:96px 1fr 84px;align-items:center;padding:9px 0"><em style="text-align:left">${FY(k)}</em><span class="mt" style="background:#1f5a45"><i style="width:${P(at(k) || 0, mx).toFixed(1)}%;background:${SCD[k]}"></i></span><b>${at(k) == null ? '—' : nf(at(k))}</b></div>`).join('') + `<em style="font-size:13px;display:block;margin-top:6px">Each season on the same day, ${snakeOffLabel(edge)}</em>`, 'dg') +
      pn(12, hd('Acres added up', `${snakeOffLabel(a)} to ${snakeOffLabel(z)}; this season runs to the latest day on the sheet`, pngC('snake')) + seaLines(code, a, Math.max(a + 1, z), SNAKE_LEN, w, mob ? 200 : 340) + lgd([0, 1, 2].map(k => [SC[k], `${FY(k)} <b style="color:var(--tx)">${at(k) == null ? '—' : nf(at(k))}</b>`]))) +
      pn(
        12,
        hd('Each day', `the daily rise over the last ${tw} days, same dates in every season`, `<span style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${segc('sntw', [['10', '10 days'], ['15', '15 days'], ['30', '30 days']], String(tw))}${pngC('trend')}</span>`) +
          lines({ W: w, H: mob ? 180 : 240, S: [0, 1, 2].map(k => ({ v: DY[k], c: SC[k], w: k === 2 ? 3 : 2, dot: k === 2, name: FY(k) })), n: t1 - t0, lab: i => snakeOffLabel(t0 + i), f: nf, unit: 'ac' }) +
          lgd([0, 1, 2].map(k => [SC[k], `${FY(k)} <b style="color:var(--tx)">${nf(sum(DY[k]))}</b>`])),
      );
    if (!APM.loaded) return gr(o + pn(12, hd('What the difference is made of') + wait(APM, 'The acres-per-machine tab', 'apmretry')) + sNote());
    const X = apmSplit(code, a, z);
    if (X) {
      const up = X.diff >= 0,
        bx = (l, v, t) => `<div class="note n" style="background:${v >= 0 ? '#d8f0e4' : '#fde3de'}"><em>${l}</em><b class="${v >= 0 ? 'up' : 'dn'}" style="display:block;font-size:30px;letter-spacing:-.03em">${sg1(v, 0).replace(/\d+/, nf(Math.abs(v)))}<em style="font-size:15px"> ac</em></b>${t}</div>`,
        dm = X.mCur - X.mPrev,
        dp = X.pCur - X.pPrev;
      o += pn(
        12,
        hd(`What the ${up ? 'lead' : 'gap'} is made of`, `acres = machines that have run × acres each, as of ${snakeOffLabel(X.off)}`) +
          `<div class="t3w"><div><em>${esc(stN(code))}, this season against last</em><b style="display:block;font-size:34px;letter-spacing:-.03em">${up ? '+' : '−'}${nf(Math.abs(X.diff))}<em style="font-size:16px"> ac</em></b><em>${nf(X.acCur)} ac against ${nf(X.acPrev)} on the same day</em></div>${bx('From fleet size', X.fleet, `${nf(X.mCur)} machines have run, ${dm ? `${nf(Math.abs(dm))} ${dm > 0 ? 'more' : 'fewer'} than` : 'the same as'} last season`)}${bx('From acres each', X.perMcn, `${d1(X.pCur)} acres each, ${d1(Math.abs(dp))} ${dp >= 0 ? 'more' : 'less'} than last season`)}</div>`,
      );
    }
    const two1 = (t, s, m, kind, f) => {
      const B = apmSeriesFor(code, m),
        V = [0, 1, 2].map(k => B[SNAKE_FYS[k].key] || []),
        ed = V.map(v => {
          for (let i = z; i >= a; i--) if (v[i] != null) return i;
          return -1;
        }),
        n = Math.max(a + 1, ...ed);
      return pn(col12(6), hd(t, s, pngC(kind)) + lines({ W: mob ? mw(326) : 620, H: mob ? 180 : 230, S: V.map((v, k) => ({ v: v.slice(0, n + 1), c: SC[k], w: k === 2 ? 3 : 2, dot: k === 2, name: FY(k) })), x0: a, n, lab: i => snakeOffLabel(i), f }) + lgd([0, 1, 2].map(k => [SC[k], `${FY(k)} <b style="color:var(--tx)">${ed[k] < 0 ? '—' : f(V[k][ed[k]])}</b>`])));
    };
    o += two1('Acres per machine', 'season acres ÷ machines that have run', 'per', 'apmper', d1) + two1('Machines that have run', 'at least once this season', 'mcn', 'apmmcn', nf);
    return gr(o + sNote());
  }
  const sNote = () => `<div class="nt s12">Season sheet read ${esc(SNAKE.at || '—')} ${ba('snakeretry', 'Reload', 'btn', 'style="margin-left:8px"')}</div>`;

  /* ================= Products ================= */
  const prodRk = (L, a, b, f, max) => ranks(L.slice(a, b).map(f), { f: nf, from: a, max });
  function pgProduct() {
    const mob = U.mob,
      X = R,
      all = X.products,
      yd = X.key === 'yday',
      tot = X.up.meas + X.sw.meas,
      base = mob ? 10 : 20,
      n = lim('pr', base),
      N = Math.min(n, all.length),
      h = Math.ceil(N / 2),
      mx = all.length ? all[0].meas : 1,
      row = p => [brand(p.disp), p.meas, p.company, [[1, CO(p.company)]]],
      code = state.pmState === 'ALL' ? 'ALL' : state.pmState,
      so = Math.max(0, snakeTodayOff() - 1),
      sea = SNAKE.loaded && state.pmState !== 'OT' ? fillF(snakeDenseFor(code, SNAKE_FYS[2].key))[so] : null,
      word = yd ? 'yesterday' : 'this season';
    const co = (x, big) => `<div style="${big ? '' : 'text-align:right'}"><div class="hu" style="font-size:${mob ? (big ? 36 : 26) : big ? 54 : 38}px">${nf(x.meas)}</div><span style="white-space:nowrap"><b>${x.company}</b> <em style="display:inline">· ${pf(P(x.meas, tot))}</em></span></div>`,
      F1 = X.up.meas >= X.sw.meas ? [X.up, X.sw] : [X.sw, X.up];
    return gr(
      pn(
        col12(7),
        `<em>UPL against SWAL · acres scanned ${word}${state.pmState === 'ALL' ? '' : ' in ' + esc(state.pmState === 'OT' ? 'other states' : SN(state.pmState))}</em><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-top:6px">${co(F1[0], 1)}${co(F1[1])}</div><div style="height:14px"></div>${stk([[F1[0].meas, 'x1'], [F1[1].meas, 'x3']], 18)}<div style="display:flex;justify-content:space-between;gap:12px;margin-top:8px"><em>${nf(F1[0].nBrands)} products, top ${brand(F1[0].topBrand)}</em><em style="text-align:right">${nf(F1[1].nBrands)} products, top ${brand(F1[1].topBrand)}</em></div>`,
        'or',
      ) +
        k4(kt('Season total', nf(X.totYtd), '', 'acres scanned against a product', 'dg') + kt('Sprayed yesterday', nf(X.totYday), '', 'acres scanned against a product') + kt('Active products', nf(X.nProducts), '', word) + kt('Share of the season', sea ? pf(P(X.totYtd, sea)) : '—', '', sea ? `of ${nf(sea)} ac sprayed` : 'the season sheet is loading')) +
        pn(
          X.states.length > 1 ? col12(8) : 12,
          hd('Top products', `by acres ${word}, top ${nf(N)} of ${nf(all.length)}`) + (all.length ? (mob || N < 8 ? prodRk(all, 0, N, row, mx) : two(prodRk(all, 0, h, row, mx), prodRk(all, h, N, row, mx))) + moreB('pr', all.length, base, 'products') : emp('No product was scanned in this view.', 'clear')),
        ) +
        (X.states.length > 1 ? pn(col12(4), hd('By state', 'UPL and SWAL; press one to open it') + ranks(X.states.map(s => [esc(s.name), s.total, `${nf(s.UPL)} / ${nf(s.SWAL)}`, [[s.UPL, 'o'], [s.SWAL, 't']], ['pmst', s.st]]), { f: nf, nn: 1 })) : '') +
        `<div class="nt s12">${sq('o')} UPL &nbsp; ${sq('t')} SWAL &nbsp; Product acres are a separate measure from machine acres. Soil and seed health products are not counted.${see('insights') ? '' : ''}</div>`,
    );
  }

  /* ================= MP products ================= */
  const PCOL = { Herbicide: 't', Insecticide: 'o', Fungicide: 'v', 'Bio Solution': 'b' };
  function pgMp() {
    const mob = U.mob,
      X = R,
      lk = X.lock,
      base = mob ? 10 : 20,
      N = Math.min(lim('mp', base), X.products.length),
      h = Math.ceil(N / 2),
      mx = X.products.length ? X.products[0].meas : 1,
      M = { ytd: ['season to date', 'this season'], mtd: ['this month', 'this month'], yday: ['yesterday', 'yesterday'] }[X.key],
      row = p => [brand(p.disp), p.meas, `${lk ? '' : p.company + ' · '}${esc(p.portfolio)}${X.terr ? '' : ` · ${nf(p.nTerr)} terr`}`, [[1, lk ? PCOL[p.portfolio] || 'g' : CO(p.company)]]];
    const big = pn(
      col12(7),
      `<em>${lk ? lk + ' · ' : ''}${X.terr ? nm(X.terr) : 'Madhya Pradesh'}, ${M[0]}</em><div class="hu">${nf(X.tot)}${dot('ac')}</div><em style="font-size:15px">${pl(X.nProducts, 'product')}${X.terr ? '' : ` across ${nf(X.terrs.length)} territories`}</em>${lk ? '' : `<div style="height:14px"></div>${stk([[X.up.meas, 'x1'], [X.sw.meas, 'x3']], 16)}<div style="display:flex;justify-content:space-between;margin-top:8px"><span><b>UPL ${nf(X.up.meas)}</b> <em>· ${nf(X.up.nBrands)} products</em></span><span><b>SWAL ${nf(X.sw.meas)}</b> <em>· ${nf(X.sw.nBrands)}</em></span></div>`}`,
      'or',
    );
    const HZ = [['ytd', 'Season to date'], ['mtd', 'This month'], ['yday', 'Yesterday']].filter(x => x[0] !== X.key);
    const tb = mob ? 8 : 12;
    return gr(
      big +
        k4(HZ.map(([k, l], i) => kt(l, nf(X[k]), 'ac', '', i ? '' : 'dg')).join('') + (X.terr ? '' : kt('Territories active', `${nf(X.terrs.length)} of ${nf(X.nTerr)}`, '', '')) + kt(X.terr ? 'Products in ' + nm(X.terr) : 'Products', nf(X.nProducts), '', '')) +
        pn(
          X.terr ? 12 : col12(8),
          hd('Products', `ranked by acres ${M[1]}`) + (N ? (mob || N < 8 ? prodRk(X.products, 0, N, row, mx) : two(prodRk(X.products, 0, h, row, mx), prodRk(X.products, h, N, row, mx))) + moreB('mp', X.nProducts, base, 'products') : emp('Nothing was recorded for this view.', 'clear')),
        ) +
        (X.terr
          ? ''
          : pn(
              col12(4),
              hd('By territory', 'press one to narrow the page') + ranks(X.terrs.slice(0, lim('mpt', tb)).map(t => [nm(t.terr), t.meas, pl(t.nProducts, 'product'), lk ? null : [[t.UPL, 'o'], [t.SWAL, 't']], ['mpt', t.terr]]), { f: nf }) + moreB('mpt', X.terrs.length, tb, 'territories') + (X.quiet.length ? `<p class="nt" style="padding:8px 0 0">Nothing ${M[1]}: ${X.quiet.map(nm).join(', ')}.</p>` : ''),
            )) +
        `<div class="nt s12">${lk ? Object.entries(PCOL).map(([k, c]) => sq(c) + ' ' + k).join(' &nbsp; ') + ' &nbsp; ' + sq('g') + ' Other' : sq('o') + ' UPL &nbsp; ' + sq('t') + ' SWAL'} &nbsp; Product acres are a separate measure from machine acres. Soil and seed health products, Startup Saaf and Neo Root are not counted. Canora is counted with Canora Ez.</div>`,
    );
  }

  /* ================= Leaders ================= */
  const mv = (d, isNew) => (isNew ? '<b class="tag tg-g">New</b>' : d > 0 ? `<b class="up">▲ ${d}</b>` : d < 0 ? `<b class="dn">▼ ${-d}</b>` : '<span>same</span>');
  const sp7 = o => spark((o.spark || []).slice(-7), [], 84, 24);
  const lbSt = () => gateDefaultState() || (state.lbSt && gateAllowsState(state.lbSt) ? state.lbSt : '');
  const dayN = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  function pgLeader() {
    const mob = U.mob,
      X = R,
      gst = lbSt(),
      L = gst ? X.ops.filter(o => o.st === gst) : X.ops,
      ci = state.lbBoard === 'ci',
      total = dayN(CONTEST.start, CONTEST.end) + 1,
      run = Math.max(0, Math.min(total, X.last ? dayN(CONTEST.start, X.last) + 1 : 0)),
      left = Math.max(0, dayN(X.last || CONTEST.start, CONTEST.end)),
      lastT = oplbPretty(X.last),
      acs = L.reduce((s, o) => s + o.total, 0),
      acL = L.reduce((s, o) => s + o.yday, 0),
      where = gst ? esc(SN(gst)) : 'all India';
    const langs = scLangs(gst);
    const img = (act, t) => langs.map(l => ba(act, ic('img', 15) + t + (langs.length > 1 ? ' · ' + esc(SC_M.label[l]) : ''), 'btn', `data-st="${gst}" data-lang="${l}"`)).join('');
    const top = `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px">${segc('lbb', [['ops', 'Operators'], ['ci', 'Cluster incharges']], ci ? 'ci' : 'ops', 'dk w')}<em>${ci ? 'The same contest, grouped by cluster incharge' : `Operator contest, ${oplbPretty(CONTEST.start)} to ${oplbPretty(CONTEST.end)} ${CONTEST.end.slice(0, 4)} · day ${run} of ${total}`}</em><span class="sp"></span>${ci || !L.length ? '' : `<span style="display:flex;gap:8px;flex-wrap:wrap">${img('lbcard', 'Share card')}${img('lbposter', 'Poster')}</span>`}</div>`;
    if (!L.length) return top + gr(pn(12, emp(`There are no contest acres for ${where} yet.`)));
    const hero = (l, t, s) => pn(col12(7), `<em>${l}</em><p style="font-size:${mob ? 28 : 38}px;font-weight:700;letter-spacing:-.03em;line-height:1.1">${nm(t.name)}</p><em>${s}</em><div class="hu" style="margin-top:12px">${nf(t.total)}${dot('ac')}</div><em>${nf(t.yday)} ac on ${lastT}</em>`, 'or');
    const base = mob ? 10 : 25;
    if (ci) {
      const B = oplbCiBoard(L, X.dates),
        C = B.cis,
        t = C[0],
        m = B.mostTop,
        n = lim('lbc', base);
      if (!t) return top + gr(pn(12, emp('No operator on this board names a cluster incharge.')));
      const sts = c => c.sts.map(x => STATE_NAMES[x] || x).join(', ');
      return (
        top +
        gr(
          hero(gst ? 'Leading cluster incharge in ' + where : 'Leading cluster incharge', t, `${esc(sts(t))} · ${pl(t.count, 'operator')}`) +
            k4(kt('Cluster incharges', nf(C.length), '', `holding ${pl(L.length, 'operator')}`, 'dg') + kt('Most in the top ' + B.topN, m ? nf(m.topN) : '—', '', m ? nm(m.name) : '') + kt('Contest acres', nf(acs), '', `${run} of ${total} days run`) + kt('On ' + lastT, nf(acL), 'ac', `${nf(C.filter(c => c.ran).length)} had an operator out`)) +
            pn(
              12,
              hd('Standings', `${where}, on the contest acres of every operator under them`) +
                list({
                  min: 900,
                  nocut: 1,
                  cols: [
                    { h: 'Cluster incharge', f: { o: o => nameC(`${o.rank}. ${nm(o.name)}`, `${esc(sts(o))}${o.past ? ` · ${o.past} past ${CONTEST.bar}` : ''}`) } },
                    { h: 'Since the day before', n: 1, c: 'Since the day before', f: { o: o => mv(o.delta, o.isNew) } },
                    { h: 'Operators', n: 1, c: 'Operators', f: { o: o => nf(o.count) } },
                    { h: 'Contest acres', n: 1, c: 'Contest acres', f: { o: o => `<b>${nf(o.total)}</b>` } },
                    { h: 'Acres each', n: 1, c: 'Acres each', f: { o: o => nf(o.avg) } },
                    { h: 'In the top ' + B.topN, n: 1, c: 'In the top ' + B.topN, f: { o: o => o.topN || '<em>—</em>' } },
                    { h: 'Last 7 days', c: 'Last 7 days', f: { o: sp7 } },
                    { h: '', c: ' ', top: 1, f: { o: o => mobC(titleCase(o.name), o.mob) } },
                  ],
                  nodes: C.slice(0, n).map(r => ({ l: 'o', r })),
                }) +
                moreB('lbc', C.length, base, 'cluster incharges'),
            ),
        )
      );
    }
    const t = L[0],
      past = L.filter(o => o.past).length,
      rk = o => (gst ? o.stRank : o.rank),
      mvo = o => (gst ? mv(o.stDelta, o.stIsNew) : mv(o.delta, o.isNew)),
      n = lim('lbo', base),
      SS = Object.keys(X.states)
        .filter(c => !gst || c === gst)
        .map(c => ({ c, L: X.states[c], t: X.states[c].reduce((s, o) => s + o.total, 0) }))
        .sort((a, b) => b.t - a.t),
      sb = mob ? 3 : 9,
      sub = o => `${gst ? '' : esc(SN(o.st)) + ' · '}CI ${nm(o.ci || 'not named')}`,
      pace = o => (o.past || !left ? '<em>' + (o.past ? 'past ' + CONTEST.bar : '—') + '</em>' : `<b>${d1(o.toBar / left)}</b><em> ac</em>`);
    const pod = ({ c, L: Q }) =>
      pn(
        gst ? 12 : col12(4),
        hd(esc(SN(c)), pl(Q.length, 'operator')) +
          Q.filter(o => o.stRank <= CONTEST.topPerState)
            .map(o => `<div class="pr"><i class="medal md${Math.min(3, o.stRank)}" style="font-style:normal">${o.stRank}</i><span><b>${nm(o.name)}</b> <span class="ind">#${o.rank} India</span><em>CI ${nm(o.ci || 'not named')} · ${mv(o.stDelta, o.stIsNew)}</em></span><span class="rr" style="flex:none"><b style="font-size:16px">${nf(o.total)} ac</b><em>${o.past ? 'past ' + CONTEST.bar : nf(o.toBar) + ' to go'}</em></span></div>`)
            .join(''),
      );
    return (
      top +
      gr(
        hero(gst ? 'Leading ' + where : 'Leading all India', t, sub(t) + (gst && X.india && X.india !== t ? ` · all-India leader ${nm(X.india.name)}, ${nf(X.india.total)} ac` : '')) +
          k4(kt(`Past the ${CONTEST.bar} ac bar`, nf(past), '', `of ${pl(L.length, 'operator')}`, 'dg') + kt('On the board', nf(L.length), '', gst ? 'operators' : `operators, ${pl(SS.length, 'state')}`) + kt('Contest acres', nf(acs), '', `${run} of ${total} days run`) + kt('On ' + lastT, nf(acL), 'ac', `${pl(L.filter(o => o.yday > 0).length, 'operator')} ran`)) +
          SS.slice(0, lim('lbs', sb)).map(pod).join('') +
          (SS.length > lim('lbs', sb) ? `<div class="s12">${moreB('lbs', SS.length, sb, 'states')}</div>` : '') +
          pn(
            12,
            hd('Standings', `${where}, on acres since ${oplbPretty(CONTEST.start)}; movement is against ${X.prev ? oplbPretty(X.prev) : 'the day before'}${left ? `; ${pl(left, 'day')} left` : ''}`) +
              list({
                min: 980,
                nocut: 1,
                cols: [
                  { h: 'Operator', f: { o: o => nameC(`${rk(o)}. ${nm(o.name)}`, sub(o)) } },
                  { h: 'Since the day before', n: 1, c: 'Since the day before', f: { o: mvo } },
                  { h: 'Acres run', n: 1, c: 'Acres run', f: { o: o => `<b>${nf(o.total)}</b>` } },
                  { h: 'Against ' + CONTEST.bar, c: 'Against ' + CONTEST.bar, f: { o: o => `<span style="display:block;min-width:${mob ? 0 : 150}px">${mt(P(o.total, CONTEST.bar), o.past ? 't' : 'o')}</span>` } },
                  { h: 'Needs a day', n: 1, c: 'Needs a day', f: { o: pace } },
                  { h: 'Last 7 days', c: 'Last 7 days', f: { o: sp7 } },
                  { h: '', c: ' ', top: 1, f: { o: o => mobC(titleCase(o.name), o.mob) } },
                ],
                nodes: L.slice(0, n).map(r => ({ l: 'o', r })),
              }) +
              moreB('lbo', L.length, base, 'operators'),
          ),
      )
    );
  }

  /* ================= what each page needs, its filters and its actions ================= */
  const LOAD = { snake: [SNAKE, () => live.loadSnake(), 'The season sheet', 'snakeretry', 'the season sheet'], product: [PROD, () => live.loadProduct(), 'The product sheet', 'productretry', 'the product sheet'], mpprod: [MPP, () => live.loadMPProduct(), 'The MP product tab', 'mppretry', 'the MP product tab'], leader: [OPLB, () => live.loadOplb(), 'The operator contest tab', 'oplbretry', 'the operator contest'] };
  function ready(v) {
    if (v === 'recap') need(PROD, live.loadProduct);
    if (v === 'insights') {
      need(SNAKE, live.loadSnake);
      need(PROD, live.loadProduct);
      const m = mode();
      if (m === 'week' || m === 'month') {
        need(TX, live.loadTx);
        need(WKP, live.loadWkp);
        if (m === 'month') need(MON, live.loadMon);
        if (!SNAKE.loaded) return SNAKE.error ? failed('The season sheet', 'snakeretry') : skel('the season sheet');
      }
    }
    if (v === 'snake') need(APM, live.loadApm);
    if (v === 'product') need(SNAKE, live.loadSnake);
    const L = LOAD[v];
    if (!L || L[0].loaded) return '';
    need(L[0], L[1]);
    return L[0].error ? failed(L[2], L[3]) : skel(L[4]);
  }
  function begin(v) {
    R = v === 'recap' ? recapAgg() : v === 'product' ? productAgg() : v === 'mpprod' ? mppAgg() : v === 'leader' ? oplbA() : null;
    A = v === 'insights' ? insAgg() : null;
  }
  function filters(v) {
    const S = state,
      o = [],
      one = (k, l, opts, cur, def = '', x = {}) => o.push({ k, l, opts, cur, set: String(cur) !== String(def), val: (opts.find(p => String(p[0]) === String(cur)) || opts[0])[1], show: 1, ...x });
    if (v === 'insights' && A) {
      const m = mode();
      if (!A.lock && gateCanSwitchStates()) one('insSt', 'Scope', [['', 'All India'], ...INS_STATES.filter(gateAllowsState).map(c => [c, SN(c)])], A.gst || '');
      if (m === 'week') {
        const L = [];
        for (let i = 0; i <= 52; i++) {
          const w = insWeekWindow(i);
          if (w && (!w.from || w.from >= 0)) L.push([i, weekT(w)]);
        }
        if (L.length) one('insWeekBack', 'Week', L, S.insWeekBack | 0, 0);
      }
      if (m === 'month') {
        const L = [];
        for (let i = 0; i < 12; i++) {
          const w = insMonthWindow(i);
          if (!w) break;
          L.push([i, monT(w)]);
        }
        if (L.length) one('insMonthBack', 'Month', L, S.insMonthBack | 0, 0);
      }
      if (m === 'yday') {
        const p = people();
        one('insAm', 'Area manager', [['', 'All'], ...p.ams.map(x => [x, titleCase(x)])], p.am);
        one('insCo', 'Cluster officer', [['', 'All'], ...p.cos.map(x => [x, titleCase(x)])], p.co);
      }
    }
    if (v === 'snake') {
      one('snState', 'State', [['ALL', 'All India'], ...INS_STATES.map(c => [c, SN(c)])], S.snState || 'ALL', 'ALL');
      const day = (k, l, off, def, lab) => o.push({ k, l, show: 1, set: off !== def, val: dt(snakeOffToDate(off)) + ' ' + snakeOffToDate(off).slice(0, 4), day: { lo: snakeOffToDate(0), hi: snakeOffToDate(SNAKE_LEN - 1), cur: snakeOffToDate(off), yday: snakeOffToDate(def), lab } });
      day('snFrom', 'From', S.snFrom, 0, 'Season start');
      day('snTo', 'To', S.snTo, TO(), 'Today');
    }
    if (v === 'product' && R) {
      one('pmCo', 'Company', [['ALL', 'UPL + SWAL'], ['UPL', 'UPL'], ['SWAL', 'SWAL']], S.pmCo, 'ALL');
      one('pmState', 'State', R.stateOptions.map(x => [x.v, x.t]), S.pmState, 'ALL');
      one('pmMeasure', 'Acres', [['ytd', 'Season total'], ['yday', 'Yesterday']], R.key, 'ytd');
    }
    if (v === 'mpprod' && R) {
      if (!R.lock) one('mpCo', 'Company', [['ALL', 'UPL + SWAL'], ['UPL', 'UPL'], ['SWAL', 'SWAL']], S.mpCo, 'ALL');
      one('mpTerr', 'Territory', R.terrOptions.map(x => [x.v, x.v ? titleCase(x.t) : x.t]), R.terr);
      one('mpMeasure', 'Acres', [['ytd', 'Season to date'], ['mtd', 'This month'], ['yday', 'Yesterday']], R.key, 'ytd');
    }
    if (v === 'leader' && R && !gateDefaultState() && gateCanSwitchStates()) one('lbSt', 'Scope', [['', 'All India'], ...Object.keys(R.states).filter(c => c && gateAllowsState(c)).sort((a, b) => SN(a).localeCompare(SN(b))).map(c => [c, SN(c)])], lbSt());
    return o;
  }
  const TO = () => Math.max(0, Math.min(SNAKE_LEN - 1, snakeTodayOff()));
  const DEF = { snState: 'ALL', pmCo: 'ALL', pmState: 'ALL', pmMeasure: 'ytd', mpCo: 'ALL', mpMeasure: 'ytd' };
  function setF(k, v) {
    if (k === 'insSt' || k === 'lbSt') {
      if (v && !gateAllowsState(v)) return;
      state[k] = v;
      if (k === 'insSt') Object.assign(state, { insAm: '', insCo: '' });
    } else if (k === 'insAm') Object.assign(state, { insAm: v, insCo: '' });
    else if (k === 'insWeekBack' || k === 'insMonthBack') state[k] = Math.max(0, +v || 0);
    else if (k === 'snFrom') {
      state.snFrom = v ? (snakeDateToOff(v) ?? state.snFrom) : 0;
      state.snTo = Math.max(state.snFrom, state.snTo);
    } else if (k === 'snTo') {
      state.snTo = v ? (snakeDateToOff(v) ?? state.snTo) : TO();
      state.snFrom = Math.min(state.snTo, state.snFrom);
    } else state[k] = v || DEF[k] || '';
    const ev = { pmCo: ['product_company', 'co'], mpCo: ['mpprod_company', 'co'], mpMeasure: ['mpprod_measure', 'm'], mpTerr: ['mpprod_territory', 'terr'] }[k];
    if (ev) track(ev[0], { [ev[1]]: v || 'all' });
  }
  const CLR = {
    insights: () => Object.assign(state, { insSt: '', insAm: '', insCo: '', insWeekBack: 0, insMonthBack: 0 }),
    snake: () => Object.assign(state, { snState: 'ALL', snFrom: 0, snTo: TO() }),
    product: () => Object.assign(state, { pmCo: 'ALL', pmState: 'ALL', pmMeasure: 'ytd' }),
    mpprod: () => Object.assign(state, { mpCo: 'ALL', mpTerr: '', mpMeasure: 'ytd' }),
    leader: () => Object.assign(state, { lbSt: '' }),
  };
  return {
    ready,
    begin,
    sig: () => [state.insMode, state.insSt, state.insWeekBack, state.insMonthBack, state.insAm, state.insCo, state.snState, state.snFrom, state.snTo, state.pmCo, state.pmState, state.pmMeasure, state.mpCo, state.mpTerr, state.mpMeasure, state.lbSt, state.lbBoard].join('|'),
    head(v) {
      const s = { recap: 'All India', insights: A && A.gst ? A.regionName : stN(gateDefaultState() || (gateAllowsState(state.insSt) ? state.insSt : '')), snake: stN(state.snState), product: state.pmState === 'OT' ? 'Other states' : stN(state.pmState), mpprod: 'Madhya Pradesh', leader: stN(lbSt()) }[v];
      return { scope: s };
    },
    filters,
    setF,
    clear: v => CLR[v] && CLR[v](),
    csv: () => null,
    pages: { recap: pgRecap, insights: pgIns, snake: pgSnake, product: pgProduct, mpprod: pgMp, leader: pgLeader },
    sheets: {},
    acts: {
      insm(k) {
        state.insMode = k;
        if (k !== 'yday') Object.assign(state, { insAm: '', insCo: '' });
        track('insights_mode', { mode: k });
      },
      insst(k) {
        setF('insSt', k);
        U.toTop = true;
      },
      sntw(k) {
        state.snTrendWin = +k || 30;
      },
      pmst(k) {
        setF('pmState', k);
      },
      mpt(k) {
        setF('mpTerr', k);
      },
      lbb(k) {
        state.lbBoard = k === 'ci' ? 'ci' : 'ops';
      },
    },
  };
}
