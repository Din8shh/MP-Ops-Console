/* The Kharif pages in the Field look: admin, leadership and the state logins. This file holds the frame and the fleet pages
   (Map, Machines, Weather, Territories, Area managers, Business managers, Pending, Didn't run) and the machine panel. The
   season pages (Daily recap, Insights, Cumulative, Products, MP products, Leaders) are in field-kharif-season.js, the India
   machine map in field-imap.js. Every figure comes from index.html: vals(), roll(), planScope(), rainOf() and so on. */
import { pages as seasonPages } from './field-kharif-season.js?v=1';
import { pages as imapPages } from './field-imap.js?v=1';

export function pages(F) {
  const {
    U, live, P, gr, orgB, hmix, ranks, figs0, lim, moreB, callI, call, mobC, geo, halo, place, zmap, clump, arc, fig, sec, dr, person, bnr, skel, failed,
    esc, nf, af, pf, pl, ic, bt, ba, sq, chip, segc, mt, stk, ring, pn, hd, sel, emp, og, cbt, navA, mw, lines, list, nameC,
  } = F;
  const {
    state, GATE, STATE_NAMES, titleCase, track, realTel, vals, roll, hstate, acD, isPlaceholder, phName, phLast, planScope, planTotals, opRank, gateAllows, gateAllowsState,
    gateCanSwitchStates, gateDefaultOrg, isAdmin, roleHidesView, ensureGeo, GEO_CACHE, rainOf, wxDayLabel, wxDayDate, weather, dataDayTxt, acresBand, ACRE_GLOSS, SNAKE, SNAKE_FYS, snakeDenseFor,
    snakeTodayOff, snakeOffLabel, coordLook, iotMapHref, CONTEST, oplbPretty,
  } = live;
  const PG = {
    map: ['Map', 'map'], machines: ['Machines', 'mc'], weather: ['Weather', 'cloud'], recap: ['Daily recap', 'cal', 'Recap'],
    tables: ['Territories', 'terr'], am: ['Area managers', 'am'], bm: ['Business managers', 'fo', 'Managers'], pending: ['Pending', 'pend'],
    insights: ['Insights', 'imp'], snake: ['Cumulative', 'cum'], product: ['Products', 'prod'], mpprod: ['MP products', 'prod'], leader: ['Leaders', 'cup'],
    norun: ['Didn’t run', 'warn'], imap: ['India map', 'ind'],
  };
  const GR = [
    ['today', 'Today', ['norun', 'map', 'machines', 'weather', 'recap']],
    ['people', 'People', ['tables', 'am', 'bm', 'pending']],
    ['season', 'Season', ['insights', 'snake', 'product', 'mpprod', 'leader']],
  ];
  const FLEET = ['norun', 'map', 'machines', 'weather', 'tables', 'am', 'bm', 'pending'];
  const isF = v => FLEET.includes(v || U.view);
  let adm, field, V, T, SE, FL, ALL, O;
  const role = () => {
    adm = isAdmin();
    field = ['upl', 'swal'].includes(GATE.cur.role);
  };
  role();
  const SN = c => STATE_NAMES[c] || (/^(state|0|-|)$/i.test(String(c || '').trim()) ? 'State not on sheet' : titleCase(c)),
    nm = s => esc(titleCase(s || '')),
    see = v => !roleHidesView(v),
    grps = () => GR.map(([k, t, L]) => [k, t, L.filter(see)]).filter(g => g[2].length),
    today = () => state.day === 'today',
    dw = () => (today() ? 'today' : 'yesterday'),
    Dw = () => (today() ? 'Today' : 'Yesterday'),
    dd = () => (today() ? 'so far' : dataDayTxt(true)),
    terrN = t => (isPlaceholder(t) ? 'No territory on sheet' : t),
    perN = n => (isPlaceholder(n) ? '<em>Not named</em>' : nm(n)),
    opOf = m => (m.opName && !isPlaceholder(m.opName) ? nm(m.opName) : ''),
    rkT = m => {
      const r = opRank(m.opNum);
      return r && r.rank ? `<span class="ind" title="Operator contest: ${r.rank} of ${r.of} in the country">#${r.rank} India</span>` : '';
    },
    HC = { Active: ['t', '✓ Active'], Idle: ['a', '○ Idle'], Breakdown: ['r', '! Breakdown'] },
    hTag = m => `<span class="tag tg-${HC[hstate(m)][0]}">${HC[hstate(m)][1]}</span>`;
  const fits = () => state.st || (V && !V.multiState);

  /* ---- filters ---- */
  const ONE = { st: 'All India' };
  function setF(k, v) {
    if (k === 'day') {
      state.day = v === 'today' ? 'today' : 'yday';
      track('day_scope', { day: state.day });
    } else if (k === 'health') state.health = !v ? [] : state.health.includes(v) ? state.health.filter(x => x !== v) : [...state.health, v];
    else if (k === 'org') {
      if (!gateAllows(v)) return;
      Object.assign(state, { org: v, bm: '', tm: '' });
    } else if (k === 'st') {
      if (v && !gateAllowsState(v)) return;
      Object.assign(state, { st: v, terr: '', cluster: '', am: '', co: '', expanded: {} });
    } else {
      state[k] = v;
      const kid = { terr: 'cluster', am: 'co', bm: 'tm' }[k];
      if (kid) state[kid] = '';
    }
  }
  function filters(v) {
    if (v === 'imap') return IM.filters(v);
    if (!isF(v)) return SP.filters(v);
    const S = state,
      o = [],
      one = (k, l, opts, more, off) =>
        o.push({
          k, l, more, off,
          opts: opts.map((x, i) => [x.v, i ? (x.v === '' ? x.t : titleCase(x.t)) : 'All ' + l.toLowerCase().replace(/y$/, 'ie') + 's']),
          cur: S[k], set: !!S[k], val: S[k] ? titleCase(phName(S[k])) : 'All',
        });
    const orgs = [['Both', gateAllows('Open') ? 'UPL + SWAL + Open' : 'UPL + SWAL'], ['UPL', 'UPL'], ['SWAL', 'SWAL'], ['Open', 'Open']].filter(x => gateAllows(x[0]));
    if (orgs.length > 1) o.push({ k: 'org', l: 'Company', show: 1, opts: orgs, cur: S.org, set: S.org !== gateDefaultOrg(), val: orgs.find(x => x[0] === S.org)[1] });
    o.push({ k: 'day', l: 'Day', show: 1, opts: [['yday', 'Yesterday'], ['today', 'Today']], cur: S.day, set: today(), val: today() ? 'Today so far' : 'Yesterday, ' + dataDayTxt(true) });
    if (V.multiState && gateCanSwitchStates())
      o.push({ k: 'st', l: 'State', show: 1, opts: V.stOptions.map((x, i) => [x.v, i ? x.t : 'All India']), cur: S.st, set: !!S.st, val: S.st ? SN(S.st) : 'All India' });
    o.push({ k: 'health', l: 'Health', multi: 1, opts: [['', 'All'], ['Active', 'Active'], ['Idle', 'Idle'], ['Breakdown', 'Breakdown']], cur: S.health.length ? S.health : [''], set: S.health.length > 0, val: S.health.join(', ') || 'All' });
    one('terr', 'Territory', V.terrOptions, !field);
    one('cluster', 'Cluster', V.clusterOptions, 1, S.terr ? '' : 'Pick a territory first');
    one('am', 'Area manager', V.amOptions, 1);
    one('co', 'Cluster officer', V.coOptions, 1, S.am ? '' : 'Pick an area manager first');
    one('bm', 'Business manager', V.bmOptions, !field);
    one('tm', 'Territory manager', V.tmOptions, 1, S.bm ? '' : 'Pick a business manager first');
    return o;
  }

  /* ---- the figures every fleet page carries ---- */
  function mini() {
    const L = [
      ['Worked ' + dw(), nf(V.status.worked), 'of ' + nf(V.status.of), pf(P(V.status.worked, V.status.of)), 't'],
      ['Breakdown', nf(T.Breakdown), '', '', 'r'],
      ['Idle', nf(T.Idle), '', '', 'a'],
      ['Acres ' + dw(), nf(T.acresY), 'ac', ''],
      ['This month', nf(T.mtd), 'ac', ''],
    ];
    if (SE) L.push(['Season to ' + esc(SE.through), nf(SE.val), 'ac', `${SE.pct >= 0 ? '▲' : '▼'} ${Math.abs(SE.pct).toFixed(1)}% on last season`]);
    L.push([
      'Deployed', nf(FL.deployed), FL.plan != null ? 'of ' + nf(FL.plan) : 'machines',
      field ? 'all ' + GATE.cur.org : state.org !== 'Both' ? 'all ' + state.org : `UPL ${nf(FL.upl)} · SWAL ${nf(FL.swal)}${FL.open ? ' · Open ' + nf(FL.open) : ''}`,
    ]);
    if (adm)
      L.push(
        ['Operators mapped', nf(T.opMappedCount), '', pf(P(T.opMappedCount, T.deployed))],
        ['IoT acres yesterday', nf(T.iotAcresY), 'ac', ''],
        ['Pinged yesterday', nf(T.pinged), '', ''],
      );
    return figs0(L, L.length > 7 ? 'wide' : '');
  }
  const gloss = () => bt('sheet', 'gloss', 'What the acre figures mean', 'xp');

  /* ---- maps ---- */
  let IND = null,
    indL = 0;
  const landC = {};
  function india() {
    if (!IND && !indL) {
      indL = 1;
      import('./states/india-full/mapdata.js')
        .then(m => {
          IND = m.BASE.features.filter(f => f.geometry);
          live.render();
        })
        .catch(e => {
          indL = 2;
          console.error('[MP-Ops] India outline', e);
          live.render();
        });
    }
    return IND;
  }
  function stGeo(st) {
    if (!GEO_CACHE[st]) {
      ensureGeo(st).then(() => live.render());
      return null;
    }
    return GEO_CACHE[st];
  }
  const fName = f => f.properties.name || f.properties.st || '';
  /* the outline for what is in view: India with our states, or one state with its districts */
  function land(bw, bh) {
    const st = state.st || (V.multiState ? '' : T0().st),
      feats = st ? (stGeo(st) || {}).BASE && stGeo(st).BASE.features : india();
    if (!feats) return null;
    const W = 1000,
      H = Math.round((1000 * bh) / bw),
      key = st + H;
    const g = (landC[key] = landC[key] || geo(feats, W, H, 14, st ? null : [67.8, 14.2, 86.5, 33.2]));
    g.P = g.P || feats.map(f => [fName(f), g.path(f), f]).filter(x => x[1]).map(([n, d, f]) => [n, d, g.cen(f)]);
    return { st, W, H, g, at: n => coordLook(st, n) };
  }
  const T0 = () => ALL[0] || { st: 'MP' };
  const groupBy = (L, f) => {
    const g = new Map();
    L.forEach(m => {
      const k = f(m);
      g.has(k) ? g.get(k).push(m) : g.set(k, [m]);
    });
    return [...g].map(([k, l]) => ({ k, list: l, r: roll(l) }));
  };
  const MV = { deploy: r => r.deployed, active: r => r.ranY, acresY: r => r.acresY, health: r => r.deployed };
  function bubbleMap(bw, bh) {
    const L0 = land(bw, bh);
    if (!L0) return skel0(bh);
    const { st, W, H, g } = L0,
      metric = MV[state.metric] ? state.metric : 'deploy',
      val = MV[metric],
      our = new Set(st ? ALL.filter(m => m.st === st).map(m => m.territory) : ALL.map(m => SN(m.st))),
      G = (st ? groupBy(O, m => m.territory).filter(x => !isPlaceholder(x.k)) : groupBy(O, m => m.st))
        .map(x => {
          const c = st ? L0.at(x.k) : (g.P.find(p => p[0] === SN(x.k)) || [])[2];
          return c ? { ...x, v: val(x.r), c: st ? g.pr(c[0], c[1]) : [c[0], c[1]] } : null;
        })
        .filter(x => x && x.v > 0)
        .sort((a, b) => b.v - a.v),
      mx = Math.max(1, ...G.map(x => x.v)),
      s = U.mob ? (st ? 15 : 22) : st ? 32 : 50;
    const off = { HR: [0.014, 0.022], PB: [-0.012, -0.018] };
    return zmap({
      W, H, bw, bh, sig: 'b' + st + metric, label: 'Machines by ' + (st ? 'territory' : 'state'),
      draw: u => {
        const box = [];
        let bub = '',
          lab = '';
        G.forEach(x => {
          const o = (!st && off[x.k]) || [0, 0],
            X = x.c[0] + o[0] * W,
            Y = x.c[1] + o[1] * W,
            r = (s * Math.sqrt(x.v / mx) + 5) * u,
            q = x.r,
            n = st ? x.k : SN(x.k),
            t = nf(x.v),
            inb = r / u > t.length * 4.6 + 2,
            parts = metric === 'deploy' ? [[q.upl, '#f5821f'], [q.swal, '#35a971'], [q.open, '#b9c6be']] : metric === 'health' ? [[q.Active, '#35a971'], [q.Idle, '#f0b429'], [q.Breakdown, '#d6402a']] : [[1, metric === 'active' ? '#35a971' : '#8b78d8']];
          x.p = [X, Y, r, inb];
          bub += `<g ${st ? `data-fa="kterr" data-k="${esc(x.k)}"` : `data-fa="kst" data-k="${esc(x.k)}"`} cursor="pointer" opacity="${state.terr && st && state.terr !== x.k ? 0.35 : 1}" data-tip="${esc(`${n}\n${nf(q.deployed)} machines · ${nf(q.Active)} active · ${nf(q.Breakdown)} down · ${nf(q.acresY)} ac`)}">${arc(X, Y, r, parts, u)}<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${Math.max(r, 20 * u).toFixed(1)}" fill="transparent"/>${inb ? `<text x="${X.toFixed(1)}" y="${(Y + 4.6 * u).toFixed(1)}" text-anchor="middle" font-size="${(U.mob ? 12.5 : 14) * u}" style="font-weight:700;pointer-events:none" fill="#1c0f00">${t}</text>` : ''}</g>`;
        });
        G.forEach(x => {
          const [X, Y, r] = x.p,
            n = st ? x.k : SN(x.k),
            w = (n.length * 6.9 + 6) * u,
            b = [X - w / 2, Y + r + u, w, 15 * u];
          const hit = box.some(o => b[0] < o[0] + o[2] && b[0] + w > o[0] && b[1] < o[1] + o[3] && b[1] + b[3] > o[1]) || (st && G.some(z => z !== x && Math.abs(z.p[0] - X) < w / 2 + z.p[2] && Math.abs(z.p[1] - (Y + r + 8 * u)) < z.p[2] + 6 * u));
          if (hit) return;
          box.push(b);
          lab += `<text x="${X.toFixed(1)}" y="${(Y + r + 12.5 * u).toFixed(1)}" text-anchor="middle" font-size="${(12.5 * u).toFixed(1)}" style="font-weight:600;pointer-events:none" fill="#10231b" ${halo(u)}>${esc(n)}</text>`;
        });
        return landP(g, our, u) + bub + lab;
      },
    });
  }
  const landP = (g, our, u) => g.P.map(([n, d]) => `<path d="${d}" fill="${our.has(n) ? '#dfe9e3' : '#edf1ee'}" stroke="#fff" stroke-width="${(1.4 * u).toFixed(1)}"/>`).join('');
  const skel0 = h => `<div class="sk" role="status" aria-label="The map is loading" style="height:${h}px;border-radius:16px"></div>`;
  const LGB = {
    deploy: `<span>${sq('o')}UPL</span><span>${sq('t')}SWAL</span><span>${sq('g')}Open</span><span>Bubble size = machines deployed</span>`,
    active: `<span>${sq('t')}Active</span><span>Bubble size = machines that ran</span>`,
    acresY: `<span><i class="sq" style="background:#8b78d8"></i>Acres</span><span>Bubble size = acres sprayed</span>`,
    health: `<span>${sq('t')}Active</span><span>${sq('a')}Idle</span><span>${sq('r')}Breakdown</span><span>Bubble size = machines deployed</span>`,
  };

  /* ---- Map ---- */
  const fillF = a => {
    let p = null;
    return a.map(v => (v == null ? p : (p = v)));
  };
  function seaCard() {
    const mob = U.mob;
    if (!SE)
      return pn(
        mob ? 12 : 7,
        `<em>Season acres of the machines in view</em><div class="hu" style="font-size:${mob ? 46 : 56}px">${nf(T.achieved)}<em style="font-size:17px;letter-spacing:0"> ac</em></div><em>${nf(T.deployed ? T.achieved / T.deployed : 0)} ac per machine, as reported on the machine sheet</em><div style="height:16px"></div><em style="font-size:14px">${SNAKE.loaded || SNAKE.error ? 'The comparison with last season shows for All India or a whole state, with every company.' : 'The comparison with last season is loading.'}</em>`,
        'dg',
      );
    const code = state.st || 'ALL',
      n = snakeTodayOff() - 1,
      k = i => fillF(snakeDenseFor(code, SNAKE_FYS[i].key)).map((v, j) => (j > n ? null : v)),
      up = SE.diff >= 0;
    return pn(
      mob ? 12 : 7,
      `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><div><em>Season to ${esc(SE.through)}</em><div class="hu" style="font-size:${mob ? 40 : 50}px">${nf(SE.val)}<em style="font-size:17px;letter-spacing:0"> ac</em></div></div><div style="${mob ? '' : 'text-align:right'}"><b class="${up ? 'up' : 'dn'}" style="font-size:22px">${up ? '▲' : '▼'} ${Math.abs(SE.pct).toFixed(1)}%</b><em style="display:block">${nf(Math.abs(SE.diff))} ac ${up ? 'ahead of' : 'behind'} ${esc(SE.prevLabel)}</em></div></div><div style="height:10px"></div><div class="ondk">${lines({ W: mob ? mw(326) : 720, H: mob ? 130 : 150, S: [{ v: k(1), c: '#7fb39c', w: 2, name: SNAKE_FYS[1].label }, { v: k(2), c: '#ffb066', w: 3, dot: 1, name: SNAKE_FYS[2].label }], n, x0: 0, lab: snakeOffLabel, f: nf, unit: 'ac' })}</div><div class="tl" style="color:#b5d1c4"><span><i style="background:#ffb066"></i>This season</span><span><i style="background:#7fb39c"></i>Last season</span></div>`,
      'dg',
    );
  }
  function pgMap() {
    const mob = U.mob;
    if (field) {
      const g = groupBy(O, m => m.territory).filter(x => !isPlaceholder(x.k)).sort((a, b) => b.r.deployed - a.r.deployed);
      return gr(mini() + mapCard(mob ? mw(326) : 820, mob ? 300 : 600, 7) + terrCard(g, 5, mob ? 7 : 11));
    }
    const hero = pn(
      mob ? 12 : 5,
      `<em>Worked ${dw()}</em><div style="display:flex;align-items:flex-end;gap:12px"><div class="hu">${nf(V.status.worked)}</div><em style="font-size:17px;padding-bottom:6px">of ${nf(V.status.of)} machines · ${pf(P(V.status.worked, V.status.of))}</em></div><div style="height:16px"></div>${stk([[T.Active, 'x1'], [T.Idle, 'x2'], [T.Breakdown, 'x3']], 14)}<div class="lgr" style="color:#3d1f00"><span><i class="sq k-x1"></i><b>${nf(T.Active)}</b> active</span><span><i class="sq k-x2"></i><b>${nf(T.Idle)}</b> idle</span><span><i class="sq k-x3"></i><b>${nf(T.Breakdown)}</b> breakdown</span></div><div style="height:14px"></div><div class="two" style="gap:14px"><div><em>Acres ${dw()}</em><b style="display:block;font-size:${mob ? 28 : 34}px;letter-spacing:-.03em;line-height:1.1">${nf(T.acresY)}</b></div><div><em>This month</em><b style="display:block;font-size:${mob ? 28 : 34}px;letter-spacing:-.03em;line-height:1.1">${nf(T.mtd)}</b></div></div>`,
      'or',
    );
    const tile = ([l, a, b, c, s]) =>
      `<section class="pn ${mob ? '' : adm ? 'c3' : 's12'}"><div class="kb" style="gap:12px">${b ? ring(P(a, b), c, mob ? 44 : 54) : ''}<div><span style="font-size:13.5px">${l}</span><b class="n" style="font-size:${mob ? 25 : 29}px">${nf(a)}</b></div></div><em style="font-size:13px;display:block;margin-top:6px;line-height:1.35">${s}</em></section>`;
    const split = state.org === 'Both' ? `UPL ${nf(FL.upl)} · SWAL ${nf(FL.swal)}${FL.open ? ' · Open ' + nf(FL.open) : ''}` : 'all ' + state.org;
    const four = adm
      ? [
          ['Deployed', FL.deployed, FL.plan, '#e8690b', `of ${nf(FL.plan)} planned · ${split}`],
          ['Operators mapped', T.opMappedCount, T.deployed, '#128a55', `of ${pl(T.deployed, 'machine')}`],
          ['IoT acres yesterday', T.iotAcresY, null, '', today() ? 'the sensor’s acres; no figure for today' : `reported: ${nf(T.acresY)} ac`],
          ['Pinged yesterday', T.pinged, null, '', T.pinged ? `of ${pl(T.deployed, 'machine')}` : 'no machine has pinged on this sheet'],
        ].map(tile).join('')
      : tile(['Deployed', FL.deployed, null, '', split]);
    const nat = !fits(),
      G = (nat ? groupBy(O, m => m.st) : groupBy(O, m => m.territory)).sort((a, b) => phLast(a.k, b.k) || b.r.acresY - a.r.acresY),
      base = mob ? 7 : 9,
      n = lim('st', base);
    const st = pn(
      mob ? 12 : 5,
      hd(`${nat ? 'States' : 'Territories'} ${dw()}`, 'machines that worked, and their acres') +
        `<div>${G.slice(0, n).map(({ k, r }) => bt(nat ? 'kst' : 'kterr', k, `<span><b>${esc(nat ? SN(k) : terrN(k))}</b><em>${nf(r.ranY)} of ${nf(r.deployed)} worked</em></span><span style="flex:1.1">${stk([[r.Active, 't'], [r.Idle, 'a'], [r.Breakdown, 'r']], 9)}</span><b style="min-width:62px;text-align:right;font-size:16px">${nf(r.acresY)}<em style="display:inline;font-size:12.5px"> ac</em></b>`, 'pr prb')).join('')}</div>${moreB('st', G.length, base, 'territories')}<div class="lgr"><span>${sq('t')}Active</span><span>${sq('a')}Idle</span><span>${sq('r')}Breakdown</span></div>`,
    );
    const TT = groupBy(O, m => m.territory).filter(x => !isPlaceholder(x.k)).sort((a, b) => b.r.deployed - a.r.deployed);
    return gr(
      hero +
        seaCard() +
        (mob && adm ? `<div class="k2 eq">${four}</div>` : four) +
        mapCard(mob ? mw(326) : 760, mob ? 390 : 850, 7) +
        `<div class="${mob ? '' : 's5'}" style="display:grid;gap:14px;align-content:start${mob ? ';grid-column:1/-1' : ''}">${st}${terrCard(TT, 5, 7)}</div>`,
    );
  }
  const mapCard = (bw, bh, s) =>
    pn(
      U.mob ? 12 : s,
      hd('Where the machines are', fits() ? 'Tap a territory to see only its machines' : 'Tap a state to open its districts', segc('set2', [['metric|deploy', 'Deployed'], ['metric|active', 'Active'], ['metric|acresY', 'Acres'], ['metric|health', 'Health']], 'metric|' + state.metric)) +
        bubbleMap(bw, bh) +
        `<div class="lgr">${LGB[state.metric] || LGB.deploy}</div>`,
    );
  const terrCard = (TT, s, base) =>
    pn(
      U.mob ? 12 : s,
      hd('Largest territories', 'by machines deployed') +
        (TT.length ? ranks(TT.slice(0, lim('tt', base)).map(x => [esc(x.k), x.r.deployed, `${nf(x.r.ranY)} worked ${dw()}`, null, ['kterr', x.k, state.terr === x.k]]), { f: nf }) : emp('Nothing matches these filters.', 'clear')) +
        moreB('tt', TT.length, base, 'territories') +
        (V.noTerr ? `<p class="nt" style="padding:10px 0 0">Not ranked: ${pl(V.noTerr, 'machine')} with no territory on the sheet.</p>` : ''),
    );

  /* ---- Machines ---- */
  const BAND = [['#0e7c39', 'over 10 ac'], ['#56b36c', '5 to 10'], ['#f0b429', '1 to 5'], ['#a9b7af', 'under 1']];
  function pinMap(bw, bh) {
    const L0 = land(bw, bh);
    if (!L0) return skel0(bh);
    const { st, W, H, g } = L0,
      acM = state.pinMode === 'acres',
      our = new Set(st ? g.P.map(p => p[0]) : ALL.map(m => SN(m.st))),
      pts = O.filter(m => m.lat != null && m.lon != null).map(m => {
        const [x, y] = g.pr(m.lon, m.lat);
        return { x, y, m, k: acM ? acresBand(acD(m)) : hstate(m) };
      }).filter(p => p.x > -20 && p.x < W + 20 && p.y > -20 && p.y < H + 20),
      ord = acM ? { 3: 0, 2: 1, 1: 2, 0: 3 } : { Idle: 0, Breakdown: 1, Active: 2 },
      colr = k => (acM ? BAND[k][0] : { Active: '#128a55', Idle: '#f0b429', Breakdown: '#d6402a' }[k]);
    return zmap({
      W, H, bw, bh, sig: 'p' + st, label: pl(pts.length, 'machine') + ' at their last known position',
      draw: u =>
        landP(g, our, u) +
        clump(pts.map(p => ({ ...p })), (U.mob ? 13 : 14) * u)
          .sort((a, b) => ord[a.k] - ord[b.k] || a.n - b.n)
          .map(q => {
            const key = q.list.map(m => m.mc).join(','),
              on = U.pin === key,
              r = Math.min(U.mob ? 10 : 13, 4 + Math.sqrt(q.n) * 1.5) * (on ? 1.35 : 1) * u;
            return `<g data-fa="${q.n === 1 ? 'mc' : 'pin'}" data-k="${esc(key)}" cursor="pointer" data-tip="${esc(q.n > 1 ? pl(q.n, 'machine') + ' here' : `${q.list[0].mc} · ${hstate(q.list[0])}\n${terrN(q.list[0].territory)} · ${af(acD(q.list[0]))} ac`)}"><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(U.mob ? 14 : 9) * u}" fill="transparent"/><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${colr(q.k)}" stroke="${on ? '#10231b' : '#fff'}" stroke-width="${((on ? 2.4 : 1.2) * u).toFixed(1)}" opacity=".93"/></g>`;
          })
          .join(''),
    });
  }
  const mLine = m =>
    bt(
      'mc', m.mc,
      `<span><b>${esc(m.mc)}</b> ${field ? '' : og(m.org)}<em>${opOf(m) || 'No operator'} ${rkT(m)}</em><em>${esc(terrN(m.territory))} · ${perN(m.cluster)}</em></span><span class="r">${hTag(m)}<b style="display:block;margin-top:5px">${af(acD(m))} ac</b></span>${ic('rt', 15)}`,
      'mlp',
    );
  const MS = [['brk', 'Breakdowns first'], ['acd', 'Most acres, the day'], ['sea', 'Most acres, season'], ['least', 'Fewest acres, season'], ['mc', 'Machine number']];
  const MSF = {
    brk: (a, b) => ({ Breakdown: 0, Idle: 1, Active: 2 })[hstate(a)] - { Breakdown: 0, Idle: 1, Active: 2 }[hstate(b)] || acD(b) - acD(a),
    acd: (a, b) => acD(b) - acD(a),
    sea: (a, b) => b.achieved - a.achieved,
    least: (a, b) => a.achieved - b.achieved,
    mc: (a, b) => a.mc.localeCompare(b.mc, 'en', { numeric: true }),
  };
  const mSort = () => (MSF[state.kmSort] ? state.kmSort : 'brk');
  function pgMachines() {
    const mob = U.mob,
      L = O.slice().sort(MSF[mSort()]),
      base = mob ? 8 : 14,
      n = lim('ml', base),
      at = U.pin ? O.filter(m => U.pin.split(',').includes(m.mc)) : [];
    const mp = pn(
      mob ? 12 : 8,
      hd('Where the machines are', 'last known position; tap a dot for the machine', segc('set2', [['pinMode|health', 'Health'], ['pinMode|acres', 'Acres']], 'pinMode|' + state.pinMode)) +
        pinMap(mob ? mw(326) : 860, mob ? 380 : 620) +
        `<div class="lgr">${state.pinMode === 'acres' ? BAND.map(([c, t], i) => `<span><i class="sq rd" style="background:${c}"></i><b>${[V.pinB10, V.pinB5, V.pinB1, V.pinB0][i]}</b> ${t}</span>`).join('') : `<span>${sq('t')}<b>${nf(T.Active)}</b> active</span><span>${sq('a')}<b>${nf(T.Idle)}</b> idle</span><span>${sq('r')}<b>${nf(T.Breakdown)}</b> breakdown</span>`}</div>` +
        (at.length ? `<div class="pin2" style="margin:12px 0 0">${hd(pl(at.length, 'machine') + ' at this spot')}<div class="${mob ? '' : 'mc2'}">${at.slice(0, lim('pin', 8)).map(mLine).join('')}</div>${moreB('pin', at.length, 8, 'machines')}</div>` : ''),
    );
    const nat = !fits(),
      G = (nat ? groupBy(O, m => m.st) : groupBy(O, m => m.territory)).sort((a, b) => phLast(a.k, b.k) || b.r.deployed - a.r.deployed),
      hs = pn(
        mob ? 12 : 4,
        hd(nat ? 'By state' : 'By territory', `machines, and how they stood ${dw()}`) +
          G.slice(0, lim('by', 8)).map(({ k, r }) => bt(nat ? 'kst' : 'kterr', k, `<span style="display:flex;width:100%"><b style="flex:1;text-align:left">${esc(nat ? SN(k) : terrN(k))}</b><b>${nf(r.deployed)}</b></span><span style="display:block;margin-top:6px;width:100%">${hmix(r)}</span>`, 'pr prb blk')).join('') +
          moreB('by', G.length, 8, 'territories'),
      );
    const srt = sel('kmSort', MS, mSort(), 'Sort machines');
    const tb = pn(
      12,
      hd(mob ? 'Machines' : 'Machines · ' + nf(L.length), mob ? `${nf(L.length)} in view` : 'Click a machine number for its details', mob ? '' : srt) +
        (mob ? `<div style="margin-bottom:10px">${srt}</div>` : '') +
        (!L.length
          ? emp('No machine matches these filters.', 'clear')
          : mob
            ? L.slice(0, n).map(mLine).join('')
            : list({
                min: 1100,
                cols: [
                  { h: 'Machine', f: { m: m => `${bt('mc', m.mc, esc(m.mc), 'mcb')} ${field ? '' : og(m.org)}` } },
                  { h: 'Health', f: { m: hTag } },
                  { h: 'Operator', f: { m: m => (opOf(m) ? `<span class="nowr"><b style="font-weight:500">${opOf(m)}</b> ${rkT(m)}</span>` : '<span class="noop">No operator</span>') } },
                  { h: '', f: { m: m => call(titleCase(m.opName || 'the operator'), m.opNum) } },
                  { h: 'Territory · cluster', f: { m: m => `${esc(terrN(m.territory))} <em>· ${perN(m.cluster)}</em>` } },
                  { h: 'Acres ' + dw(), n: 1, f: { m: m => `<b>${af(acD(m))}</b>` } },
                  { h: 'Season', n: 1, f: { m: m => nf(m.achieved) } },
                  { h: 'Cluster officer · AM', f: { m: m => `${perN(m.co)} <em>· ${perN(m.am)}</em>` } },
                ],
                nodes: L.slice(0, n).map(r => ({ l: 'm', r })),
              })) +
        moreB('ml', L.length, base, 'machines'),
    );
    return gr(mini() + mp + hs + tb);
  }

  /* ---- the trees: state, territory, cluster · AM, officer · BM, TM, retailer ---- */
  const HS = [['dep', 'Most machines first'], ['sea', 'Most season acres'], ['per', 'Most acres per machine'], ['day', 'Most acres, the day'], ['brk', 'Most breakdowns'], ['name', 'Name']];
  const HSF = { dep: r => r.deployed, sea: r => r.achieved, per: r => r.achieved / (r.deployed || 1), day: r => r.acresY, brk: r => r.Breakdown, iot: r => r.iotAcresY, ping: r => r.pinged, op: r => r.opMappedCount };
  const hSort = () => (state.khSort === 'name' || HSF[state.khSort] ? state.khSort : 'dep');
  const bad = k => isPlaceholder(k) || /^not (named|in plan)/i.test(k || '');
  const srtG = (a, b) => bad(a.k) - bad(b.k) || (hSort() === 'name' ? String(a.k).localeCompare(b.k) : HSF[hSort()](b.r) - HSF[hSort()](a.r)) || b.r.deployed - a.r.deployed;
  const uniq = (l, f) => new Set(l.map(m => m[f])).size,
    dom = (l, f) => {
      const g = {};
      l.forEach(m => {
        const k = m[f];
        if (k && !isPlaceholder(k)) g[k] = (g[k] || 0) + 1;
      });
      return Object.keys(g).sort((a, b) => g[b] - g[a])[0] || '';
    },
    who = (l, n, no) => {
      const m = l.find(x => realTel(x[no]));
      return m ? { n: titleCase(m[n]), no: m[no] } : null;
    };
  /* levels: [{f: key of a machine, name, sub, who, tag, more}] from the top down; the machines come last */
  const X = ['a', 'b', 'c', 'd'];
  function nodesOf(rows, levels, path, i = 0) {
    const L = levels[i];
    if (!L) return rows.slice().sort((a, b) => acD(b) - acD(a) || b.achieved - a.achieved).map(m => ({ l: 'm', r: m }));
    return groupBy(rows, L.f).sort(srtG).map(g => {
      const key = path + '|' + g.k,
        w = L.who && !bad(g.k) ? who(g.list, ...L.who) : null;
      return {
        l: X[i], key, act: 'kx', open: !!state.expanded[key], more: L.more || 'machines',
        r: { t: bad(g.k) ? L.none || 'Not named on sheet' : L.name ? esc(L.name(g.k)) : nm(g.k), s: L.sub ? L.sub(g.list) : '', o: L.tag, r: g.r, w },
        kids: () => nodesOf(g.list, levels, key, i + 1),
      };
    });
  }
  const per4 = f => Object.fromEntries(X.map(l => [l, f]));
  function hCols(head) {
    const c = (h, k, f, m, x = {}) => ({ h, k, n: 1, c: h, ...x, f: { ...per4(r => f(r.r)), m: m || (() => '') } });
    return [
      { h: head, k: 'name', f: { ...per4(r => nameC(r.t, r.s, r.o)), m: m => `${bt('mc', m.mc, esc(m.mc), 'mcb')} ${rkT(m)}<em style="display:block">${opOf(m) || '<span class="noop">No operator</span>'}</em>` } },
      c('Deployed', 'dep', r => `<b>${nf(r.deployed)}</b>`, null, { o: 1 }),
      ...(field ? [] : [{ h: 'By company', c: 'By company', w: 1, o: 8, f: { ...per4(r => orgB(r.r.upl, r.r.swal, r.r.open)), m: m => og(m.org) } }]),
      { h: 'Health', k: 'brk', c: 'Health', w: 1, o: 9, f: { ...per4(r => hmix(r.r)), m: hTag } },
      c('Season acres', 'sea', r => `<b>${nf(r.achieved)}</b>`, m => nf(m.achieved), { o: 2 }),
      c('Per machine', 'per', r => nf(r.achieved / (r.deployed || 1)), null, { o: 3 }),
      c('Acres ' + dw(), 'day', r => `<b>${nf(r.acresY)}</b>`, m => af(acD(m)), { o: 4 }),
      ...(adm
        ? [
            c('IoT ac', 'iot', r => nf(r.iotAcresY), m => af(m.iotAcresY || 0), { o: 5 }),
            c('Pinged', 'ping', r => nf(r.pinged), m => (m.pinged ? '✓' : '—'), { o: 6 }),
            c('Operators', 'op', r => `${nf(r.opMappedCount)}<em> of ${nf(r.deployed)}</em>`, null, { o: 7 }),
          ]
        : []),
      { h: '', c: 'call', top: 1, f: { ...per4(r => (r.w ? mobC(r.w.n, r.w.no) : '')), m: m => mobC(titleCase(m.opName || 'the operator'), m.opNum) } },
    ];
  }
  const mLineH = m =>
    bt('mc', m.mc, `<span><b>${esc(m.mc)}</b> ${field ? '' : og(m.org)}<em>${opOf(m) || 'No operator'} ${rkT(m)}</em></span><span class="r">${hTag(m)}<em>${af(acD(m))} ac · season ${nf(m.achieved)}</em></span>${ic('rt', 15)}`, 'mlp');
  function treeCard(title, sub, head, N) {
    const mob = U.mob,
      base = mob ? 6 : 12,
      n = lim('tree', base),
      srt = sel('khSort', HS, hSort(), 'Sort');
    return pn(
      12,
      hd(title, sub, mob ? '' : srt) +
        (mob ? `<div style="margin-bottom:10px">${srt}</div>` : '') +
        (N.length ? list({ min: adm ? 1240 : 1060, nocut: 1, cols: hCols(head), nodes: N.slice(0, n), sort: hSort(), sortAct: 'khead', mline: mLineH }) + moreB('tree', N.length, base) : emp('Nothing matches these filters.', 'clear')) +
        `<div class="lgr">${field ? '' : `<span>${sq('o')}UPL</span><span>${sq('t')}SWAL</span><span style="margin-right:10px">${sq('g')}Open</span>`}<span>${sq('t')}Active</span><span>${sq('a')}Idle</span><span>${sq('r')}Breakdown</span></div>`,
    );
  }
  const plw = (n, a, b) => `${nf(n)} ${n === 1 ? a : b || a + 's'}`;
  const TERR = { f: m => m.territory, none: 'No territory on sheet', name: k => k, sub: l => plw(uniq(l, 'cluster'), 'cluster'), more: 'clusters' },
    CLUS = { f: m => m.cluster, sub: l => ['CO', 'co', 'AM', 'am'].reduce((o, x, i, a) => (i % 2 ? (dom(l, x) ? [...o, a[i - 1] + ' ' + nm(dom(l, x))] : o) : o), []).join(' · '), who: ['co', 'coMob'] },
    STL = { f: m => m.st, name: SN, sub: l => plw(new Set(l.filter(m => !bad(m.territory)).map(m => m.territory)).size, 'territory', 'territories'), more: 'territories' },
    AM = { f: m => m.am, tag: 'AM', who: ['am', 'amNum'], sub: l => plw(uniq(l, 'co'), 'cluster officer') + ' · ' + plw(uniq(l, 'territory'), 'territory', 'territories'), more: 'cluster officers' },
    CO = { f: m => m.co, tag: 'CO', who: ['co', 'coMob'], sub: l => [...new Set(l.map(m => m.cluster))].filter(c => !bad(c)).map(nm).join(', ') },
    BM = { f: m => m.bmName || '', tag: 'BM', who: ['bmName', 'bmMob'], sub: l => plw(uniq(l, 'tmName'), 'TM') + ' · ' + plw(uniq(l, 'retailerName'), 'retailer'), more: 'territory managers' },
    TM = { f: m => m.tmName || '', tag: 'TM', who: ['tmName', 'tmMob'], sub: l => plw(uniq(l, 'retailerName'), 'retailer'), more: 'retailers' },
    RET = { f: m => m.retailerName || '', who: ['retailerName', 'retailerMob'], sub: l => [l[0].retailerLoc && !isPlaceholder(l[0].retailerLoc) ? nm(l[0].retailerLoc) : esc(terrN(l[0].territory)), dom(l, 'foName') && 'FO ' + nm(dom(l, 'foName'))].filter(Boolean).join(' · ') };
  const named = N => N.filter(x => !/^(Not named|No territory)/.test(x.r.t)).length;
  const rest = N => (N.length > named(N) ? '; those with no name on the sheet are last' : '');
  function pgTables() {
    const nat = !fits(),
      N = nodesOf(O, nat ? [STL, TERR, CLUS] : [TERR, CLUS], 't');
    return gr(mini() + treeCard(nat ? 'State, territory, cluster, machine' : `${SN(state.st || T0().st)}: territory, cluster, machine`, 'Open a row to go one level down', nat ? 'State · territory · cluster' : 'Territory · cluster', N));
  }
  function pgAm() {
    const N = nodesOf(O, [AM, CO], 'am');
    return gr(mini() + treeCard(plw(named(N), 'area manager'), 'Area manager, then cluster officer, then machine' + rest(N), 'AM · cluster officer · machine', N));
  }
  function pgBm() {
    const N = nodesOf(O, [BM, TM, RET], 'bm');
    return gr(mini() + treeCard(plw(named(N), 'business manager'), 'Business manager, then territory manager, then retailer and machine' + rest(N), 'BM · TM · retailer · machine', N));
  }
  function pgPending() {
    const mob = U.mob,
      PD = planScope(live.ALL_ROWS).filter(m => m.deployed === 0 && (state.org === 'Both' || m.org === state.org)),
      r = roll(PD),
      S = groupBy(PD, fits() ? m => m.territory : m => m.st).sort((a, b) => bad(a.k) - bad(b.k) || b.list.length - a.list.length),
      all = planScope(live.ALL_ROWS).filter(m => state.org === 'Both' || m.org === state.org).length,
      base = 8;
    const top =
      pn(mob ? 12 : 4, `<em>Machines waiting to be deployed</em><div class="hu">${nf(PD.length)}</div><em>of ${nf(all)} on the sheet</em><div style="height:14px"></div>${stk([[r.upl, 'x1'], [r.swal, 'x2'], [r.open, 'x3']], 14)}<div class="lgr" style="color:#3d1f00"><span>${sq('x1')}<b>${nf(r.upl)}</b> UPL</span><span>${sq('x2')}<b>${nf(r.swal)}</b> SWAL</span><span>${sq('x3')}<b>${nf(r.open)}</b> Open</span></div>`, 'or') +
      pn(mob ? 12 : 4, hd(fits() ? 'By territory' : 'By state') + (S.length ? ranks(S.slice(0, lim('ps', base)).map(s => [esc(fits() ? terrN(s.k) : SN(s.k)), s.list.length]), { f: nf }) + moreB('ps', S.length, base) : '<em>Nothing is pending here.</em>')) +
      pn(mob ? 12 : 4, hd('Deployed so far') + `<div class="kb">${ring(Math.min(100, P(FL.deployed, FL.plan)), '#4fe39f', mob ? 72 : 92, '#1f5a45')}<div><b class="n" style="font-size:44px">${pf(P(FL.deployed, FL.plan))}</b><em>${nf(FL.deployed)} of ${nf(FL.plan)} planned</em></div></div><div style="height:12px"></div>${[['UPL', FL.upl], ['SWAL', FL.swal], ['Open', FL.open]].map(([l, n]) => `<div class="rw" style="grid-template-columns:1fr auto"><em style="text-align:left">${l}</em><b>${nf(n)}</b></div>`).join('')}`, 'dg');
    const N = nodesOf(PD, [AM, { ...CO, sub: l => nm(dom(l, 'territory')) }], 'pam').map(x => ({ ...x, r: { ...x.r, s: x.r.s.split(' · ')[0] } }));
    const f4 = f => per4(x => f(x.r));
    const srt = (a, b) => /^Not/.test(a.r.t) - /^Not/.test(b.r.t) || b.r.r.deployed - a.r.r.deployed;
    const bn = mob ? 6 : 12;
    return gr(
      top +
        pn(
          12,
          hd('Who has them', 'Area manager, then cluster officer, then machine') +
            (N.length
              ? list({
                  min: 700, nocut: 1,
                  mline: m => `<div class="mlp"><span><b>${esc(m.mc)}</b> ${og(m.org)}<em>${esc(terrN(m.territory))}</em></span>${callI(titleCase(m.co), m.coMob)}</div>`,
                  cols: [
                    { h: 'AM · cluster officer · machine', f: { ...per4(x => nameC(x.t, x.s, x.o)), m: m => nameC(esc(m.mc), esc(terrN(m.territory))) } },
                    { h: 'Pending', n: 1, c: 'Pending', f: { ...f4(q => `<b>${nf(q.deployed)}</b>`), m: () => '' } },
                    { h: 'By company', c: 'By company', w: 2, f: { ...f4(q => orgB(q.upl, q.swal, q.open)), m: m => og(m.org) } },
                    { h: '', top: 1, c: 'call', f: { ...per4(x => (x.w ? mobC(x.w.n, x.w.no) : '')), m: m => mobC(titleCase(m.co), m.coMob) } },
                  ],
                  nodes: N.sort(srt).slice(0, lim('tree', bn)),
                }) + moreB('tree', N.length, bn, 'area managers')
              : emp('Every machine in view is deployed.')),
        ),
    );
  }

  /* ---- Weather ---- */
  const RB = [['Dry', '#e4ebe7'], ['under 2 mm', '#d5e4f7'], ['2 to 5', '#a8c8ef'], ['5 to 10', '#6fa2e2'], ['10 to 20', '#2f6fd0'], ['20 and over', '#173f80']],
    rb = v => (v < 0.1 ? 0 : v < 2 ? 1 : v < 5 ? 2 : v < 10 ? 3 : v < 20 ? 4 : 5),
    num0 = v => +String(v).replace(/[^\d.-]/g, '') || 0;
  function rainMap(bw, bh) {
    const L0 = land(bw, bh);
    if (!L0) return skel0(bh);
    const { st, W, H, g } = L0,
      lc = s => String(s || '').trim().toLowerCase(),
      G = {};
    (st ? groupBy(O, m => m.territory) : groupBy(O, m => m.st)).forEach(x => (G[lc(st ? x.k : SN(x.k))] = x));
    return zmap({
      W, H, bw, bh, sig: 'w' + st, label: 'Rain by ' + (st ? 'territory' : 'state'),
      draw: u => {
        const L = [];
        const s = g.P.map(([n, d, c]) => {
          const x = G[lc(n)];
          if (!x) return `<path d="${d}" fill="#f0f3f1" stroke="#fff" stroke-width="${(1.4 * u).toFixed(1)}"/>`;
          const v = st ? rainOf(x.k, null, st) : rainOf('', null, x.k),
            b = rb(v);
          L.push({ x: c[0], y: c[1], w: x.r.deployed, dk: b > 3, t: [n, `${nf(x.list.filter(m => m.acresY > 0).length)} of ${nf(x.r.deployed)}`] });
          return `<path d="${d}" fill="${RB[b][1]}" stroke="${state.terr && state.terr === x.k ? '#10231b' : '#fff'}" stroke-width="${((state.terr === x.k ? 3 : 1.4) * u).toFixed(1)}" data-fa="${st ? 'kterr' : 'kst'}" data-k="${esc(x.k)}" cursor="pointer" data-tip="${esc(`${n}\n${v.toFixed(1)} mm · ${nf(x.r.deployed)} machines`)}"/>`;
        }).join('');
        return s + place(L, u);
      },
    });
  }
  function pgWeather() {
    const mob = U.mob,
      d = V.wxDay,
      days = [0, 1, 2, 3, 4].map(i => ['wxDay|' + i, i < 2 ? wxDayLabel(i) : wxDayDate(i) || wxDayLabel(i)]),
      real = Object.keys(live.WX).length > 0,
      when = d === 0 ? 'yesterday' : d === 1 ? 'today' : 'forecast for ' + (wxDayDate(d) || wxDayLabel(d)),
      base = mob ? 6 : 16,
      n = lim('wt', base);
    const mm = v => (+v > 0 ? `<b style="color:${+v >= 10 ? '#1c4b96' : 'inherit'}">${(+v).toFixed(1)}</b>` : '<em>0</em>');
    const WS = [['deployed', 'Most machines first'], ['past3', 'Wettest, past 3 days'], ['rain', 'Wettest yesterday'], ['today', 'Wettest today'], ['next3', 'Wettest, next 3 days'], ['acresY', 'Most acres, the day'], ['breakdown', 'Most breakdowns']],
      ws = WS.some(x => x[0] === state.kwSort) ? state.kwSort : 'deployed',
      TT = V.terrTable.slice().sort((a, b) => phLast(a.name, b.name) || num0(b[ws]) - num0(a[ws])),
      c = (h, k, f, x = {}) => ({ h, k, n: 1, c: h, ...x, f: { t: f } }),
      srt = sel('kwSort', WS, ws, 'Sort');
    const mp = pn(
      mob ? 12 : 8,
      hd('Rain ' + when, `The figure under ${fits() ? 'a territory' : 'a state'} is machines that ran, of those deployed`, mob ? '' : segc('set3', days, 'wxDay|' + d)) +
        (mob ? `<div class="crow sc" style="margin-bottom:12px">${days.map(([k, t], i) => chip('set3', k, t, i === d)).join('')}</div>` : '') +
        rainMap(mob ? mw(326) : 860, mob ? 390 : 560) +
        `<div class="lgr">${RB.map(([t, k]) => `<span><i class="sq" style="background:${k}"></i>${t}</span>`).join('')}</div>` +
        (real ? '' : '<p class="nt" style="padding:8px 0 0"><b>The weather service has not answered yet.</b> Until it does, the rain figures on this page are stand-ins, not readings.</p>'),
    );
    const wt = pn(
      mob ? 12 : 4,
      hd('Wettest territories', `${d > 1 ? 'forecast' : 'rain'} for ${d < 2 ? when : wxDayDate(d) || wxDayLabel(d)}, in mm`) +
        ranks(V.wetTerr.map(t => [esc(t.name), +t.rain, pl(t.ran, 'machine') + ' ran ' + dw(), null, ['kterr', t.name, state.terr === t.name]]), { f: v => (+v).toFixed(1), c: 'b' }),
    );
    const tb = pn(
      12,
      hd('Territories and rain', 'Rain in mm. The past three days and the next three days are added up.', mob ? '' : srt) +
        (mob ? `<div style="margin-bottom:10px">${srt}</div>` : '') +
        (TT.length
          ? list({
              min: 1100, nocut: 1, sort: ws, sortAct: 'kwhead',
              cols: [
                { h: 'Territory', f: { t: r => bt('kterr', r.name, esc(terrN(r.name)), 'mcb') } },
                c('Deployed', 'deployed', r => `<b>${nf(r.deployed)}</b>`),
                ...(field ? [] : [c('UPL / SWAL', '', r => `${nf(r.upl)} / ${nf(r.swal)}`)]),
                c('Active', '', r => nf(r.active)),
                c('Idle', '', r => nf(r.idle)),
                c('Breakdown', 'breakdown', r => (r.breakdown ? `<b class="tr">${nf(r.breakdown)}</b>` : '0')),
                c('Acres ' + dw(), 'acresY', r => r.acresY),
                c('This month', '', r => r.mtd),
                c('Past 3 days', 'past3', r => mm(r.past3), { c: 'Rain, past 3 days' }),
                c('Yesterday', 'rain', r => mm(r.rain), { c: 'Rain yesterday' }),
                c('Today', 'today', r => mm(r.today), { c: 'Rain today' }),
                c('Next 3 days', 'next3', r => mm(r.next3)),
              ],
              nodes: TT.slice(0, n).map(r => ({ l: 't', r })),
            }) + moreB('wt', TT.length, base, 'territories')
          : emp('Nothing matches these filters.', 'clear')),
    );
    return gr(mini() + mp + wt + tb);
  }

  /* ---- Didn't run: the state logins' first page ---- */
  function pgNorun() {
    const mob = U.mob,
      NR = V.norun,
      col = g => ({ none: 'b', brk: 'r', noop: 'a', never: 'p' })[g.k],
      pick = NR.groups.some(g => g.k === state.knr) ? state.knr : '';
    const big = (l, v) => `<div><em>${l}</em><b style="display:block;font-size:28px">${v}</b></div>`;
    const hero = pn(
      mob ? 12 : 7,
      `<em>Did not run ${dw()}</em><div style="display:flex;align-items:flex-end;gap:12px"><div class="hu">${nf(NR.total)}</div><em style="font-size:17px;padding-bottom:6px">of ${nf(NR.of)} machines</em></div><div style="height:16px"></div><div style="display:flex;gap:14px 24px;flex-wrap:wrap">${big('Worked', nf(V.status.worked))}${big('Acres ' + dw(), nf(T.acresY))}${big('Acres this month', nf(T.mtd))}${big('Deployed', nf(T.deployed))}</div>`,
      'or',
    );
    const why = pn(
      mob ? 12 : 5,
      hd('Why', 'each machine is in one group; tap a group to see only those') +
        (NR.groups.length
          ? NR.groups.map(g => bt('knr', g.k, `<span>${sq(col(g))} <b>${esc(g.label)}</b><em>${esc(g.note || '')}</em></span><b style="font-size:20px">${nf(g.list.length)}</b>`, 'pr prb' + (pick === g.k ? ' on' : ''), `aria-pressed="${pick === g.k}"`)).join('') + `<div style="height:8px"></div>${stk(NR.groups.map(g => [g.list.length, col(g)]), 12)}`
          : '<b>Every machine in view ran.</b>'),
    );
    const one = m =>
      `<div class="nrc"><span>${bt('mc', m.mc, esc(m.mc), 'mcb')}<b style="display:block;font-weight:500;font-size:15px;margin-top:2px">${opOf(m) || 'No operator'}</b><em>${esc(terrN(m.territory))} · ${perN(m.cluster)}</em><em>${m.achieved > 0 ? nf(m.achieved) + ' ac this season' : 'Not one acre this season'}</em></span>${callI(titleCase(m.opName || 'the operator'), m.opNum) || callI('the cluster officer ' + titleCase(m.co || ''), m.coMob)}</div>`;
    return gr(
      hero +
        why +
        NR.groups
          .filter(g => !pick || g.k === pick)
          .map((g, i) => {
            const base = pick ? 24 : i ? (mob ? 2 : 4) : mob ? 3 : 8;
            return pn(12, hd(`<span class="k">${sq(col(g))}</span> ${esc(g.label)} · ${nf(g.list.length)}`, esc(g.note || '')) + `<div class="nrg">${g.list.slice(0, lim('nr' + g.k, base)).map(one).join('')}</div>` + moreB('nr' + g.k, g.list.length, base, 'machines'));
          })
          .join('') +
        (pick ? `<div class="s12">${bt('knr', pick, 'Show every group', 'btn')}</div>` : ''),
    );
  }

  /* ---- one machine ---- */
  function panel(m) {
    const w = weather(m.territory, m.st),
      r = opRank(m.opNum),
      mx = Math.max(1, ...(m.scanned || []).map(s => s.acres)),
      rain = i => (rainOf(m.territory, i, m.st) || 0).toFixed(1);
    return dr({
      title: m.mc,
      org: m.org,
      sub: `${esc(terrN(m.territory))} · ${isPlaceholder(m.cluster) ? 'cluster not named' : nm(m.cluster)}, ${esc(SN(m.st))}`,
      tags: hTag(m) + cbt('the operator ' + titleCase(m.opName || ''), m.opNum, 'Call operator', 'or2') + cbt('the cluster officer ' + titleCase(m.co || ''), m.coMob, 'Call CO', 'lt'),
      body:
        `<div class="sg">${fig('Season acres', nf(m.achieved), 'ac')}${fig('This month', nf(m.mtd), 'ac')}${fig(Dw(), af(acD(m)), 'ac', dd())}${fig('Operator', opOf(m) ? (m.opMapped === 1 ? 'Mapped' : 'Unverified') : 'None')}${r ? fig('Operator’s rank', '#' + nf(r.rank), '', `of ${nf(r.of)} in India · ${oplbPretty(CONTEST.start)} to ${oplbPretty(CONTEST.end)} contest`) : ''}${adm ? fig('IoT acres yesterday', af(m.iotAcresY || 0), 'ac') : ''}${fig('Pinged yesterday', m.pinged ? 'Yes' : 'No')}${adm ? fig('Last ping', esc(String(m.lastPing || '').trim() || '—')) + fig('Days since ping', esc(String(m.daysSincePing ?? '').trim() || '—')) : ''}</div>` +
        sec('Who to call', '', [['Operator', m.opName, m.opNum], ['Cluster officer', m.co, m.coMob], ['Area manager', m.am, m.amNum], ['Business manager', m.bmName, m.bmMob], ['Territory manager', m.tmName, m.tmMob], ['Field officer', m.foName, m.foMob], ['Retailer' + (m.retailerLoc && !isPlaceholder(m.retailerLoc) ? ', ' + titleCase(m.retailerLoc) : ''), m.retailerName, m.retailerMob]].map(x => person(esc(x[0]), isPlaceholder(x[1]) ? '' : titleCase(x[1]), x[2])).join('')) +
        sec('Products sprayed', 'scanned acres', (m.scanned || []).length ? m.scanned.map(s => `<div class="pr" style="display:block"><div style="display:flex"><span style="flex:1">${esc(s.product)}</span><b>${nf(s.acres)} ac</b></div><div style="margin-top:6px">${mt((100 * s.acres) / mx, 'o')}</div></div>`).join('') : '<em>Nothing scanned yet.</em>') +
        sec('Rain and spraying here', '', `<div class="pr"><span><b>${w.icon} ${esc(w.label)}</b><em>${esc(w.line)}</em></span></div><div class="pr"><span>Yesterday <b>${rain(0)} mm</b></span><span>Today <b>${rain(1)} mm</b></span><span>Tomorrow <b>${rain(2)} mm</b></span></div>`) +
        sec('Where it is', '', m.lat != null && m.lon != null ? `<div class="pr"><span><b>${esc(terrN(m.territory))}</b><em>${m.lat}, ${m.lon}</em></span>${navA(m, ic('nav', 15) + 'Navigate', 'cb or2')}</div><a href="${esc(iotMapHref(m))}" target="_blank" rel="noopener" class="xp">Open the map here</a>` : '<em>The sheet has no position for this machine.</em>'),
    });
  }

  /* ---- what the frame asks ---- */
  const scopeT = () => {
    const s = state.st ? SN(state.st) : 'All India';
    return field ? `${GATE.cur.states[0]} · ${GATE.cur.org}` : s + (state.org !== 'Both' ? ' · ' + state.org : '');
  };
  const conn = () => live.dataMode;
  const kit2 = { PG, SN, nm, see, land, landP, skel0, fillF, groupBy, mini, gloss, scopeT, isField: () => field, isAdm: () => adm };
  const SP = seasonPages(F, kit2),
    IM = imapPages(F, kit2);
  const pg = v => (v === 'imap' ? IM : SP);
  return {
    role,
    ready(v) {
      if (v === 'imap') return IM.ready(v);
      const needs = isF(v) || v === 'recap' || v === 'insights';
      if (needs && conn() === 'demo') return skel('the machine sheet');
      if (needs && conn() === 'error') return failed('The machine sheet', 'refresh');
      return isF(v) ? '' : SP.ready(v);
    },
    begin(v) {
      if (isF(v)) {
        V = vals();
        T = V.tot;
        SE = V.season;
        FL = V.fleet;
        ALL = live.ROWS;
        O = live.getF();
      } else pg(v).begin(v);
    },
    sig: () => (isF() ? [state.org, state.st, state.terr, state.cluster, state.am, state.co, state.bm, state.tm, state.health.join(), state.search, state.day, state.knr].join('|') : pg(U.view).sig(U.view)),
    head(v) {
      const G = grps(),
        g = G.find(x => x[2].includes(v)),
        flat = field || G.reduce((a, x) => a + x[2].length, 0) < 7,
        own = isF(v) ? null : pg(v).head(v);
      const tabs = flat
        ? G.flatMap(x => x[2]).map(k => ({ k, t: PG[k][0], on: k === v }))
        : G.map(([k, t, L]) => (L.length > 1 ? { k, t, on: L.includes(v), pages: L.map(q => ({ k: q, t: PG[q][0], i: PG[q][1] })) } : { k: L[0], t: PG[L[0]][0], on: L[0] === v })).concat(see('imap') ? [{ k: 'imap', t: 'India map', i: 'ind', on: v === 'imap' }] : []);
      return {
        prog: 'Kharif · ' + ((own && own.scope) || scopeT()),
        scope: (own && own.scope) || scopeT(),
        title: PG[v] ? PG[v][0] : '',
        lead: flat && !U.mob ? (own && own.lead) || LEAD[v] || '' : '',
        tabs,
        pills: flat || !g ? null : g[2].map(k => ({ k, t: PG[k][0], i: PG[k][1] })),
        tools: (own && own.tools) || (isF(v) && !field ? bt('sheet', 'gloss', 'What the acres mean', 'btn') : ''),
        refresh: 'refresh',
      };
    },
    bar() {
      const first = (field ? ['norun', 'map', 'machines', 'weather'] : GATE.cur.role === 'lead' ? ['snake', 'product', 'map', 'machines'] : ['map', 'machines', 'weather', 'recap']).filter(see);
      return first.map(k => ({ k, t: PG[k][2] || PG[k][0], i: PG[k][1] })).concat([{ k: 'more', t: 'All pages', i: 'all' }]);
    },
    groups: () => grps().map(([, t, L]) => [t, L.map(k => ({ k, t: PG[k][0], i: PG[k][1] }))]).concat(see('imap') ? [['Every machine', [{ k: 'imap', t: 'India map', i: 'ind' }]]] : []),
    filters,
    setF: (k, v) => (isF() ? setF(k, v) : pg(U.view).setF(k, v)),
    clear() {
      if (!isF()) return pg(U.view).clear(U.view);
      Object.assign(state, { org: gateDefaultOrg(), terr: '', cluster: '', am: '', co: '', bm: '', tm: '', health: [], search: '', day: 'yday', knr: '' });
      if (gateCanSwitchStates()) state.st = '';
    },
    search: v => (isF(v) ? { k: 'search', ph: 'Machine, operator or territory' } : pg(v).search ? pg(v).search(v) : null),
    csv: v => (isF(v) ? (v === 'map' || v === 'weather' || !V ? null : ['download', 'CSV · ' + nf(v === 'pending' ? V.pendCount : V.pinCount)]) : pg(v).csv(v)),
    sort: v => (!isF(v) ? (pg(v).sort ? pg(v).sort(v) : null) : v === 'machines' ? { k: 'kmSort', opts: MS, cur: mSort() } : ['tables', 'am', 'bm'].includes(v) ? { k: 'khSort', opts: HS, cur: hSort() } : null),
    count: () => (isF() ? pl(U.view === 'pending' ? V.pendCount : V.pinCount, 'machine') : pg(U.view).count ? pg(U.view).count() : 'the page'),
    stamp() {
      const c = conn(),
        at = String(live.lastUpdated || '').replace(/\b0(?=\d:\d\d)/, '');
      if (state.refreshing) return ['Checking the sheet', '', 'busy'];
      if (c === 'live') return [`${U.mob ? '' : 'Data for '}${isF() && today() ? (U.mob ? 'Today so far' : 'today so far') : dataDayTxt()}`, U.mob ? '' : 'checked ' + at, 'live'];
      return F.stampOf({ demo: 'load', error: 'fail', offline: navigator.onLine ? 'err' : 'off' }[c] || 'live');
    },
    banner: () => (conn() === 'offline' ? F.bannerOf(navigator.onLine ? 'err' : 'off') : ''),
    foot: () => '',
    onSearch: () => {},
    sheets: {
      gloss: () => ({ t: 'What the acre figures mean', b: ACRE_GLOSS.filter(x => adm || x[0] !== 'IoT acres').map(([t, d]) => `<section class="pn"><b style="font-size:16px">${t}</b><p style="margin-top:4px">${d}</p></section>`).join('') }),
      ...SP.sheets,
    },
    pages: {
      map: () => pgMap() + tail(), machines: () => pgMachines() + tail(), weather: () => pgWeather() + tail(), tables: () => pgTables() + tail(), am: () => pgAm() + tail(), bm: () => pgBm() + tail(), pending: pgPending, norun: () => pgNorun() + tail(),
      ...Object.fromEntries(Object.entries({ ...SP.pages, ...IM.pages }).map(([k, f]) => [k, () => f() + (field ? tail() : '')])),
    },
    panel,
    acts: {
      mc(k) {
        const m = live.ROWS.find(x => x.mc === k);
        if (m) {
          U.mc = m;
          track('machine_open', { machine: m.mc, org: state.org, mp_state: state.st || 'all' });
        }
      },
      kst(k) {
        setF('st', k);
      },
      kterr(k) {
        const on = state.terr === k;
        if (!on && !state.st && V && V.multiState) {
          /* a territory belongs to one state: open that state too, so its districts show */
          const sts = [...new Set(live.ROWS.filter(m => m.territory === k).map(m => m.st))];
          if (sts.length === 1) setF('st', sts[0]);
        }
        setF('terr', on ? '' : k);
      },
      kx(k) {
        state.expanded = { ...state.expanded, [k]: !state.expanded[k] };
      },
      khead(k) {
        state.khSort = k;
      },
      kwhead(k) {
        state.kwSort = k;
      },
      set3(k) {
        state.wxDay = +k.split('|')[1];
      },
      knr(k) {
        state.knr = state.knr === k ? '' : k;
      },
      help() {
        live.helpOpen();
      },
      ...SP.acts,
      ...IM.acts,
    },
  };
  function tail() {
    return (U.mob && !field && isF() ? `<div style="margin-top:12px">${gloss()}</div>` : '') + (field && live.helpAllowed() ? bt('help', '', ic('edit', 17) + 'Raise a concern', 'cnr') : '');
  }
}
const LEAD = {
  norun: 'Machines that stood still, and who to ring', map: 'Where your machines are', machines: 'Every machine, its health and its acres', weather: 'Rain, and the machines under it', bm: 'Business managers, their TMs and retailers', mpprod: 'Which product, in whose territory',
};
