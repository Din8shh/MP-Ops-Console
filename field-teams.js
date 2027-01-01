/* The Wheat team pages (state, sales, company teams and their leaders) in the Field look: Retailers, Territories, TMs and
   FOs, Map, and the machine panel. Every figure comes from index.html (wTeamTree, wTeamFigs, wchoroData …).
   Two standing rules: these logins never read the word for the device whose acres they see (it is "acres sprayed"), and a
   SWAL login sees machines only, never deployed / in transit / pending, and no pin map. */
export function pages(F) {
  const {
    U, live, P, gr, ranks, lim, moreB, callI, mobC, zmap, fitPts, place, clump, fig, sec, dr, person, bnr, skel, failed,
    esc, nf, af, pf, dt, pl, ic, bt, ba, sq, chip, segc, mt, stk, pn, hd, sel, emp, og, cbt, navA, mw, bars, list, nameC, mlineOf,
  } = F;
  const {
    state, WRET, WM, GATE, gateAllows, gateAllowsState, gateCanSwitchStates, STATE_NAMES, titleCase, track, wpDate, wIsYday, wDayWord, wDayHead, wtDays, wtAc,
    wTeamTree, wTeamFigs, wTeamBrk, wTeamSorts, wStageWord, wSwal, WTEAM_TGT, wterrAgg, wchoroData, wcCount, WM_TEST, wmShowOpts, wmShowKey, wmShown, wmTone,
    wmGeo, WRET_NO_TERR, wLoadTxt, aliasTerr, realTel,
  } = live;
  let SW, BOTH, SWST;
  const role = () => {
    SW = wSwal();
    BOTH = GATE.cur.org === 'Both';
    SWST = gateCanSwitchStates();
  };
  role();
  const VW = {
    wplan: ['Retailers', 'ret'],
    wterr: ['Territories', 'terr'],
    wfo: ['TMs and FOs', 'fo', 'FOs'],
    wmap: ['Map', 'map'],
  };
  const K = Object.keys(VW);
  const mcB = m => bt('mc', m.mc, esc(m.mc), 'mcb') + (BOTH ? ' ' + og(m.org) : '');
  const nm = s => esc(titleCase(s || '')),
    dD = () => dt(WRET.yday),
    d0 = () => dt(WRET.log.firstDate),
    who = m => (m.opName ? nm(m.opName) : m.opNum ? esc(m.opNum) : '');
  const isR = () => U.view === 'wplan';
  let T, A, M, F0;
  const coT = () => {
    const o = BOTH ? (isR() ? state.wpOrg : state.wtOrg) : GATE.cur.org;
    return o === 'UPL' || o === 'SWAL' ? o : 'UPL + SWAL';
  };
  const stT = () => (A && A.st ? STATE_NAMES[A.st] : SWST ? 'HR + PB' : STATE_NAMES[GATE.cur.states[0]]);
  /* one pick holds on every page: the Retailers page keeps its own copy of each filter */
  const FK = { st: ['wtSt', 'wpSt'], org: ['wtOrg', 'wpOrg'], terr: ['wtTerr', 'wpTerr'], tm: ['wtTm', 'wpTm'], fo: ['wpFo'] },
    FO = ['st', 'org', 'terr', 'tm', 'fo'];
  function setF(k, v) {
    if (k === 'day') {
      state.wDay = v && v !== WRET.ydayCal ? v : '';
      return;
    }
    if (k === 'st' && v && !gateAllowsState(v)) return;
    if (k === 'org' && !gateAllows(v === 'ALL' ? 'Both' : v)) return;
    FK[k].forEach(s => (state[s] = v));
    FO.slice(Math.max(FO.indexOf(k) + 1, 2)).forEach(q => FK[q].forEach(s => (state[s] = '')));
  }
  function filters() {
    const mk = (k, l, one, L, cur) => ({ k, l, opts: [['', 'All ' + one]].concat(L.map(x => [x, titleCase(x)])), cur: cur || '', set: !!cur, val: cur ? titleCase(cur) : 'All' });
    const o = [
      {
        k: 'day',
        l: 'Day',
        show: 1,
        set: !wIsYday(),
        val: wIsYday() ? 'Yesterday, ' + dD() : dD(),
        day: { lo: WRET.log.firstDate, hi: WRET.ydayCal, cur: WRET.yday },
      },
    ];
    if (SWST)
      o.push({ k: 'st', l: 'State', show: 1, opts: [['', 'HR + PB'], ['HR', 'Haryana'], ['PB', 'Punjab']], cur: A.st || '', set: !!A.st, val: A.st ? STATE_NAMES[A.st] : 'HR + PB' });
    if (BOTH) o.push({ k: 'org', l: 'Company', show: 1, opts: [['ALL', 'UPL + SWAL'], ['UPL', 'UPL'], ['SWAL', 'SWAL']], cur: A.org, set: A.org !== 'ALL', val: coT() });
    o.push(mk('terr', 'Territory', 'territories', A.terrs, A.terr), mk('tm', 'TM', 'TMs', A.tms, A.tm));
    if (isR()) o.push(mk('fo', 'FO', 'FOs', A.fos, A.fo));
    return o;
  }
  /* ---- the strip every page opens with ---- */
  function strip() {
    const mob = U.mob,
      dw = wDayWord(),
      terr = l => new Set(l.filter(m => m.territory !== WRET_NO_TERR).map(m => m.st + '|' + m.territory)).size,
      nT = terr(M),
      nS = terr(M.filter(m => m.acY > 0)),
      sb = M.filter(m => wTeamBrk(m) && m.acY > 0).length,
      stale = WRET.lastDate && WRET.lastDate < WRET.yday,
      big = (l, v, s, c = '') => `<div><em>${l}</em><b class="bg34"${c ? ` style="color:${c}"` : ''}>${v}</b><em>${s}</em></div>`;
    const ac = pn(
      mob ? 12 : 7,
      `<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><em>Acres sprayed this season</em><div class="hu">${nf(F0.acAll)}<em style="font-size:18px;letter-spacing:0"> ac</em></div><em>${d0()} to ${dD()}</em></div><div${mob ? '' : ' style="text-align:right"'}><em>${wIsYday() ? 'Yesterday, ' : 'On '}${dD()}</em><b class="bg34">${af(F0.acY)}<em style="font-size:16px;letter-spacing:0"> ac</em></b></div></div><div style="height:16px"></div><div class="stk" style="height:16px;background:#ffb066"><i class="k-x1" style="flex:${(F0.pct || 0).toFixed(2)} 0 0px"></i><i style="flex:${Math.max(0, 100 - (F0.pct || 0)).toFixed(2)} 0 0px;background:transparent"></i></div><div style="display:flex;justify-content:space-between;margin-top:8px;gap:12px"><b style="font-size:16px">${pf(F0.pct)} of target</b><em>${nf(F0.plan)} ac, at ${WTEAM_TGT} ac per machine</em></div>${stale ? `<div class="note" style="margin-top:12px;background:#ffcf9e">The sheet’s acres stop at ${dt(WRET.lastDate)}.</div>` : ''}`,
      'or',
    );
    const mc = pn(
      mob ? 12 : 5,
      `<div class="g2x2">${big(SW ? 'Machines' : 'Machine plan', nf(F0.n), A.terr ? 'in ' + nm(A.terr) : 'in ' + pl(nT, 'territory', 'territories'))}${big('Ran ' + dw, nf(F0.ranY), `${pf(P(F0.ranY, F0.n))} of ${nf(F0.n)}`)}${big('Breakdown', nf(F0.brk), `${SW ? `of ${nf(F0.n)}` : `of ${nf(F0.dep)} deployed`}${sb ? ` · ${nf(sb)} still sprayed` : ''}`, '#f3a193')}${big('Operators mapped', nf(F0.op), F0.n - F0.op ? `${pl(F0.n - F0.op, 'machine')} without one` : 'every machine has one')}</div>`,
      'dg',
    );
    const st = SW
      ? pn(
          12,
          hd('Acres sprayed by day', `${d0()} to ${dD()} · ${nS} of ${pl(nT, 'territory', 'territories')} sprayed ${dw}`) + dayBars(),
        )
      : pn(
          12,
          `<div style="display:flex;gap:${mob ? 12 : 28}px;align-items:center;flex-wrap:wrap"><b style="font-size:16px">Where the plan stands${wIsYday() ? '' : ' today'}</b><span style="flex:1;min-width:${mob ? '100%' : '200px'}">${stk([[F0.dep, 't'], [F0.transit, 'a'], [F0.wait, 'g']], 14)}</span><span class="lgr" style="margin:0">${[['t', 'Deployed', F0.dep], ['a', 'In transit', F0.transit], ['g', 'Pending', F0.wait]].map(([c, l, v]) => `<span>${sq(c)}${l} <b>${nf(v)}</b> ${pf(P(v, F0.n))}</span>`).join('')}</span></div>`,
        );
    const BR = M.filter(wTeamBrk).sort((a, b) => b.acAll - a.acAll),
      base = mob ? 3 : 4,
      n = lim('brk', base);
    const bl = BR.length
      ? pn(
          12,
          hd(`<span class="k">${sq('r')}</span> Breakdown machines · ${nf(BR.length)}`, `open on ${dD()}; ${mob ? 'tap' : 'click'} one for who to call`) +
            `<div class="nrg">${BR.slice(0, n)
              .map(
                m =>
                  `<div class="nrc"><span>${mcB(m)}<em>${nm(m.territory)} · ${nm(m.party || 'No retailer named')}</em><em>${who(m) || 'No operator'}${m.acY > 0 ? ' · sprayed ' + af(m.acY) + ' ac' : ''}</em></span>${callI(m.opName || 'the operator', m.opNum) || callI('TM ' + (m.retailer.tmName || ''), m.retailer.tmMob)}</div>`,
              )
              .join('')}</div>` +
            moreB('brk', BR.length, base, 'machines'),
        )
      : pn(12, `<b>No ${SW ? '' : 'deployed '}machine has an open breakdown on ${dD()}.</b>`);
    return ac + mc + st + bl;
  }
  const dayBars = () => {
    const D = wtDays();
    return bars({ W: U.mob ? mw(326) : 1290, H: U.mob ? 150 : 180, days: D, vals: D.map(d => M.reduce((a, m) => a + (m.days[d] || 0), 0)) });
  };
  /* ---- the tree: retailer, territory or TM, down to the machine ---- */
  const frac = (a, b, c) => `<span class="frc"><b>${nf(a)}</b><em> of ${nf(b)}</em><span>${mt(P(a, b), c)}</span></span>`;
  const stageT = m => (wTeamBrk(m) ? '<span class="tag tg-r">! Breakdown</span>' : m.acY > 0 ? '<span class="tag tg-t">✓ Ran</span>' : '<span class="tag tg-a">○ Idle</span>');
  function tree() {
    const mob = U.mob,
      v = U.view,
      R = v === 'wplan',
      people = x => (x.people || []).filter(p => p.n),
      name = x =>
        nameC(
          x.none && !R ? (v === 'wfo' ? (x.label === 'FO' ? 'FO not named on the sheet' : 'No TM on the sheet') : 'No territory on the sheet') : nm(x.name),
          [x.label, x.sub, x.tag, people(x).map(p => p.lab + ' ' + nm(p.n)).join(' · ') || (v === 'wterr' && !x.none ? 'No TM on the sheet' : '')].filter(Boolean).join(' · '),
          BOTH && R ? esc(x.org) : '',
        ),
      col = (h, k, f, fm, x = {}) => ({ h, k, n: 1, c: h, ...x, f: { a: f, b: f, m: fm || (() => '') } }),
      dh = wIsYday() ? 'yesterday' : dD();
    const cols = [
      {
        h: T.head.replace('·', 'and'),
        k: 'name',
        f: { a: name, b: name, m: m => `${mcB(m)}<em style="display:block">${who(m) || '<span class="noop">No operator</span>'}</em>` },
      },
      col(SW ? 'Machines' : 'Plan', 'n', x => `<b>${nf(x.f.n)}</b>`),
      ...(SW
        ? []
        : [
            col('Deployed', 'dep', x => nf(x.f.dep), m => (m.stage === 'dep' ? '✓ ' : '') + wStageWord(m)),
            col('In transit', 'transit', x => (x.f.transit ? nf(x.f.transit) : '<em>0</em>')),
          ]),
      col('Breakdown', 'brk', x => (x.f.brk ? `<b class="tr">${nf(x.f.brk)}</b>` : '<em>0</em>'), m => (wTeamBrk(m) ? '<span class="tag tg-r">! Breakdown</span>' : '<em>No</em>')),
      col('Ran ' + dh, 'ranY', x => frac(x.f.ranY, x.f.n, 't'), m => (m.acY > 0 ? '✓ Ran' : '<em>○ Idle</em>')),
      col('Operators mapped', 'opPct', x => frac(x.f.op, x.f.n, 'o'), m => (who(m) ? '✓' : '<span class="noop">None</span>')),
      col('Acres ' + dh, 'acY', x => `<b>${af(x.f.acY)}</b>`, m => af(m.acY)),
      col(
        'Season acres, of target',
        'acAll',
        x => `<span class="frc w2"><b>${nf(x.f.acAll)}</b><em> of ${nf(x.f.plan)} · ${pf(x.f.pct)}</em><span>${mt(x.f.pct, 'o')}</span></span>`,
        m => `${nf(wtAc(m))}<em> of ${WTEAM_TGT}</em>`,
        { w: 2 },
      ),
      {
        h: '',
        c: 'call',
        top: 1,
        f: {
          a: x => {
            const p = v === 'wfo' ? (x.none ? null : { n: x.name, mob: x.mob }) : people(x).find(q => realTel(q.mob));
            return p ? mobC(titleCase(p.n), p.mob) : '';
          },
          b: x => (x.none ? '' : mobC(titleCase(x.name), x.mob)),
          m: m => mobC(titleCase(m.opName || 'the operator'), m.opNum),
        },
      },
    ];
    const mk = m => ({ l: 'm', r: m }),
      base = mob ? 6 : 12,
      n = lim('tree', base),
      grp = x => x.groups.flatMap(g => (g.label ? [{ h: esc(g.label) }] : []).concat(g.mcs.map(mk)));
    const nodes = T.nodes.slice(0, n).map(x => ({
      l: 'a',
      r: x,
      act: 'texp',
      key: x.key,
      open: x.open,
      more: v === 'wfo' ? 'FOs' : 'machines',
      kids: () => (x.kids ? x.kids.map(k => ({ l: 'b', r: k, act: 'texp', key: k.key, open: k.open, kids: () => grp(k) })) : grp(x)),
    }));
    const line = mlineOf(m => `${stageT(m)}<em>season ${nf(wtAc(m))} ac</em>`, m => `${who(m) || 'No operator'}${v === 'wplan' ? '' : ' · ' + nm(m.party)}`),
      srt = sel('tsort', wTeamSorts(), T.sort, 'Sort'),
      sub = { wplan: 'a row opens his machines', wterr: 'a row opens its machines', wfo: 'a TM opens his FOs, an FO his machines' }[v];
    return pn(
      12,
      hd(`${{ wplan: 'Retailers', wterr: 'Territories', wfo: 'Territory managers' }[v]} · ${nf(T.count)}`, [T.extra, sub].filter(Boolean).join(' · '), mob ? '' : srt) +
        (mob ? `<div style="margin-bottom:10px">${srt}</div>` : '') +
        (T.nodes.length
          ? list({ min: SW ? 1040 : 1180, nocut: 1, cols, nodes, sort: T.sort, sortAct: 'thead', mline: line }) + moreB('tree', T.nodes.length, base, T.title.toLowerCase())
          : emp('Nothing matches these filters.', 'clear')),
    );
  }
  const wait = () => {
    if (!WRET.loaded) return WRET.error ? failed('The sheet', 'wpretry') : skel('today’s sheet', Math.max(0, Math.round((Date.now() - (WRET.t0 || Date.now())) / 1000)));
    return U.view === 'wmap' && !wmGeo() ? skel('the district map') : '';
  };
  /* ---- the map page ---- */
  const MS = ['#fbe0c6', '#f8bf8b', '#f39a4e', '#e8740f', '#b94c00'],
    RS = ['#fde3de', '#f8b9ad', '#ee8573', '#d6402a', '#9c2413'];
  const ptsOf = b => b.pts || (b.pts = (b.d.match(/-?\d+\.?\d*[ ,]-?\d+\.?\d*/g) || []).map(s => s.split(/[ ,]/).map(Number)));
  const sid = () => [A.sig, WRET.yday, U.mob].join('|');
  function home(X, bw, bh) {
    const on = WM.base.filter(b => {
      const d = X.D[b.st + '|' + b.name];
      return d && (!A.terr || d.terrs[A.terr] != null);
    });
    return fitPts(on.flatMap(ptsOf), { H: WM.H, bw, bh, pad: 1.1 });
  }
  function heat(X) {
    const mob = U.mob,
      bw = mob ? mw(326) : 760,
      bh = mob ? 330 : 560,
      cnt = X.cnt,
      pal = X.bad ? RS : MS;
    return (
      zmap({
        W: WM.W,
        H: WM.H,
        bw,
        bh,
        sig: 'h' + sid(),
        home: home(X, bw, bh),
        label: 'Territories',
        lock: !SW,
        draw: u => {
          const L = [];
          const land = WM.base
            .map(b => {
              const d = X.D[b.st + '|' + b.name],
                k = d ? X.cls(d.ac) : -1,
                tn = d ? Object.keys(d.terrs) : [];
              if (d) {
                const [x, y] = WM.proj(b.c[0], b.c[1]);
                L.push({
                  x,
                  y,
                  w: d.ac + 0.01,
                  dk: k >= (X.bad ? 2 : 3),
                  t: [tn.join(' + '), cnt ? (mob ? nf(d.ac) : `${nf(d.ac)} of ${nf(d.n)}`) : nf(d.ac) + (mob ? '' : ' ac'), ...(mob || cnt ? [] : [`${nf(d.ran)} of ${nf(d.n)} ran`])],
                });
              }
              return `<path d="${b.d}" fill="${k >= 0 ? pal[k] : d ? '#dfe9e3' : '#edf1ee'}" stroke="${tn.includes(A.terr) ? '#10231b' : '#fff'}" stroke-width="${((tn.includes(A.terr) ? 3 : 1.6) * u).toFixed(1)}"${tn.length === 1 ? ` data-fa="tterr" data-k="${esc(tn[0])}" cursor="pointer"` : ''} data-tip="${esc(b.name + (d ? `\n${cnt ? pl(d.ac, 'machine') + ' of ' + nf(d.n) : af(d.ac) + ' ac · ' + nf(d.ran) + ' of ' + nf(d.n) + ' machines ran'}` : '\nNo territory of ours'))}"/>`;
            })
            .join('');
          return land + place(L, u);
        },
      }) +
      `<div class="lgr">${pal.map(c => `<i class="sq" style="background:${c};width:26px"></i>`).join('')}<span>${cnt ? '1 to ' + nf(X.mx) + ' machines' : '0 to ' + nf(X.mx) + ' ac'}</span><span><i class="sq" style="background:#edf1ee"></i>No territory of ours</span></div>`
    );
  }
  const TC = { y: '#128a55', s: '#2f6fd0', n: '#f0b429' },
    TO = { n: 0, s: 1, y: 2 };
  const showT = t => t.replace('{day}', wDayWord()).replace('No operator mapped', 'No operator');
  const chips = () =>
    `<div class="crow${U.mob ? ' sc' : ''}" style="margin-bottom:12px">${wmShowOpts()
      .map(([k, t]) => chip('set2', 'wmShow|' + k, showT(t), wmShowKey() === k, M.filter(WM_TEST[k]).length))
      .join('')}</div>`;
  function pins(X) {
    const mob = U.mob,
      bw = mob ? mw(326) : 760,
      bh = mob ? 380 : 560,
      L = wmShown(A),
      at = L.filter(m => m.lat != null && m.lon != null);
    return (
      zmap({
        W: WM.W,
        H: WM.H,
        bw,
        bh,
        sig: 'p' + sid() + wmShowKey(),
        home: fitPts(at.map(m => WM.proj(m.lon, m.lat)), { H: WM.H, bw, bh }) || home(X, bw, bh),
        label: pl(at.length, 'machine') + ' at their last position',
        draw: u => {
          const land = WM.base
            .map(b => `<path d="${b.d}" fill="${X.D[b.st + '|' + b.name] ? '#dfe9e3' : '#edf1ee'}" stroke="#fff" stroke-width="${(1.4 * u).toFixed(1)}"/>`)
            .join('');
          const names = place(
            WM.base
              .filter(b => X.D[b.st + '|' + b.name])
              .map(b => {
                const [x, y] = WM.proj(b.c[0], b.c[1]);
                return { x, y, w: 1, t: [b.name] };
              }),
            u,
          ).replace(/font-weight:700/g, 'font-weight:500');
          const g = clump(
            at.map(m => {
              const [x, y] = WM.proj(m.lon, m.lat);
              return { x, y, k: wmTone(m), ring: !(m.opName || m.opNum), m };
            }),
            (mob ? 17 : 18) * u,
          ).sort((a, b) => TO[a.k] - TO[b.k]);
          return (
            land +
            names +
            g
              .map(q => {
                const key = q.list.map(m => m.mc).join(','),
                  on = U.pin === key,
                  r = (q.n > 1 ? (q.n > 9 ? 12 : 10) : 6.5) * (on ? 1.3 : 1) * u;
                return `<g data-fa="pin" data-k="${esc(key)}" cursor="pointer" data-tip="${esc(q.n > 1 ? pl(q.n, 'machine') + ' here' : `${q.list[0].mc} · ${q.list[0].territory}\n${af(wtAc(q.list[0]))} ac this season`)}"><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(18 * u).toFixed(1)}" fill="transparent"/><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${TC[q.k]}" stroke="${q.ring ? '#d6402a' : '#fff'}" stroke-width="${((on ? 3 : q.ring ? 2.2 : 1.5) * u).toFixed(1)}"/>${q.n > 1 ? `<text x="${q.x.toFixed(1)}" y="${(q.y + 4.3 * u).toFixed(1)}" text-anchor="middle" font-size="${(12.5 * u).toFixed(1)}" style="font-weight:700;pointer-events:none" fill="${q.k === 'n' ? '#10231b' : '#fff'}">${q.n}</text>` : ''}</g>`;
              })
              .join('')
          );
        },
      }) +
      `<div class="lgr"><span><i class="sq rd" style="background:${TC.y}"></i>Sprayed ${wDayWord()}</span><span><i class="sq rd" style="background:${TC.s}"></i>Sprayed earlier</span><span><i class="sq rd" style="background:${TC.n}"></i>Not sprayed yet</span><span><i class="sq rd" style="background:#fff;box-shadow:0 0 0 2px #d6402a inset"></i>No operator</span></div><p class="nt" style="padding:8px 0 0">Positions are the last ping and approximate.${wIsYday() ? '' : ` Colours are for ${dD()}; positions are today’s.`}${at.length < L.length ? ` ${pl(L.length - at.length, 'machine has', 'machines have')} no usable position.` : ''}</p>`
    );
  }
  function mcList(L, s, t, sub) {
    const mob = U.mob,
      base = mob ? 5 : s === 12 ? 12 : 9,
      n = lim('mcl', base),
      at = U.pin ? M.filter(m => U.pin.split(',').includes(m.mc)) : [];
    const line = m =>
      bt(
        'mc',
        m.mc,
        `<span><b>${esc(m.mc)}</b> ${BOTH ? og(m.org) : ''}<em>${nm(m.territory)} · ${who(m) || 'No operator'}</em></span><span class="r">${stageT(m)}<em>season ${nf(wtAc(m))} ac</em></span>${ic('rt', 15)}`,
        'mlp',
      );
    return pn(
      s,
      (at.length ? `<div class="pin2" style="margin:0 0 14px">${hd(at.length > 1 ? pl(at.length, 'machine') + ' at this spot' : 'The pin you picked', '')}${at.map(line).join('')}${navA(at[0], ic('nav', 15) + 'Navigate', 'cb or2')}</div>` : '') +
        hd(t, sub) +
        (L.length ? `<div class="${s === 12 && !mob ? 'mc2' : ''}">${L.slice(0, n).map(line).join('')}</div>` + moreB('mcl', L.length, base, 'machines') : emp('No machine matches.')),
    );
  }
  function pgMap() {
    const mob = U.mob,
      X = wchoroData(A),
      cnt = X.cnt,
      day = X.per === 'day',
      ran = M.filter(m => wtAc(m) > 0).length,
      base = mob ? 6 : 11;
    const box = (l, v, s) => `<div><em>${l}</em><b style="display:block;font-size:${mob ? 24 : 32}px;letter-spacing:-.03em">${v}</b><em>${s}</em></div>`;
    const terrAc = new Set(M.filter(m => m.territory !== WRET_NO_TERR && wtAc(m) > 0).map(m => m.st + '|' + m.territory)).size;
    const hero = pn(
      12,
      `<div style="display:grid;grid-template-columns:${mob ? '1fr 1fr' : '1.5fr 1fr 1fr 1fr'};gap:16px;align-items:end"><div style="${mob ? 'grid-column:1/-1' : ''}"><em>Acres sprayed this season</em><div class="hu" style="font-size:${mob ? 50 : 60}px">${nf(F0.acAll)}<em style="font-size:18px;letter-spacing:0"> ac</em></div><em>${af(F0.acY)} ac ${wDayWord()}</em></div>${box('Machines in territories', nf(X.n), `across ${pl(X.nT, 'territory', 'territories')}`)}${box('Machines that have run', `${nf(ran)} of ${nf(F0.n)}`, pf(P(ran, F0.n)))}${box('Territories with acres', `${nf(terrAc)} of ${nf(X.nT)}`, X.nT > terrAc ? nf(X.nT - terrAc) + ' with none' : 'every one has acres')}</div>`,
      'or',
    );
    const per = segc('set2', [['wcPer|season', 'Season'], ['wcPer|day', wDayHead()]], 'wcPer|' + X.per),
      img = mob || cnt ? '' : ba('wcdl', ic('img', 15) + 'Image', 'btn', 'title="Download the map as a picture"'),
      lab = cnt ? showT((wmShowOpts().find(o => o[0] === cnt) || ['', ''])[1]) : '';
    const hm = pn(
      mob ? 12 : 7,
      hd(
        cnt ? esc(lab) : 'Acres sprayed by territory',
        cnt ? 'machines per territory' : day ? 'on ' + dD() : `${d0()} to ${dD()}`,
        cnt ? '' : `<span style="display:flex;gap:8px">${per}${img}</span>`,
      ) +
        (SW ? chips() : '') +
        heat(X),
    );
    const tb = pn(
      mob ? 12 : 5,
      hd('Territories', `${cnt ? 'machines' : 'acres ' + (day ? wDayWord() : 'this season')}; ${mob ? 'tap' : 'click'} one to see only its machines`) +
        ranks(
          X.T.slice(0, lim('terr', base)).map(t => [nm(t.name), t.ac, cnt ? `of ${pl(t.n, 'machine')}` : `${nf(t.ran)} of ${pl(t.n, 'machine')} ran`, null, ['tterr', t.name, t.name === A.terr]]),
          { f: nf, c: X.bad ? 'r' : 'o' },
        ) +
        moreB('terr', X.T.length, base, 'territories') +
        (A.terr ? bt('tterr', A.terr, 'Show every territory', 'xp') : '') +
        (X.noTerr ? `<p class="nt" style="padding:10px 0 0">${pl(X.noTerr, 'machine')} without a territory on the sheet ${X.noTerr === 1 ? 'is' : 'are'} not on this map.</p>` : ''),
    );
    const L = wmShown(A).slice();
    if (SW) {
      const by = L.sort((a, b) => b.acY - a.acY || wtAc(b) - wtAc(a));
      return gr(hero + hm + tb + pn(12, hd('Acres sprayed by day', `${d0()} to ${dD()}`) + dayBars()) + mcList(by, 12, cnt ? `${esc(lab)} · ${nf(L.length)}` : 'Machines behind the map', cnt ? 'tap one for who to call' : 'every machine in view'));
    }
    const pm = pn(mob ? 12 : 7, hd('Where each machine is', `its last position; ${mob ? 'tap' : 'click'} a pin for the machine`) + chips() + pins(X));
    return gr(hero + hm + tb + pm + mcList(L.sort((a, b) => b.acY - a.acY || wtAc(b) - wtAc(a)), mob ? 12 : 5, 'Machines in view', `${nf(L.length)} · sprayed ${wDayWord()} first`));
  }
  /* ---- one machine ---- */
  function panel(m) {
    const D = WRET.yday,
      ds = Object.keys(m.days)
        .filter(d => d <= D && m.days[d] > 0)
        .sort(),
      ac = wtAc(m),
      R = m.retailer,
      dep = m.stage === 'dep';
    return dr({
      title: m.mc,
      org: BOTH ? m.org : '',
      sub: `${nm(m.party)} · ${m.territory === WRET_NO_TERR ? 'no territory on the sheet' : nm(m.territory)}, ${STATE_NAMES[m.st] || m.st}`,
      tags: stageT(m) + cbt('the operator ' + (m.opName || ''), m.opNum, 'Call operator', 'or2') + cbt('CI ' + m.co, m.coMob, 'Call CI', 'lt'),
      body:
        `<div class="sg">${fig('Season acres', af(ac), 'ac', `${pf(P(ac, WTEAM_TGT))} of ${WTEAM_TGT} ac`)}${fig(wDayHead(), af(m.acY), 'ac', dt(D))}${fig('Days sprayed', nf(ds.length), '', ds.length ? 'last ' + dt(ds[ds.length - 1]) : 'none yet')}${SW ? '' : fig('Handover', wStageWord(m), '', wIsYday() ? '' : 'today')}${fig('Breakdown', SW || dep ? (wTeamBrk(m) ? '<span class="tr">Open</span>' : 'None') : '—', '', SW || dep ? 'on ' + dt(D) : 'not deployed yet')}${fig('Operator', who(m) ? 'Mapped' : 'Not mapped')}${fig('Last ping', dt(m.lastPing), '', m.lastPing ? '' : 'none on the sheet')}</div>` +
        sec(
          'Who to call',
          '',
          `<div class="pr"><span><em>Retailer</em><b>${nm(m.party)}</b><em>${m.village ? esc(m.village) : 'village not on the sheet'}</em></span></div>` +
            [['Operator', m.opName || (m.opNum ? 'No name on the sheet' : ''), m.opNum], ['Cluster officer (CI)', m.co, m.coMob], ['Area manager', m.am, m.amNum], ['Field officer', R.foName, R.foMob], ['Territory manager', R.tmName, R.tmMob], ['State head', m.sh, m.shMob]]
              .map(x => person(x[0], x[1] && titleCase(x[1]), x[2]))
              .join(''),
        ) +
        sec(
          'Where it is',
          '',
          m.lat != null
            ? `<div class="pr"><span><b>${esc(m.village || m.territory)}</b><em>Last ping position${m.lastPing ? ', ' + dt(m.lastPing) : ''}. Approximate.</em></span>${navA(m, ic('nav', 15) + 'Navigate', 'cb or2')}</div>`
            : '<em>The sheet has no usable position for this machine.</em>',
        ),
    });
  }
  const srtKey = { wplan: 'wpSort', wterr: 'wtSort', wfo: 'wfoSort' };
  return {
    role,
    begin(v) {
      if (v === 'wmap') {
        T = null;
        A = wterrAgg();
        M = A.rows.flatMap(r => r.list);
        A.mcs = A.mcs || M;
      } else {
        T = wTeamTree(v);
        A = T.A;
        M = T.mcs;
      }
      F0 = wTeamFigs(M);
    },
    ready: wait,
    sig: () => A.sig + '|' + WRET.yday + '|' + (T ? T.sort : wmShowKey()),
    head: v => ({
      prog: `Wheat · ${stT()} · ${coT()}`,
      scope: `${stT()} · ${coT()}`,
      title: VW[v][0],
      lead: U.mob || !WRET.loaded || !A ? '' : { wplan: 'Each retailer, his machines and his acres', wterr: 'Each territory, its machines and its acres', wfo: 'Each TM, his FOs and their machines', wmap: 'Where the acres are, and where each machine stands' }[v],
      tabs: K.map(k => ({ k, t: VW[k][2] || VW[k][0], on: k === v })),
      refresh: 'wpretry',
    }),
    bar: () => K.map(k => ({ k, t: VW[k][2] || VW[k][0], i: VW[k][1] })),
    groups: () => [['Pages', K.map(k => ({ k, t: VW[k][0], i: VW[k][1] }))]],
    filters,
    setF,
    clear() {
      state.wDay = '';
      state.wmShow = 'all';
      setF('org', BOTH ? 'ALL' : state.wtOrg);
      if (SWST) setF('st', '');
      state.wtQ = state.wpQ = '';
    },
    search: v => (WRET.loaded ? { k: v === 'wplan' ? 'wpQ' : 'wtQ', ph: v === 'wmap' ? 'Machine, operator or retailer' : 'Retailer, machine, operator or FO' } : null),
    csv: v => (v === 'wmap' || !WRET.loaded ? null : ['wteamcsv', 'CSV']),
    sort: v => (T ? { k: srtKey[v], opts: wTeamSorts(), cur: T.sort } : null),
    count: () => pl(M.length, 'machine'),
    stamp: () => F.stampOf(F.conn(WRET.loaded, WRET.error)),
    banner: () => F.bannerOf(F.conn(WRET.loaded, WRET.error)),
    foot: () => {
      const t = wLoadTxt();
      return t ? '<br>' + esc(t[0].toUpperCase() + t.slice(1)) : '';
    },
    pages: { wplan: () => gr(strip() + tree()), wterr: () => gr(strip() + tree()), wfo: () => gr(strip() + tree()), wmap: pgMap },
    panel,
    acts: {
      mc(k) {
        const m = WRET.machines.find(x => x.mc === k);
        if (m) {
          U.mc = m;
          track('machine_open', { machine: m.mc, project: 'wheat' });
        }
      },
      texp(k) {
        const f = { wplan: 'wpOpen', wterr: 'wtOpen', wfo: 'wfoOpen' }[U.view];
        state[f] = { ...state[f], [k]: !state[f][k] };
      },
      thead(k) {
        state[srtKey[U.view]] = k;
      },
      tsort(k) {
        state[srtKey[U.view]] = k;
      },
      tterr(k) {
        setF('terr', state.wtTerr === k ? '' : k);
      },
    },
  };
}
