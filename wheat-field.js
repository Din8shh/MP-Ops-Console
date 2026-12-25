/* The Wheat admin console, "Field" look (approved design, 25 Dec 2026).
   index.html imports this file (and wheat-field.css) only after the Wheat admin PIN, and hands it the console's own
   functions as `live`. The figures of the 13 pages that existed before come from those functions, so for them this file
   decides how a page looks and never how a number is counted. The two new pages' estimates (what a stopped machine could
   bring back, the split of the season's gap) are worked out here. Two rules:
   · A click handler here is data-fa (this file's ACT table). data-act belongs to index.html and is used on purpose
     for things the console already does (log out, phone view, refresh, install, downloads).
   · Text from the sheet always goes through esc(). */
export function createField(live) {
  const {
    state,
    fmt,
    realTel,
    navHref,
    track,
    trackView,
    gateExpired,
    gateLock,
    w250Save,
    w250T,
    wmcExact,
    csvCell,
    histSync,
    _ovDepth,
    wmGeo,
    isPhone,
    wNrDay,
    wNrSeason,
    wtAc,
    wtLive,
    wterrAgg,
    wNrByAgg,
    wplanAgg,
    wamAgg,
    wfoAgg,
    wtopList,
    w250Agg,
    w500Agg,
    wbdAgg,
    wmcAgg,
    wmcKeyOk,
    wchoroData,
    wmGroups,
    wmShown,
    wmShowOpts,
    wmShowKey,
    wsnSeasons,
    wsnDaily,
    wsnLastOff,
    wsnRunData,
    wsnLbl,
    wsnDate,
    wsimModel,
    wsimScope,
    wdrAgg,
    WSN_MCN,
    WSN_FROM0,
    WSN_IDX,
    WSN_N,
    wsnCurYear,
    WSIM_STS,
    WSIM_ORGS,
    WSIM_MON,
    wsimLyWin,
    wsimLyDate,
    wsimLyDen,
    wsimAdd,
    wsimGap,
    wNoOp,
    wtkDayN,
    wtDays,
    WM_TEST,
    W_NR,
    W_MAINT,
    W_AGE,
    wMaintDays,
    wTkOpenDuring,
    wPing2,
    wIsYday,
    wpDate,
    wPlanF,
    wDepOk,
    wDepAll,
    aliasTerr,
    WRET_NO_TERR,
    W_ORGS,
    wOrgOpts,
    WT_SORTS,
    WP_SORTS,
    WAM_SORTS,
    WFO_SORTS,
    WMC_SORTS,
    W250_SORTS,
    WBD_SORTS,
    WDR_SORTS,
    WMC_SHOW,
    W_RUND,
    W250_CAUSES,
    W250_PRESETS,
    W250_DEF,
    W500,
    W500_LISTS,
    WDR_ROWS,
    WDR_FEW,
    WDR_TRANSPORT,
    wtopDays,
    wtopVal,
    wmcIotDays,
    wmcLast,
    wShName,
    WRET,
    WTK,
    WPC,
    WSN,
    WLY,
    WDR,
    WM,
    wterrCSV,
    wplanCSV,
    wamCSV,
    wfoCSV,
    wmcCSV,
    wtopCSV,
    w250CSV,
    w500CSV,
    wbdCSV,
    wdrCSV,
    wNrByCSV,
    wNoIotCSV,
  } = live;
  /* the page on screen, in this file's short names */
  const VK = {
    terr: 'wterr',
    ret: 'wplan',
    am: 'wam',
    fo: 'wfo',
    map: 'wmap',
    mc: 'wmc',
    focus: 'wfocus',
    imp: 'wimp',
    top: 'wtop',
    tgt: 'w250',
    drive: 'w500',
    bd: 'wbd',
    dry: 'wdr',
    cum: 'wcum',
    sim: 'wsim',
  };
  const KV = Object.fromEntries(Object.entries(VK).map(([k, v]) => [v, k]));
  const U = {
    get view() {
      return KV[state.view] || 'terr';
    },
    get mob() {
      return state.device === 'mobile';
    },
    get sheet() {
      return state.sheet;
    },
    set sheet(v) {
      state.sheet = v;
    },
    get mc() {
      return state.selected && state.selected.wret ? state.selected : null;
    },
    set mc(m) {
      state.selected = m;
    },
    menu: null,
    toast: '',
    sr: false,
    last: { daily: 'terr', perf: 'top', sea: 'cum' },
    cal: null,
    zoom: null,
    pin: null,
    stat: false,
    allC: {},
    lim: {},
  };
  /* what the header says about the data: load · fail · live · upd (an older copy while the fresh one loads) · err · off */
  const conn = () => {
    const m = live.dataMode();
    return !WRET.loaded
      ? WRET.error
        ? 'fail'
        : 'load'
      : m === 'updating'
        ? 'upd'
        : m === 'offline' || m === 'error'
          ? navigator.onLine
            ? 'err'
            : 'off'
          : 'live';
  };
  // the console's clock writes "03:58 pm" for every login; this look writes "3:58 pm"
  const at = () => String(live.lastUpdated() || '').replace(/\b0(?=\d:\d\d)/, '');
  const secs = () => Math.max(0, Math.round((Date.now() - (WRET.t0 || Date.now())) / 1000));
  const esc = s =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  /* dates on the sheet */
  const addD = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  /* the last day any machine pinged; a feed that is two or more days behind has stopped, and the page says so */
  const pingTo = () => {
    if (U._pg !== WRET.machines) {
      U._pg = WRET.machines;
      U._pt = (WRET.machines || []).reduce((a, m) => (m.lastPing > a && m.lastPing <= '9' ? m.lastPing : a), '');
    }
    return U._pt;
  };
  const pingDead = () => {
    const p = pingTo();
    return !p || p < addD(WRET.ydayCal, -2);
  };
  /* the two new tabs: what a stopped machine could bring back, and the season's gap split into causes */
  const sum = (l, f) => l.reduce((a, x) => a + (f ? f(x) : x), 0),
    iotOn = (m, d) => (m.sdays[d] && m.sdays[d][4]) || 0,
    dayAdd = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10),
    dayGap = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  const _xi = new WeakMap();
  function xi(m, D) {
    D = D || WRET.yday;
    const o0 = _xi.get(m);
    if (o0 && o0.D === D && o0.tks === m.tickets) return o0;
    const b = [];
    for (let i = 13; i >= 0; i--) b.push(iotOn(m, dayAdd(D, -i)));
    let last = '',
      rd = 0,
      ac = 0;
    for (const d in m.sdays) {
      if (d > D) continue;
      const v = m.sdays[d][4] || 0;
      if (v > 0) {
        rd++;
        ac += v;
        if (d > last) last = d;
      }
    }
    const tk = (m.tickets || []).filter(t => t.open <= D && (!t.close || t.close >= D)),
      s = b[13] > 0 ? 'ran' : wTkOpenDuring(m, D) ? 'fix' : wNoOp(m) ? 'staff' : 'use';
    const o = {
      D,
      tks: m.tickets,
      b,
      last,
      rd,
      ac,
      per: rd ? ac / rd : 0,
      q: last ? dayGap(last, D) : null,
      s,
      down: tk.length ? dayGap(tk.map(t => t.open).sort()[0], D) + 1 : null,
    };
    _xi.set(m, o);
    return o;
  }
  let _nb = {};
  function nbT() {
    const D = WRET.yday,
      wb = state.wtOrg === 'BAYER' || state.wtOrg === 'ALL3',
      k = [D, state.wDep, wb].join('|');
    if (_nb.k === k) return _nb.T;
    const T = {},
      d3 = [0, -1, -2].map(i => dayAdd(D, i)),
      d7 = [0, 1, 2, 3, 4, 5, 6].map(i => dayAdd(D, -i));
    WRET.machines.forEach(m => {
      if (!wDepOk(m) || (!wb && m.org === 'Bayer')) return;
      const ran = d3.some(d => iotOn(m, d) > 0) ? 1 : 0,
        a7 = sum(d7, d => iotOn(m, d));
      [m.territory === WRET_NO_TERR ? '' : m.st + '|' + m.territory, m.st + '|*'].filter(Boolean).forEach(key => {
        const t = T[key] || (T[key] = { key, st: m.st, name: m.territory, all: key.endsWith('|*'), n: 0, r: 0, y: 0, a7: 0 });
        t.n++;
        t.r += ran;
        t.y += iotOn(m, D) > 0 ? 1 : 0;
        t.a7 += a7;
      });
    });
    _nb = { k, T };
    return T;
  }
  const nbOf = m => {
    const T = nbT();
    return (m.territory !== WRET_NO_TERR && T[m.st + '|' + m.territory]) || T[m.st + '|*'] || { n: 0, r: 0 };
  };
  const worth = m => {
    const t = nbOf(m);
    return t.n ? (xi(m).per * t.r) / t.n : 0;
  };
  const worthSort = (a, b) =>
    worth(b) - worth(a) || (xi(a).q == null) - (xi(b).q == null) || (xi(a).q || 0) - (xi(b).q || 0) || a.mc.localeCompare(b.mc);
  const km = (a, b) => {
    const r = Math.PI / 180,
      x = (b[0] - a[0]) * r * Math.cos(((a[1] + b[1]) / 2) * r),
      y = (b[1] - a[1]) * r;
    return Math.hypot(x, y) * 6371;
  };
  function focusAgg() {
    const A = wterrAgg(U.view === 'imp' ? { noQ: true } : undefined),
      D = WRET.yday,
      G = { ran: [], use: [], staff: [], fix: [] };
    A.mcs.forEach(m => G[xi(m).s].push(m));
    const st = [...G.use, ...G.staff, ...G.fix].sort(worthSort),
      W = l => sum(l, worth);
    const grp = (key, name) => {
      const O = {};
      A.mcs.forEach(m => {
        const k = key(m),
          o = O[k] || (O[k] = { key: k, name: name(m), m0: m, n: 0, st: [], ran: [] });
        o.n++;
        (xi(m).s === 'ran' ? o.ran : o.st).push(m);
      });
      return Object.values(O)
        .map(o => {
          const by = { fix: 0, staff: 0, use: 0 },
            c = { fix: 0, staff: 0, use: 0 };
          o.st.forEach(m => {
            const s = xi(m).s;
            by[s] += worth(m);
            c[s]++;
          });
          return { ...o, by, c, w: by.fix + by.staff + by.use };
        })
        .filter(o => o.st.length)
        .sort((a, b) => b.w - a.w || b.st.length - a.st.length || a.name.localeCompare(b.name));
    };
    const terr = grp(
        m => (m.territory === WRET_NO_TERR ? '~' : m.st + '|' + m.territory),
        m => m.territory,
      ),
      T = nbT();
    terr.forEach(t => {
      const q = nbOf(t.m0);
      t.nb = q.n ? q.r / q.n : 0;
      t.tmN = [...new Set([...t.st, ...t.ran].map(m => m.tmName).filter(Boolean))];
    });
    const ci = grp(
        m => m.coMob || m.co || '~',
        m => m.co || 'No CI on the sheet',
      ),
      am = grp(
        m => m.am || '~',
        m => m.am || 'No AM on the sheet',
      );
    [...ci, ...am].forEach(c => {
      const L = [...c.st, ...c.ran],
        tt = {};
      L.forEach(m => {
        tt[m.territory] = (tt[m.territory] || 0) + 1;
      });
      c.terr = Object.entries(tt)
        .sort((a, b) => b[1] - a[1])
        .map(x => x[0]);
      c.am = c.m0.am;
    });
    const byName = {};
    WM.base.forEach(b => {
      byName[b.st + '|' + b.name.toLowerCase()] = b;
    });
    const dist = {};
    st.forEach(m => {
      const b = byName[m.st + '|' + String(aliasTerr(m.st, m.territory)).toLowerCase()];
      if (!b) return;
      const k = b.st + '|' + b.name,
        d = dist[k] || (dist[k] = { b, w: 0, n: 0 });
      d.w += worth(m);
      d.n++;
    });
    // idle here, busy there
    const TT = Object.values(T).filter(t => !t.all && t.n >= 8);
    TT.forEach(t => {
      t.b = byName[t.st + '|' + String(aliasTerr(t.st, t.name)).toLowerCase()];
      t.sh = t.r / t.n;
      t.per = t.a7 / t.n / 7;
    });
    const busy = TT.filter(t => t.b && t.sh >= 0.5),
      quiet = TT.filter(t => t.b && t.sh < 0.25)
        .map(q => ({ q, l: G.use.filter(m => m.st === q.st && m.territory === q.name).sort(worthSort) }))
        .filter(o => o.l.length),
      room = {},
      done = new Set(),
      mv = [];
    busy.forEach(b => (room[b.key] = Math.max(1, Math.floor(b.n * 0.25))));
    quiet
      .flatMap(o => busy.filter(b => b.b !== o.q.b && b.per > o.q.per).map(b => ({ o, b, k: km(o.q.b.c, b.b.c) })))
      .sort((x, y) => x.k - y.k)
      .forEach(({ o, b, k }) => {
        const n = Math.min(o.l.length, room[b.key]);
        if (done.has(o.q.key) || !n) return;
        done.add(o.q.key);
        room[b.key] -= n;
        mv.push({ q: o.q, b, km: k, l: o.l.slice(0, n), all: o.l.length, n, g: n * (b.per - o.q.per) });
      });
    mv.sort((a, b) => b.g - a.g);
    return {
      A,
      D,
      G,
      st,
      w: { use: W(G.use), staff: W(G.staff), fix: W(G.fix) },
      tot: W(st),
      fleet: sum(G.ran, m => xi(m).b[13]),
      terr,
      ci,
      am,
      dist,
      mv,
    };
  }
  /* the season on one axis: 1 Oct = 0 … 31 Mar = 181. A day outside it reads as the season's last (or first) day. */
  const seaOff = (d, y) => (d < y + '-10-01' ? -1 : d > y + 1 + '-03-31' ? WSN_N - 1 : WSN_IDX[d.slice(5) === '02-29' ? '02-28' : d.slice(5)]);
  /* the date the season is measured to: 31 December, and once that has passed, the end of the month being sprayed (to 31 March) */
  const seaEnd = (y = wsnCurYear()) => {
    const D = WRET.yday,
      e = y + '-12-31';
    if (D < e) return e;
    const [a, b] = D.split('-').map(Number),
      m = new Date(Date.UTC(a, b, 0)).toISOString().slice(0, 10),
      x = y + 1 + '-03-31';
    return m < x ? m : x;
  };
  function seaAgg(st) {
    const S = st || 'ALL',
      sts = st ? [st] : ['HR', 'PB'],
      y = wsnCurYear(),
      F = WSN_FROM0,
      oL = Math.min(seaOff(WRET.yday, y), seaOff(WSN.last, y));
    const s = [y, y - 1, y - 2].map(q => ({ y: q, ac: wsnDaily(S, q, null), mc: wsnDaily(S, q, null, WSN.M) })),
      sm = (a, f, t) => {
        let v = 0;
        for (let o = Math.max(0, f); o <= t; o++) v += a[o] || 0;
        return v;
      };
    const N = WRET.machines.filter(m => sts.includes(m.st)).length,
      N0 = sum(sts, x => (WSN_MCN[y - 1] || {})[x] || 0),
      now = sm(s[0].ac, F, oL),
      last = sm(s[1].ac, F, oL),
      md = sm(s[0].mc, F, oL),
      mdL = sm(s[1].mc, F, oL);
    const ok = N0 > 0 && mdL > 0 && N > 0,
      e1 = ok ? (N - N0) * (mdL / N0) * (last / mdL) : 0,
      e2 = ok ? N * (md / N - mdL / N0) * (last / mdL) : 0,
      e3 = now - last - e1 - e2,
      w7 = { ac: sm(s[0].ac, oL - 6, oL), md: sm(s[0].mc, oL - 6, oL) };
    const wk = [];
    for (let e = oL; e - 6 >= F - 6 && wk.length < 9; e -= 7) {
      const a = sm(s[0].ac, e - 6, e),
        m = sm(s[0].mc, e - 6, e),
        a0 = sm(s[1].ac, e - 6, e),
        m0 = sm(s[1].mc, e - 6, e);
      wk.unshift({ a: e - 6, b: e, run: m / 7, each: m ? a / m : 0, run0: m0 / 7, each0: m0 ? a0 / m0 : 0 });
    }
    return { S, ok, y, end: seaEnd(y), oL, F, s, N, N0, now, last, md, mdL, e1, e2, e3, w7, wk, left: Math.max(0, dayGap(WRET.yday, seaEnd(y))) };
  }
  function impAgg() {
    const F = focusAgg(),
      A = F.A,
      D = WRET.yday;
    // slow machines: ran on the day but at under the usual pace of the fleet
    const ps = A.mcs
        .map(m => xi(m))
        .filter(i => i.rd >= 3)
        .map(i => i.per)
        .sort((a, b) => a - b),
      P = ps.length ? (ps.length % 2 ? ps[(ps.length - 1) / 2] : (ps[ps.length / 2 - 1] + ps[ps.length / 2]) / 2) : 0;
    const slow = F.G.ran.filter(m => xi(m).rd >= 3 && xi(m).per < P),
      slowG = sum(slow, m => P - xi(m).per);
    const D0 = dayAdd(D, -7),
      was = { fix: [0, 0], staff: [0, 0], use: [0, 0] };
    let wn = 0,
      wr = 0;
    A.mcs.forEach(m => {
      if (iotOn(m, D0) > 0) return;
      const tk = (m.tickets || []).some(t => t.open <= D0 && (!t.close || t.close >= D0)),
        k = tk ? 'fix' : wNoOp(m) ? 'staff' : 'use';
      let r = 0;
      for (let i = 1; i <= 7; i++) if (iotOn(m, dayAdd(D0, i)) > 0) r = 1;
      was[k][1]++;
      was[k][0] += r;
      wn++;
      wr += r;
    });
    return { F, P, slow, slowG, D0, was, wn, wr };
  }

  /* ---- helpers ---- */
  const mi = s => String(s).replace(/^-/, '−');
  const nf = v => (v == null || !isFinite(v) ? '—' : mi(fmt(v)));
  const af = v =>
    v == null || !isFinite(v)
      ? '—'
      : ((v = +v), Math.abs(v) < 100 && Math.round(v * 10) % 10 ? mi((Math.round(v * 10) / 10).toLocaleString('en-IN')) : mi(fmt(v)));
  const d1 = v => (v == null || !isFinite(v) ? '—' : Math.abs(v) >= 99.95 ? af(v) : mi((Math.round(v * 10) / 10).toFixed(1)));
  const dty = d => dt(d) + ' ' + String(d).slice(0, 4);
  /* a date field that always reads 23 Dec 2026, whatever the phone or browser is set to */
  const dtI = (at, v, w, no = 'Pick a date') =>
    `<span class="dti" style="width:${w}"><b${v ? '' : ' class="no"'}>${v ? dty(v) : no}</b>${ic('cal', 16)}<input type="date" ${at} value="${v || ''}"></span>`;
  const pf = p => (p == null || !isFinite(p) ? '—' : p > 0 && p < 1 ? p.toFixed(1) + '%' : Math.round(p) + '%');
  const dt = iso => (iso ? wpDate(iso).replace('Sept', 'Sep') : '—');
  const pl = (n, w, p) => nf(n) + ' ' + (n === 1 ? w : p || w + 's');
  const isY = () => wIsYday(),
    dW = () => (isY() ? 'yesterday' : 'on ' + dt(WRET.yday)),
    dD = () => dt(WRET.yday);
  const ICO = {
    terr: 'M4 5h16v14H4zM4 10h16M10 10v9',
    ret: 'M4 9l1.5-4h13L20 9M5 9v10h14V9M4 9h16M10 19v-5h4v5',
    am: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-3 2.7-5 6-5s6 2 6 5M16 5.5a3 3 0 010 5.5M18 14.5c2 .7 3 2.300 3 4.500',
    fo: 'M12 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM5 20c0-3.500 3-6 7-6s7 2.500 7 6',
    map: 'M9 5L4 7v12l5-2 6 2 5-2V5l-5 2-6-2zM9 5v12M15 7v12',
    mc: 'M5 15h11l3-5h-6V6H8v5H5zM8 19a2 2 0 100-4 2 2 0 000 4zM16 19a2 2 0 100-4 2 2 0 000 4z',
    focus: 'M12 20a8 8 0 100-16 8 8 0 000 16zM12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3',
    imp: 'M4 17l6-6 4 4 6-8M15 7h5v5',
    top: 'M8 4h8v5a4 4 0 01-8 0zM8 6H5c0 3 1 4 3 4M16 6h3c0 3-1 4-3 4M12 13v4M8 20h8',
    tgt: 'M12 20a8 8 0 100-16 8 8 0 000 16zM12 12l5-5M12 12h.01',
    drive: 'M5 20V5l7 3 7-3v9l-7 3-7-3',
    bd: 'M12 4l9 16H3zM12 10v4M12 17h.01',
    dry: 'M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM8 17h7a3 3 0 000-6H9a3 3 0 010-6h7',
    cum: 'M4 20V4M4 20h16M7 16l4-5 3 2 5-7',
    sim: 'M5 7h9M18 7h1M5 17h1M10 17h9M16 9a2 2 0 100-4 2 2 0 000 4zM8 19a2 2 0 100-4 2 2 0 000 4z',
    dl: 'M12 4v11M7 11l5 5 5-5M5 20h14',
    sr: 'M11 17a6 6 0 100-12 6 6 0 000 12zM16 16l4 4',
    rf: 'M20 11a8 8 0 10-2 6M20 5v6h-6',
    ch: 'M7 10l5 5 5-5',
    up: 'M7 14l5-5 5 5',
    rt: 'M9 6l6 6-6 6',
    lt: 'M15 6l-6 6 6 6',
    cal: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4',
    ph: 'M6 4h4l1.500 4.500-2 1.500a11 11 0 004.500 4.500l1.500-2L20 14v4a2 2 0 01-2 2C11 20 4 13 4 6a2 2 0 012-2z',
    fil: 'M4 6h16M7 12h10M10 18h4',
    all: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
    arr: 'M5 12h14M13 6l6 6-6 6',
    x: 'M6 6l12 12M18 6L6 18',
    ok: 'M5 12l5 5 9-10',
    nav: 'M12 3l7 17-7-4-7 4z',
    img: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
    out: 'M10 5H5v14h5M14 8l4 4-4 4M18 12H9',
    off: 'M4 4l16 16M8.5 7A6 6 0 0117 10a4 4 0 012.5 6.700M6.500 9.500A4.500 4.500 0 007 18h8',
  };
  const ic = (k, s = 18, w = 1.7) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
  /* a button that does something: act is the action, k and v its arguments */
  const bt = (act, k, inner, cls = '', at = '') =>
    `<button type="button" data-fa="${act}"${k != null && k !== '' ? ` data-k="${esc(k)}"` : ''}${cls ? ` class="${cls}"` : ''}${at ? ' ' + at : ''}>${inner}</button>`;
  /* a button for something index.html already does (its data-act handler runs it) */
  const ba = (act, inner, cls = '', at = '') =>
    `<button type="button" data-act="${act}"${cls ? ` class="${cls}"` : ''}${at ? ' ' + at : ''}>${inner}</button>`;
  const sq = c => `<i class="sq k-${c}"></i>`;
  const chip = (act, k, t, on, n, c, at = '') =>
    bt(act, k, `${c ? sq(c) : ''}${t}${n != null ? ` <b>${nf(n)}</b>` : ''}`, 'chip' + (on ? ' on' : ''), `aria-pressed="${!!on}" ${at}`);
  const segc = (act, L, cur, cls = '') =>
    `<span class="seg ${cls}" role="group">${L.map(([k, t]) => bt(act, k, t, String(k) === String(cur) ? 'on' : '', `aria-pressed="${String(k) === String(cur)}"`)).join('')}</span>`;
  const mt = (p, c = 'o', cls = '') =>
    `<span class="mt ${cls}"><i class="k-${c}" style="width:${Math.max(0, Math.min(100, p || 0)).toFixed(1)}%"></i></span>`;
  const stk = (p, h = 8) =>
    `<div class="stk" style="height:${h}px">${p
      .filter(x => x[0] > 0)
      .map(([n, k]) => `<i class="k-${k}" style="flex:${(+n).toFixed(2)} 0 0px"></i>`)
      .join('')}</div>`;
  const ring = (p, c, s = 64, tk = '#e3ebe6') => {
    const r = 26,
      C = 2 * Math.PI * r;
    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true" style="flex:none"><circle cx="32" cy="32" r="${r}" fill="none" stroke="${tk}" stroke-width="9"/>${p > 0 ? `<circle cx="32" cy="32" r="${r}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${((C * Math.min(100, p)) / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/>` : ''}</svg>`;
  };
  const dash = s =>
    `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true" style="flex:none"><circle cx="32" cy="32" r="26" fill="none" stroke="#e3ebe6" stroke-width="9" stroke-dasharray="6 6"/></svg>`;
  const COL = { r: '#d6402a', a: '#f0b429', b: '#2f6fd0', g: '#a9b7af', p: '#f3a193', o: '#e8690b', t: '#128a55', v: '#6a4fc4', v2: '#c4b5f3' };
  const donut = (st, n, sub, s = 176) => {
    const r = 62,
      C = 2 * Math.PI * r,
      T = st.reduce((a, b) => a + b[0], 0) || 1;
    let o = 0;
    const nz = st.filter(x => x[0] > 0);
    return `<svg width="${s}" height="${s}" viewBox="0 0 176 176" class="donut" role="img" aria-label="${nf(n)} ${esc(sub)}" style="flex:none"><circle cx="88" cy="88" r="${r}" fill="none" stroke="#e3ebe6" stroke-width="24"/>${nz
      .map(([v, k]) => {
        const L = (C * v) / T;
        const q = `<circle cx="88" cy="88" r="${r}" fill="none" stroke="${COL[k]}" stroke-width="24" stroke-dasharray="${(nz.length > 1 ? Math.max(L - 3, 1) : L).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-o).toFixed(1)}" transform="rotate(-90 88 88)"/>`;
        o += L;
        return q;
      })
      .join(
        '',
      )}<text x="88" y="97" text-anchor="middle" font-size="40" letter-spacing="-1.5" fill="#10231b">${nf(n)}</text><text x="88" y="116" text-anchor="middle" font-size="13" style="font-weight:400" fill="#54665d">${esc(sub)}</text></svg>`;
  };
  const pn = (s, b, c = '') => `<section class="pn s${s} ${c}">${b}</section>`;
  const hd = (t, s, r) =>
    r
      ? `<div class="hd"><div class="hdt"><h2>${t}</h2>${s ? `<em>${s}</em>` : ''}</div>${r}</div>`
      : `<div class="hd"><h2>${t}</h2>${s ? `<em>${s}</em>` : ''}</div>`;
  const csv = what => bt('csv', what, ic('dl', 15) + 'CSV', 'btn');
  const rw = (a, b, c, s) => `<div class="rw"><span>${s ? sq(s) + ' ' : ''}${a}</span><b>${b}</b><em>${c}</em></div>`;
  const kt = (l, v, u, s, cls = '', x = '') =>
    `<section class="kt ${cls}"><span class="l">${l}</span><b class="v">${v}${u ? `<em> ${u}</em>` : ''}</b>${x}<span class="s">${s || ''}</span></section>`;
  const sel = (k, L, cur, lab) =>
    `<span class="selw"><select data-fa="set" data-k="${k}" aria-label="${esc(lab || 'Sort')}">${L.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>${ic('ch', 14)}</span>`;
  const emp = (t, act) => `<div class="emp">${t}${act ? `<br>${bt(act, '', 'Clear filters', 'btn')}` : ''}</div>`;
  const nt = t => `<div class="nt s12">${t}</div>`;
  const og = o => `<em class="og">${esc(o)}</em>`;
  const mcB = m => bt('mc', m.mc, esc(m.mc), 'mcb') + ' ' + og(m.org);
  /* the operator: name on the first line, a tap-to-call number under it where the sheet has a real one */
  const opName = m => m.opName || (m.opNum ? String(m.opNum) : '');
  const opT = m =>
    opName(m)
      ? `<span class="opn">${esc(opName(m))}</span>${m.opName && realTel(m.opNum) ? tel(m.opNum, esc(m.opNum), 'opt', m.opName) : ''}`
      : '<span class="noop">No operator</span>';
  const opS = m => (opName(m) ? esc(opName(m)) : 'No operator');
  const stN = s => (s === 'HR' ? 'Haryana' : s === 'PB' ? 'Punjab' : '');
  /* a call link, only where the sheet carries a real number */
  const tel = (num, inner, cls, who) =>
    realTel(num)
      ? `<a href="tel:${esc(String(num).replace(/[^\d+]/g, ''))}" data-stop="1" class="${cls}" aria-label="Call ${esc(who)}" data-tip="${esc(who)} · ${esc(String(num).trim())}">${inner}</a>`
      : '';
  const cbt = (who, num, lab, c = '') => tel(num, ic('ph', 15) + (lab == null ? 'Call' : lab), 'cb ' + c, who);
  const navA = (m, inner, cls, at = '') =>
    m.lat != null && m.lon != null
      ? `<a href="${esc(navHref({ lat: m.lat, lon: m.lon }))}" target="_blank" rel="noopener" data-stop="1" class="${cls}"${at ? ' ' + at : ''}>${inner}</a>`
      : '';
  const plan0 = (v, l) => (wPlanF(v, l) === '—' ? '<em>no plan</em>' : nf(v));
  /* ---- charts ---- */
  /* the phone layout also serves tablets and a phone on its side: a chart drawn for 390px gains the extra width, so its
     text keeps its size instead of growing with the card */
  const mw = w => w + (isPhone() && innerWidth > 480 ? innerWidth - 390 : 0);
  const nice = v => {
    const p = Math.pow(10, Math.floor(Math.log10(v || 1)));
    return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => k * p).find(x => x >= v * 0.999) || v;
  };
  function bars({ W, H, days, vals, r = 3, gap = 2.4, fs = 12.5, ax = 22, top = 18, lab = x => dt(x), tip, every, unit = 'ac' }) {
    if (!vals.some(v => v > 0))
      return `<p class="nob">${days.length ? `No acres from ${lab(days[0])} to ${lab(days[days.length - 1])}.` : 'No acres in these days.'}</p>`;
    const n = vals.length,
      m = nice(Math.max(1, ...vals)),
      bw = W / Math.max(1, n);
    gap = Math.min(gap, bw * 0.35);
    let o = '';
    every = every || Math.max(1, Math.ceil(n / (W > 600 ? 6 : 4)));
    for (const g of [m / 2, m]) {
      const y = top + (H - ax - top) * (1 - g / m);
      o += `<line x1="0" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" class="gl"/><text x="0" y="${(y - 4).toFixed(1)}" class="ax" font-size="${fs}">${nf(g)}${g === m ? ' ' + unit : ''}</text>`;
    }
    vals.forEach((v, i) => {
      const h = Math.max(1.5, ((H - ax - top) * v) / m);
      o += `<rect x="${(i * bw + gap / 2).toFixed(1)}" y="${(H - ax - h).toFixed(1)}" width="${(bw - gap).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(r, (bw - gap) / 2).toFixed(1)}" class="${i === n - 1 ? 'bl' : 'br'}"/><rect x="${(i * bw).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H - ax}" fill="transparent" data-tip="${esc(tip ? tip(i) : lab(days[i]) + ': ' + af(v) + ' ' + unit)}"/>`;
      if (i % every === 0 && (n - 1 - i) * bw > fs * 6.4)
        o += `<text x="${(i * bw).toFixed(1)}" y="${H - 5}" class="ax" font-size="${fs}">${lab(days[i])}</text>`;
    });
    if (n) o += `<text x="${W}" y="${H - 5}" text-anchor="end" class="ax on" font-size="${fs}">${lab(days[n - 1])}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="By day, latest ${esc(lab(days[n - 1] || ''))}: ${af(vals[n - 1])}" style="display:block">${o}</svg>`;
  }
  const spark = (v, days, w = 96, h = 24) => {
    v = v.slice(-14);
    const m = Math.max(...v, 1),
      b = w / v.length,
      ds = (days || []).slice(-14);
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Last 14 days" style="display:block"${ds.length ? ` data-tip="${esc(dt(ds[0]) + ' to ' + dt(ds[ds.length - 1]) + '\nbest day ' + af(Math.max(...v)) + ' ac')}"` : ''}>${v
      .map((x, i) => {
        const H = x ? Math.max(2, (x / m) * h) : 1;
        return `<rect x="${(i * b + 0.75).toFixed(1)}" y="${(h - H).toFixed(1)}" width="${(b - 1.5).toFixed(1)}" height="${H.toFixed(1)}" rx="1" class="${i === v.length - 1 ? 'bl' : 'br'}"/>`;
      })
      .join('')}</svg>`;
  };
  /* several lines on one time axis: S=[{v:[..],c,w,name}], x labels by index */
  function lines({ W, H, S, n, x0 = 0, lab, f = af, unit = '', fs = 12.5, max, mark }) {
    const ax = 22,
      top = 18,
      all = S.flatMap(s => s.v.filter(v => v != null)),
      m = max || nice(Math.max(1, ...all)),
      X = i => ((i - x0) * (W - 8)) / Math.max(1, n - x0) + 2,
      Y = v => top + (H - ax - top) * (1 - v / m);
    let o = '';
    for (const g of [m / 2, m])
      o += `<line x1="0" x2="${W}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}" class="gl"/><text x="0" y="${(Y(g) - 4).toFixed(1)}" class="ax" font-size="${fs}">${f(g)}${g === m && unit ? ' ' + unit : ''}</text>`;
    if (mark != null)
      o += `<line x1="${X(mark).toFixed(1)}" x2="${X(mark).toFixed(1)}" y1="${top}" y2="${H - ax}" stroke="#54665d" stroke-dasharray="3 4"/>`;
    S.forEach(s => {
      let p = '',
        up = 1;
      s.v.forEach((v, i) => {
        if (v == null || i < x0 || i > n) {
          up = 1;
          return;
        }
        p += (up ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1);
        up = 0;
      });
      o += `<path d="${p}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.2}" stroke-linejoin="round"${s.da ? ' stroke-dasharray="6 5"' : ''}/>`;
      let e = -1;
      s.v.forEach((v, i) => {
        if (v != null && i <= n) e = i;
      });
      if (s.dot && e >= 0) o += `<circle cx="${X(e).toFixed(1)}" cy="${Y(s.v[e]).toFixed(1)}" r="4.5" fill="${s.c}"/>`;
    });
    const step = Math.max(1, Math.ceil((n - x0) / (W > 600 ? 6 : 4)));
    for (let i = x0; i <= n; i += step)
      if (((n - i) * (W - 8)) / Math.max(1, n - x0) > fs * 6.8)
        o += `<text x="${X(i).toFixed(1)}" y="${H - 5}" class="ax" font-size="${fs}"${i === n ? ' text-anchor="end"' : ''}>${lab(i)}</text>`;
    o += `<text x="${W}" y="${H - 5}" text-anchor="end" class="ax on" font-size="${fs}">${lab(n)}</text>`;
    const bw = (W - 8) / Math.max(1, n - x0);
    for (let i = x0; i <= n; i++)
      o += `<rect x="${(X(i) - bw / 2).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H - ax}" fill="transparent" data-tip="${esc(
        lab(i) +
          '\n' +
          S.filter(s => s.v[i] != null)
            .map(s => s.name + ': ' + f(s.v[i]) + (unit ? ' ' + unit : ''))
            .join('\n'),
      )}"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(S.map(s => s.name).join(', '))}" style="display:block">${o}</svg>`;
  }
  const lgd = L => `<div class="tl">${L.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;
  /* ---- one list, two shapes: a table on a computer, cards on a phone ----
   node {l:level, r:row, key, act, open, kids:()=>nodes, more:label}; col {h,k,n,f:{level:fn},c:card label,w:1 full width} */
  function list({ cols, nodes, sort, sortAct, min, mline, nocut }) {
    if (!U.mob) {
      const row = (x, lv) => {
        if (x.h) return `<tr class="gh2"><td colspan="${cols.length}">${x.h}</td></tr>`;
        const t = `<tr class="${lv ? 'k' + Math.min(2, lv) : ''}${x.act ? ' cr' : ''}"${x.act ? ` data-fa="${x.act}" data-k="${esc(x.key)}" tabindex="0" aria-expanded="${!!x.open}"` : ''}>${cols
          .map((c, i) => {
            let h = c.f[x.l] ? c.f[x.l](x.r, x) : '';
            if (i === 0)
              h = `<div style="padding-left:${lv * 18}px">${x.act ? h.replace('<!--c-->', ic(x.open ? 'ch' : 'rt', 13)) : h.replace('<!--c-->', '')}</div>`;
            return `<td${c.n ? ' class="n"' : ''}>${h == null ? '' : h}</td>`;
          })
          .join('')}</tr>`;
        return (
          t +
          (x.open && x.kids
            ? x
                .kids()
                .map(k => row(k, lv + 1))
                .join('')
            : '')
        );
      };
      return `<div class="twrap"><table class="tt"${min ? ` style="min-width:${min}px"` : ''}><thead><tr>${cols.map(c => `<th${c.n ? ' class="n"' : ''}>${c.k && sortAct ? bt(sortAct, c.k, c.h + (sort === c.k ? ' ↓' : ''), 'ttb' + (sort === c.k ? ' on' : '')) : c.h}</th>`).join('')}</tr></thead><tbody>${nodes.map(x => row(x, 0)).join('')}</tbody></table></div>`;
    }
    const card = (x, lv) => {
      if (x.h) return `<div class="nt" style="padding:10px 0 2px">${x.h}</div>`;
      if (x.l === 'm' && mline) return mline(x.r);
      const cp = t => t[0].toUpperCase() + t.slice(1),
        Z = cols.slice(1).filter(c => c.c && c.f[x.l]),
        fig = Z.filter(c => !c.top)
          .sort((a, b) => (a.o || 50) - (b.o || 50))
          .map(c => {
            const h = c.f[x.l](x.r, x);
            return h === '' || h == null
              ? ''
              : `<div class="${c.w === 1 ? 'wd2' : c.w === 2 ? 'wd1' : ''}"><em class="cl0">${cp(typeof c.c === 'function' ? c.c(x.l) : c.c)}</em><div class="fv">${h}</div></div>`;
          })
          .join(''),
        tp = Z.filter(c => c.top)
          .map(c => c.f[x.l](x.r, x))
          .join('');
      return `<div class="${lv ? 'pin2' : 'pc'}"><div class="pct"><div>${cols[0].f[x.l](x.r, x).replace('<!--c-->', '')}</div>${tp ? `<div>${tp}</div>` : ''}</div><div class="fg">${fig}</div>${x.extra ? x.extra(x.r) : ''}${x.act ? bt(x.act, x.key, `${x.open ? 'Hide' : 'Show'} ${x.more || 'machines'} ${ic(x.open ? 'up' : 'ch', 15)}`, 'xp', `aria-expanded="${!!x.open}"`) : ''}${
        x.open && x.kids
          ? `<div>${x
              .kids()
              .map(k => card(k, lv + 1))
              .join('')}</div>`
          : ''
      }</div>`;
    };
    const cut = !nocut && nodes.length > 12 && !U.allC[U.view] ? 10 : nodes.length;
    return (
      nodes
        .slice(0, cut)
        .map(x => card(x, 0))
        .join('') + (cut < nodes.length ? bt('allc', U.view, 'Show all ' + nodes.length + ' ' + ic('ch', 15), 'xp') : '')
    );
  }
  const nameC = (t, s, o) =>
    `<span class="tn"><!--c--><b class="t1">${t}</b>${o ? ` <em>${o}</em>` : ''}</span>${s ? `<span class="tm" title="${s.replace(/<[^>]*>/g, '')}">${s}</span>` : ''}`;
  const mlineOf = (right, sub) => m =>
    bt('mc', m.mc, `<span><b>${esc(m.mc)}</b> ${og(m.org)}<em>${sub(m)}</em></span><span class="r">${right(m)}</span>${ic('rt', 15)}`, 'mlp');

  /* ---- pages ---- */
  const PG = {
    terr: ['Territories', 'Territories', 'daily'],
    ret: ['Retailers', 'Retailers', 'daily'],
    am: ['AMs', 'Area managers', 'daily'],
    fo: ['FOs', 'Field officers', 'daily'],
    map: ['Map', 'Map', 'daily'],
    mc: ['Machines', 'Machines', 'daily'],
    focus: ['Where to focus', 'Where to focus', 'focus'],
    imp: ['How to improve', 'How to improve', 'imp'],
    top: ['Top 10', 'Top 10 machines', 'perf'],
    tgt: ['Acre target', 'Acre target', 'perf'],
    drive: ['500 Drive', '500 Drive', 'perf'],
    bd: ['Breakdowns', 'Breakdowns', 'perf'],
    dry: ['Dry run', 'Dry run', 'perf'],
    cum: ['Cumulative', 'Cumulative acres', 'sea'],
    sim: ['Simulator', 'Season simulator', 'sea'],
  };
  const GR = {
    daily: ['Daily', ['terr', 'ret', 'am', 'fo', 'map', 'mc']],
    perf: ['Performance', ['top', 'tgt', 'drive', 'bd', 'dry']],
    sea: ['Season', ['cum', 'sim']],
  };
  const OWN = { dry: 1, cum: 1, sim: 1 };
  /* ---- filters: one pick holds on every page ---- */
  const isRet = () => U.view === 'ret';
  const AG = () => (isRet() ? wplanAgg() : wterrAgg(U.view === 'bd' || U.view === 'mc' || U.view === 'imp' ? { noQ: true } : undefined));
  function flts(A) {
    const all = t => [['', 'All ' + t]],
      mk = (k, l, opts, cur, allT) => ({
        k,
        l,
        opts,
        cur,
        set: cur !== '',
        val: cur === '' ? allT : (opts.find(o => o[0] === cur) || [cur, cur])[1],
      });
    const L = [
      { k: 'day', l: 'Day', set: !isY(), val: isY() ? 'Yesterday, ' + dD() : dD() },
      {
        k: 'dep',
        l: 'Machines',
        opts: [
          ['dep', 'Deployed'],
          ['all', 'All machines'],
        ],
        cur: state.wDep === 'all' ? 'all' : 'dep',
        set: state.wDep === 'all',
        val: state.wDep === 'all' ? 'All machines' : 'Deployed',
      },
      mk(
        'st',
        'State',
        [
          ['', 'North · HR + PB'],
          ['HR', 'Haryana'],
          ['PB', 'Punjab'],
        ],
        A.st || '',
        'North · HR + PB',
      ),
      {
        k: 'org',
        l: 'Company',
        opts: isRet() ? W_ORGS.slice(0, 3) : wOrgOpts(),
        cur: A.org,
        set: A.org !== 'ALL',
        val: (W_ORGS.find(o => o[0] === A.org) || W_ORGS[0])[1],
      },
      mk('sh', 'State head', all('state heads').concat(A.shs.map(x => [x, x])), A.sh || '', 'All state heads'),
      mk('terr', 'Territory', all('territories').concat(A.terrs.map(x => [x, x])), A.terr || '', 'All territories'),
      mk('tm', 'TM', all('TMs').concat(A.tms.map(x => [x, x])), A.tm || '', 'All TMs'),
    ];
    if (isRet()) L.push(mk('fo', 'FO', all('FOs').concat(A.fos.map(x => [x, x])), A.fo || '', 'All FOs'));
    L.push(mk('am', 'AM', all('AMs').concat(A.ams.map(x => [x, x])), A.am || '', 'All AMs'));
    if (isRet()) L.push(mk('ci', 'CI', all('CIs').concat(A.cis.map(x => [x, x])), A.ci || '', 'All CIs'));
    return L;
  }
  const FK = {
      st: ['wtSt', 'wpSt'],
      org: ['wtOrg', 'wpOrg'],
      sh: ['wSh'],
      terr: ['wtTerr', 'wpTerr'],
      tm: ['wtTm', 'wpTm'],
      am: ['wtAm', 'wpAm'],
      fo: ['wpFo'],
      ci: ['wpCi'],
    },
    FO = ['st', 'org', 'sh', 'terr', 'tm', 'fo', 'am', 'ci'];
  function setF(k, v) {
    if (k === 'dep') {
      state.wDep = v;
      return;
    }
    if (k === 'day') {
      state.wDay = v && v !== WRET.ydayCal ? v : '';
      return;
    }
    FK[k].forEach(s => (state[s] = v));
    const i = FO.indexOf(k);
    if (i < 4) FO.slice(Math.max(i + 1, 2)).forEach(q => FK[q].forEach(s => (state[s] = '')));
    else FO.slice(i + 1).forEach(q => FK[q].forEach(s => (state[s] = '')));
  }
  function clrF() {
    state.wDay = '';
    state.wDep = 'dep';
    FO.forEach(k => FK[k].forEach(s => (state[s] = k === 'org' ? 'ALL' : '')));
    state.wtQ = state.wpQ = state.wmcQ = '';
  }
  const QK = () => (U.view === 'ret' ? 'wpQ' : U.view === 'mc' ? 'wmcQ' : U.view === 'dry' ? 'wdrQ' : 'wtQ');
  const QP = () =>
    ({
      ret: 'Search retailer, FO, machine, village',
      am: 'Search AM, CI, machine, territory',
      fo: 'Search TM, FO, machine, retailer',
      mc: 'Search machine, retailer, person, ticket',
      bd: 'Search machine, technician, ticket',
      dry: 'Search machine, territory, programme',
    })[U.view] || 'Search territory, TM, machine, person';
  function calend() {
    const lo = WRET.log.firstDate,
      hi = WRET.ydayCal;
    U.cal = U.cal || WRET.yday.slice(0, 7);
    const [y, m] = U.cal.split('-').map(Number),
      f = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(),
      n = new Date(Date.UTC(y, m, 0)).getUTCDate(),
      pad = (f + 6) % 7,
      p2 = x => String(x).padStart(2, '0'),
      pv = m === 1 ? `${y - 1}-12` : `${y}-${p2(m - 1)}`,
      nx = m === 12 ? `${y + 1}-01` : `${y}-${p2(m + 1)}`;
    return `<div class="cal">${bt('flt', 'day|', (isY() ? ic('ok', 16) : '') + '<span>Yesterday</span><em>' + dt(hi) + '</em>', 'op' + (isY() ? ' on' : ''))}<div class="calh">${bt('cal', pv, ic('lt', 18), '', `aria-label="Month before"${pv < lo.slice(0, 7) ? ' disabled' : ''}`)}<span>${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}</span>${bt('cal', nx, ic('rt', 18), '', `aria-label="Month after"${nx > hi.slice(0, 7) ? ' disabled' : ''}`)}</div><div class="calg">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<em>${d}</em>`).join('')}${'<i></i>'.repeat(pad)}${Array.from(
      { length: n },
      (_, i) => {
        const d = `${y}-${p2(m)}-${p2(i + 1)}`;
        return bt('flt', 'day|' + d, i + 1, d === WRET.yday ? 'on' : '', d < lo || d > hi ? 'disabled' : '');
      },
    ).join('')}</div></div>`;
  }
  const optL = f =>
    f.k === 'day'
      ? calend()
      : f.opts
          .map(([v, t]) =>
            bt(
              'flt',
              f.k + '|' + v,
              `<span>${esc(t)}</span>${v === f.cur ? ic('ok', 16) : ''}`,
              'op' + (v === f.cur ? ' on' : ''),
              `role="option" aria-selected="${v === f.cur}"`,
            ),
          )
          .join('');
  function filterBar(A) {
    const L = flts(A),
      n = L.filter(f => f.set).length;
    return `<div class="fb">${L.map((f, i) => `<div>${bt('menu', 'f' + f.k, `<span><em>${f.l}</em>${esc(f.val)}</span>${ic(f.k === 'day' ? 'cal' : 'ch', 15)}`, 'fbt' + (f.set ? ' set' : ''), `aria-expanded="${U.menu === 'f' + f.k}" aria-haspopup="listbox"`)}${U.menu === 'f' + f.k ? `<div class="pop${i > L.length - 3 ? ' rt' : ''}" role="listbox" aria-label="${f.l}">${optL(f)}</div>` : ''}</div>`).join('')}${n || state[QK()] ? bt('clear', '', ic('x', 15) + 'Clear', 'clr') : ''}</div>`;
  }
  const srch = () =>
    `<span class="srch">${ic('sr', 16)}<input type="search" data-q="${QK()}" value="${esc(state[QK()] || '')}" placeholder="${QP()}" aria-label="${QP()}" autocomplete="off">${state[QK()] ? bt('qx', '', ic('x', 14), '', 'aria-label="Clear the search"') : ''}</span>`;
  /* ---- live / updating / not answering / offline ---- */
  const LV = {
    live: () => ['Live', at(), '#4fe39f'],
    load: () => ['Loading', '', '#ffb066'],
    fail: () => ['Sheet not answering', '', '#ff8d7a'],
    upd: () => ['Updating', 'showing ' + (at() || 'an earlier copy'), '#ffb066'],
    err: () => [U.mob ? 'Not answering' : 'Sheet not answering', 'data as of ' + at(), '#ff8d7a'],
    off: () => ['Offline', 'data as of ' + at(), '#b5d1c4'],
  };
  // two parts, so a narrow desktop header sets them on two short lines and stays one row (.lvt)
  const stamp = () => {
    const [t, d, c] = state.refreshing && WRET.loaded ? ['Checking the sheet', '', '#ffb066'] : LV[conn()]();
    return `<i style="background:${c}"></i><span class="lvt${t === 'Live' ? '' : ' lvw'}"><span>${esc(t)}</span>${d ? `<s> · </s><span>${esc(d)}</span>` : ''}</span>`;
  };
  const banner = () =>
    conn() === 'upd'
      ? `<div class="bnr up" role="status">${ic('rf', 18)}<span><b>Getting fresh data.</b> This is the copy from ${esc(at() || 'earlier')}. It changes by itself when the sheet answers.</span></div>`
      : conn() === 'err'
        ? `<div class="bnr er" role="alert">${ic('bd', 18)}<span><b>The sheet is not answering.</b> You are seeing the copy from ${esc(at())}. Google can be slow just after the sheet is edited.</span><span class="sp"></span>${ba('refresh', 'Try again', 'btn')}</div>`
        : conn() === 'off'
          ? `<div class="bnr of" role="status">${ic('off', 18)}<span><b>You are offline.</b> Data as of ${esc(at())}. Filters and pages still work; it updates when you are back online.</span></div>`
          : WRET.bayerErr && (state.wtOrg === 'ALL3' || state.wtOrg === 'BAYER' || ['cum', 'sim', 'imp'].includes(U.view))
            ? `<div class="bnr er" role="status">${ic('bd', 18)}<span><b>Bayer’s sheet did not load.</b> Its machines are missing from these figures.</span><span class="sp"></span>${ba('refresh', 'Try again', 'btn')}</div>`
            : '';
  const skel = (what = 'today’s sheet', n = secs()) => {
    const s = (h, w = '100%', r = 10) => `<div class="sk" style="height:${h}px;width:${w};border-radius:${r}px"></div>`,
      b = (n, h, o = '') =>
        `<section class="pn s${n} gap10" style="align-content:start;min-height:${h}px${o}">${s(16, '38%')}${s(U.mob ? 46 : 58, '52%', 14)}${s(h - 140)}</section>`;
    return `<div class="nt" role="status" style="font-size:15px;padding:0 6px 14px"><b>Loading ${what}.</b>${n != null ? ` ${pl(n, 'second')} so far.` : ''} ${n > 15 ? 'Google can be slow just after the sheet is edited.' : 'The first load can take up to 20 seconds.'}</div><div class="gr">${b(7, 330)}${b(5, 330)}${b(6, 260)}${b(6, 260)}${b(12, 380)}</div>`;
  };
  /* nothing to show at all: the load failed and this device has no earlier copy */
  const failed = (what, act) =>
    `<section class="pn"><div class="emp"><b style="font-size:18px;color:var(--tx)">${what} did not load.</b><br>Google can be slow just after the sheet is edited. Try again in a minute.<br>${ba(act, 'Try again', 'btn')}</div></section>`;
  /* ---- the shell ---- */
  // how long the load took is on the page, so a slow one can be reported from any screen
  const foot = () => {
    const t = live.wLoadTxt();
    return `<footer class="ftr">${esc(live.FOOTNOTE)}${t ? '<br>' + esc(t[0].toUpperCase() + t.slice(1)) : ''}</footer>`;
  };
  function shellD(body, A) {
    const v = U.view,
      g = PG[v][2],
      v0 = (k, t, i) => bt('go', k, ic(i, 17) + t + '<i class="new">New</i>', v === k ? 'on' : '', v === k ? 'aria-current="page"' : '');
    const mn = k =>
      `<span>${bt('menu', 'g' + k, GR[k][0] + ic('ch', 15), g === k ? 'on' : '', `aria-expanded="${U.menu === 'g' + k}"`)}${U.menu === 'g' + k ? `<div class="pop">${GR[k][1].map(p => bt('go', p, ic(p, 18) + `<span>${PG[p][1]}</span>` + (p === v ? ic('ok', 16) : ''), 'op' + (p === v ? ' on' : ''))).join('')}</div>` : ''}</span>`;
    const head = `<header class="hb0"><div class="hb1"><div class="lgo"><i>UPL</i><span>Ops Console<br><em style="font-size:13px;font-weight:400">Wheat North</em></span></div><nav class="g1" aria-label="Sections">${bt('go', U.last.daily, 'Daily', g === 'daily' ? 'on' : '')}${v0('focus', 'Where to focus', 'focus')}${v0('imp', 'How to improve', 'imp')}${mn('perf')}${mn('sea')}</nav><span class="sp"></span>${ba('refresh', stamp() + ' ' + ic('rf', 15), 'lv0' + (state.refreshing ? ' spin' : ''), `title="Check the sheet again${live.wLoadTxt() ? '. Last load: ' + esc(live.wLoadTxt()) : ''}"`)}<span style="position:relative">${bt('menu', 'acc', ic('fo', 18), 'xb sm', `aria-label="Menu" aria-expanded="${U.menu === 'acc'}"`)}${U.menu === 'acc' ? `<div class="pop rt">${ba('device', ic('all', 18) + '<span>Phone view</span>', 'op')}${ba('logout', ic('out', 18) + '<span>Log out</span>', 'op')}</div>` : ''}</span></div></header>`;
    const tools = `<span class="sp"></span>${v === 'cum' || v === 'sim' || v === 'imp' ? '' : srch()}${v === 'sim' || v === 'cum' ? '' : csv(v)}`;
    const row2 = GR[g]
      ? `<nav class="g2" aria-label="${GR[g][0]} pages">${GR[g][1].map(k => bt('go', k, ic(k, 17) + PG[k][0], 'pl' + (k === v ? ' on' : ''), k === v ? 'aria-current="page"' : '')).join('')}${tools}</nav><h1 class="vh">${PG[v][1]}</h1>`
      : `<div style="padding:20px 28px 0;display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap"><div><h1 style="font-size:28px;line-height:1.15;letter-spacing:-.02em">${PG[v][1]}</h1><em>${v === 'focus' ? 'Where to push today: the machines that stopped, and what each could bring back' : 'What would close the gap to last season, biggest first'}</em></div>${tools}</div>`;
    return `<div class="x dsk" data-scroll="dmain:${state.view}">${head}${row2}<main class="mn">${!A || OWN[v] ? '' : filterBar(A)}${banner()}${body}</main>${foot()}</div>${over(A)}`;
  }
  const BAR = [
    ['terr', 'Territories', 'terr'],
    ['mc', 'Machines', 'mc'],
    ['focus', 'Focus', 'focus'],
    ['imp', 'Improve', 'imp'],
    ['more', 'All pages', 'all'],
  ];
  function shellM(body, A) {
    const v = U.view,
      L = OWN[v] || !A ? [] : flts(A),
      n = L.filter(f => f.set).length;
    return `<div class="x mob" data-scroll="main:${state.view}"><header class="phd"><span style="flex:1;min-width:0"><h1>${PG[v][1]}</h1><span class="lv0" role="status">${stamp()}</span></span>${v === 'cum' || v === 'sim' || v === 'imp' ? '' : bt('stog', '', ic('sr', 20), 'ib', 'aria-label="Search"')}${ba('refresh', ic('rf', 20), 'ib' + (state.refreshing ? ' spin' : ''), 'aria-label="Refresh"')}</header>${(U.sr || v === 'mc' || state[QK()]) && v !== 'cum' && v !== 'sim' && v !== 'imp' ? `<div class="phs">${srch()}</div>` : ''}
 ${L.length ? `<div class="pfl">${bt('sheet', 'all', ic('fil', 17) + 'Filters' + (n ? ` <span class="cnt">${n}</span>` : ''), 'f1')}${L.map(f => bt('sheet', 'f' + f.k, (f.set || f.k === 'day' || f.k === 'dep' || f.k === 'st' || f.k === 'org' ? esc(f.val) : f.l) + ic('ch', 14), f.set ? 'set' : '')).join('')}</div>` : ''}
 <main class="mn">${live.install()}${banner()}${body}</main>${foot()}<nav class="bnav" aria-label="Pages">${BAR.map(([k, t, i]) => {
   const on = k === v || (k === 'more' && !BAR.some(b => b[0] === v));
   return bt(
     k === 'more' ? 'sheet' : 'go',
     k === 'more' ? 'pages' : k,
     `<span class="ic">${ic(i, 20)}</span>${t}`,
     on ? 'on' : '',
     on ? 'aria-current="page"' : '',
   );
 }).join('')}</nav></div>${over(A)}`;
  }
  /* ---- what lies over the page ---- */
  const shWrap = (t, b, f) =>
    `<div class="ov" data-fa="close"></div><div class="sh" role="dialog" aria-modal="true" aria-label="${esc(t)}" data-sheetpanel="sheetclose"><div class="shh" data-drag="1"><b>${t}</b>${bt('close', '', ic('x', 20), 'xb', 'aria-label="Close"')}</div><div class="shb">${b}</div>${f ? `<div class="shf">${f}</div>` : ''}</div>`;
  const fldS = f =>
    f.k === 'day'
      ? `<div class="fl"><label>Day</label><div style="display:grid;grid-template-columns:auto 1fr;gap:8px">${bt('flt', 'day|', 'Yesterday', 'cb yb' + (isY() ? '' : ' lt'))}${dtI(`data-fa="date" min="${WRET.log.firstDate}" max="${WRET.ydayCal}" aria-label="Pick a day"`, WRET.yday, '100%')}</div></div>`
      : f.k === 'dep' || f.k === 'st'
        ? `<div class="fl"><span class="lb">${f.l}</span><span class="seg">${f.opts.map(([v, t]) => bt('flt', f.k + '|' + v, t.replace('North · ', '').replace('All machines', 'All'), v === f.cur ? 'on' : '', `aria-pressed="${v === f.cur}"`)).join('')}</span></div>`
        : `<div class="fl"><label>${f.l}<select data-fa="fsel" data-k="${f.k}" style="margin-top:6px">${f.opts.map(([v, t]) => `<option value="${esc(v)}"${v === f.cur ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>`;
  const SORTS = {
    terr: ['wtSort', () => WT_SORTS, 'Sort territories by'],
    ret: ['wpSort', () => WP_SORTS, 'Sort retailers by'],
    am: ['wamSort', () => WAM_SORTS, 'Sort AMs by'],
    fo: ['wfoSort', () => WFO_SORTS, 'Sort TMs by'],
    mc: ['wmcSort', () => WMC_SORTS, 'Sort machines by'],
    tgt: ['w250Sort', () => W250_SORTS, 'Sort machines by'],
    bd: ['wbdSort', () => WBD_SORTS, 'Sort technicians by'],
  };
  const cntIn = A => pl(U.view === 'mc' || U.view === 'tgt' ? (U.cnt ?? A.n) : isRet() ? (A.nMc ?? A.n) : A.n, 'machine');
  function over(A) {
    let o = '';
    const v = U.view;
    if (U.sheet === 'pages')
      o = shWrap(
        'All pages',
        [
          ['Daily', GR.daily[1]],
          ['Focus', ['focus', 'imp']],
          ['Performance', GR.perf[1]],
          ['Season', GR.sea[1]],
        ]
          .map(
            ([t, L]) =>
              `<div><div class="lb" style="font-weight:600;font-size:13.5px;margin-bottom:7px">${t}</div><div class="ap">${L.map(k => bt('go', k, ic(k, 20) + `<span>${PG[k][1]}</span>` + (t === 'Focus' ? '<i class="new">New</i>' : ''), k === v ? 'on' : '')).join('')}</div></div>`,
          )
          .join('') + `<div class="ap">${ba('logout', ic('out', 20) + '<span>Log out</span>')}</div>`,
      );
    else if (U.sheet === 'all') {
      const L = flts(A),
        s = SORTS[v];
      o = shWrap(
        'Filters',
        L.map(fldS).join('') +
          (s
            ? `<div class="fl"><label>${s[2]}<select data-fa="set" data-k="${s[0]}" style="margin-top:6px">${s[1]()
                .map(([k, t]) => `<option value="${k}"${state[s[0]] === k ? ' selected' : ''}>${t}</option>`)
                .join('')}</select></label></div>`
            : '') +
          csv(v),
        bt('clear', '', 'Clear') + bt('close', '', 'Show ' + cntIn(A), 'p'),
      );
    } else if (U.sheet && U.sheet[0] === 'f') {
      const f = flts(A).find(x => 'f' + x.k === U.sheet);
      if (f)
        o = shWrap(
          f.l,
          f.k === 'day'
            ? `<div class="pn" style="display:grid;justify-items:center">${calend()}</div>`
            : `<div class="pn" style="padding:6px">${f.opts.map(([q, t]) => bt('flt', f.k + '|' + q, `<span>${esc(t)}</span>${q === f.cur ? ic('ok', 18) : ''}`, 'op big' + (q === f.cur ? ' on' : ''))).join('')}</div>`,
        );
    }
    if (U.mc) o += panel(U.mc);
    return `<div class="x ovr ${U.mob ? 'mob' : 'dsk'}">${o}${U.toast ? `<div class="toast" role="status">${esc(U.toast)}</div>` : ''}<div class="tip" hidden></div></div>`;
  }
  /* ---- Territories: the base page ---- */
  const NRC = { maint: 'r', maintNow: 'r', repaired: 'p', noop: 'a', ping: 'b', other: 'g' },
    AGL = { a1: 'Down 1–2 days', a3: 'Down 3–7 days', a8: 'Down 8+ days', unk: 'Age not known' };
  const pingNote = () => (pingTo() ? 'Ping feed stopped on ' + dt(pingTo()) : 'No ping on the sheet');
  function nrCard(A, key, s = 6) {
    const c = A.nr[key],
      P = W_NR[key],
      mk = W_MAINT[key],
      row = (k, l, n, of, sub, co) =>
        bt(
          'nr',
          key + ':' + k,
          `${sub ? '<i></i>' : sq(co)}<span>${l}</span><b>${nf(n)}</b><em>${of ? Math.round((100 * n) / of) : 0}%</em><i class="go">${ic('rt', 13)}</i>`,
          'nrb' + (sub ? ' sub' : ''),
          n ? '' : 'disabled',
        );
    const R = P.map(
      ([k, l]) =>
        row(k, l, c[k] || 0, c.n, 0, NRC[k]) +
        (k === mk
          ? W_AGE.filter(([a]) => a !== 'unk' || c[mk + ':unk'])
              .map(([a]) => row(mk + ':' + a, AGL[a], c[mk + ':' + a] || 0, c[mk] || 0, 1))
              .join('')
          : ''),
    ).join('');
    return pn(
      s,
      hd(
        key === 'idle' ? 'Didn’t run ' + dW() : 'Didn’t run till ' + (isY() ? 'now' : dD()),
        key === 'idle' ? 'no IoT acres on ' + dD() : `no IoT acres from ${dt(A.days[0])} to ${dD()}`,
      ) +
        `<div style="display:flex;gap:22px;align-items:center;${U.mob ? 'flex-direction:column;align-items:stretch;gap:10px' : ''}">${
          U.mob
            ? `<div style="display:flex;align-items:center;gap:16px">${donut(
                P.map(([k]) => [c[k] || 0, NRC[k]]),
                c.n,
                'of ' + nf(A.n),
                124,
              )}${c.n ? bt('nr', key, 'See all ' + nf(c.n) + ' machines ' + ic('rt', 14), 'btn') : '<em>Every machine here has run.</em>'}</div>`
            : bt(
                'nr',
                key,
                donut(
                  P.map(([k]) => [c[k] || 0, NRC[k]]),
                  c.n,
                  'of ' + nf(A.n),
                ),
                '',
                'aria-label="See these machines"',
              )
        }<div style="flex:1;min-width:0">${R}</div></div>`,
    );
  }
  function strip(A, o = {}) {
    const past = !isY(),
      md = (A.mcs || []).reduce((n, m) => n + A.days.reduce((k, d) => k + ((m.days[d] || 0) > 0 ? 1 : 0), 0), 0),
      pm = A.ranAll ? A.acAll / A.ranAll : null,
      pd = md ? A.acAll / md : null,
      P = (a, b) => (b > 0 ? (100 * a) / b : null),
      hasB = A.nBayer > 0,
      hasU = A.n > A.nBayer,
      noPlan = !(A.plan > 0);
    const rng = `Total, ${dt(A.days[0])} to ${dD()}`,
      big = pn(
        7,
        `<div style="display:flex;align-items:flex-end;gap:14px"><div><em>Acres sprayed on ${dD()}</em><div class="hu">${af(A.acY)}</div></div><span class="sp"></span><div style="text-align:right"><em>${U.mob ? 'Total' : rng}</em><div class="hu" style="font-size:${U.mob ? 28 : 38}px">${af(A.acAll)}</div></div></div><div style="height:${U.mob ? 8 : 14}px"></div>${bars(U.mob ? { W: mw(334), H: 150, days: A.days, vals: A.tot, gap: 1.4 } : { W: 740, H: 236, days: A.days, vals: A.tot, r: 4, gap: 3, fs: 13 })}`,
        'or r2',
      );
    const pw = P(A.worked, A.n),
      wk = pn(
        5,
        `<div class="kb">${ring(pw, '#4fe39f', U.mob ? 72 : 84, '#1f5a45')}<div><span>Worked</span><b class="n" style="font-size:${U.mob ? 38 : 46}px">${nf(A.worked)}<em> of ${nf(A.n)}${U.mob ? '' : state.wDep === 'all' ? ' machines' : ' deployed'}</em></b><em>${pf(pw)} of machines</em></div></div>`,
        'dg mid',
      );
    const R = [
      ['Ran on IoT acres', A.workedIot, A.n, '#2f6fd0', 'b', pf(P(A.workedIot, A.n)) + ' of machines'],
      ['Territories sprayed', A.nSprayedY, A.nNamed, '#128a55', 't', pf(P(A.nSprayedY, A.nNamed))],
      ['Operators mapped' + (past ? ' today' : ''), A.op, A.n, '#128a55', 't', pf(P(A.op, A.n))],
    ].concat(
      past
        ? []
        : [
            pingDead()
              ? ['Pinged since ' + dD(), A.pinged, null, '', '', pingNote()]
              : ['Pinged since ' + dD(), A.pinged, A.n, '#2f6fd0', 'b', pf(P(A.pinged, A.n))],
          ],
    );
    const four = U.mob
      ? `<div class="k2">${R.map(([l, a, b, c, k, s]) => `<section class="pn"><span style="font-size:13.5px">${l}</span><div class="kb"><b class="n">${nf(a)}<em>${b != null ? ' of ' + nf(b) : ''}</em></b></div>${b != null ? mt(P(a, b), k) : ''}<em style="font-size:13px${b == null ? ';color:#8a4a00' : ''}">${s}</em></section>`).join('')}</div>`
      : pn(
          5,
          `<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px 16px">${R.map(([l, a, b, c, k, s]) => `<div class="kb" style="gap:12px">${b == null ? dash(52) : ring(P(a, b), c, 52)}<div><span style="font-size:13.5px">${l}</span><b class="n" style="font-size:27px">${nf(a)}<em>${b != null ? ' of ' + nf(b) : ''}</em></b><em style="font-size:13px;line-height:1.25;display:block${b == null ? ';color:#8a4a00' : ''}">${s}</em></div></div>`).join('')}</div>`,
        );
    const ph =
      noPlan && hasB
        ? '<b class="n" style="font-size:24px">No plan</b><em>Bayer’s sheet has none</em>'
        : `<b class="n">${pf(A.pct)}</b><em>of ${nf(A.plan)} ac${hasB ? ' · UPL + SWAL only' : ''}</em>`;
    const beh = pn(
      7,
      `${hd('Behind the acres')}<div class="two"><div><div class="rw"><span></span><em>${dD()}</em><em>Total</em></div>${rw('IoT tagged acres', af(A.itY), af(A.itT))}${rw('Share of acres sprayed', pf(P(A.itY, A.acY)), pf(P(A.itT, A.acAll)))}${mt(P(A.itY, A.acY), 'b')}<div style="height:8px"></div>${rw('IoT acres, to compare', af(A.iotY), af(A.ioT))}</div><div><div class="kb">${noPlan ? dash(72) : ring(A.pct, '#e8690b', 72)}<div><span>Against plan</span>${ph}</div></div><div style="height:8px"></div><div class="rw" style="grid-template-columns:1fr auto"><span>Per machine <em>÷ ${nf(A.ranAll)} that ran</em></span><b>${pm == null ? '—' : d1(pm).replace(/\.0$/, '') + ' ac'}</b></div><div class="rw" style="grid-template-columns:1fr auto"><span>A day <em>÷ ${nf(md)} machine-days</em></span><b>${pd == null ? '—' : d1(pd) + ' ac'}</b></div></div></div>`,
      'lo',
    );
    const pr = [
      ['Spruce', 'sp', 'v', hasU],
      ['Feego', 'fe', 'g', hasU],
      ['Feego Edge', 'fx', 'v2', hasU],
      ['Momiji', 'mo', 'b', hasB],
      ['Matenomore', 'mt', 't', hasB],
    ].filter(x => x[3]);
    const sc = pn(
      5,
      `${hd('Scanned acres')}<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:10px"><b class="nn" style="color:var(--v)">${af(A.scY)}</b><span style="text-align:right"><em>Total</em><b style="font-size:24px;display:block;line-height:1.1">${af(A.scT)}</b></span></div>${
        stk(
          pr.map(([, k, c]) => [A[k + 'Y'], c]),
          12,
        ) || ''
      }<div class="rw"><span></span><em>${dD()}</em><em>Total</em></div>${rw('Scan % of sprayed', pf(P(A.scY, A.acY)), pf(P(A.scT, A.acAll)))}${pr.map(([l, k, c]) => rw(l, af(A[k + 'Y']), af(A[k + 'T']), c)).join('')}`,
    );
    return big + wk + four + (o.lite ? '' : nrCard(A, 'idle') + nrCard(A, 'never')) + beh + sc + (o.lite ? '' : nrBy(A) + noIot(A));
  }
  /* chips for "didn't run": the kind, then reasons (several at once), then how long in maintenance */
  function drChips(f, cur, counts, kinds, pre = '') {
    const [g, b, a] = cur.split(':'),
      subs = new Set((b || '').split(',').filter(Boolean)),
      ages = new Set((a || '').split(',').filter(Boolean)),
      mk = W_MAINT[g],
      lab = t => (U.mob ? (t && t !== 'Show' ? `<span style="font-size:13px;color:var(--mu)">${t}</span>` : '') : `<span class="cl">${t}</span>`);
    return (
      `<div class="crow${U.mob ? ' sc' : ''}">${pre ? lab(pre) : ''}${kinds.map(([k, t]) => chip('dr', f + '|show|' + k, t, g === k, counts[k])).join('')}</div>` +
      (W_NR[g]
        ? `<div class="crow${U.mob ? ' sc' : ''}">${pre ? lab('') : ''}${bt('dr', f + '|show|' + g, 'All reasons', 'chip' + (subs.size ? '' : ' on2'))}${W_NR[g].map(([k, l]) => chip('dr', f + '|sub|' + g + ':' + k, l, subs.has(k), counts[g + ':' + k], NRC[k])).join('')}</div>`
        : '') +
      (mk && subs.has(mk)
        ? `<div class="crow${U.mob ? ' sc' : ''}">${pre ? lab('') : ''}<span style="font-size:13px;color:var(--mu)">Down for</span>${bt('dr', f + '|age|' + g + ':' + mk, 'Any time', 'chip' + (ages.size ? '' : ' on2'))}${W_AGE.filter(
            ([k]) => k !== 'unk' || counts[g + ':' + mk + ':unk'],
          )
            .map(([k, l]) => chip('dr', f + '|age|' + g + ':' + mk + ':' + k, l, ages.has(k), counts[g + ':' + mk + ':' + k]))
            .join('')}</div>`
        : '')
    );
  }
  function drSet(f, kind, k) {
    const cur = state[f] || 'idle',
      [g, b, a] = cur.split(':');
    if (kind === 'show') {
      state[f] = k;
      return;
    }
    const [g2, x, y] = k.split(':');
    if (kind === 'sub') {
      let s = g === g2 ? (b || '').split(',').filter(Boolean) : [];
      s = s.includes(x) ? s.filter(q => q !== x) : [...s, x];
      if (s.length === W_NR[g2].length) s = [];
      state[f] = g2 + (s.length ? ':' + s.join(',') : '') + (a && s.includes(W_MAINT[g2]) ? ':' + a : '');
      return;
    }
    let s = (a || '').split(',').filter(Boolean);
    if (!y) s = [];
    else s = s.includes(y) ? s.filter(q => q !== y) : [...s, y];
    state[f] = g + ':' + b + (s.length ? ':' + s.join(',') : '');
  }
  const reasonT = (m, g) => {
    const r = g === 'idle' ? wNrDay(m) : wNrSeason(m),
      mk = W_MAINT[g],
      n = r === mk ? wMaintDays(m, g === 'never') : null;
    return [NRC[r], (W_NR[g].find(([k]) => k === r) || [, 'Ran'])[1] + (n ? `, ${n} d` : '')];
  };
  const mcLn = (m, g, ci) => {
    const [c, t] = reasonT(m, g),
      l = wmcLast(m),
      sub = `${opS(m)} · ${ci ? esc(m.territory) : m.co ? 'CI ' + esc(m.co) : 'no CI'} · ${l ? 'last ran ' + dt(l) : 'not run this season'}`;
    return U.mob
      ? bt(
          'mc',
          m.mc,
          `${sq(c)}<span><b>${esc(m.mc)}</b> ${og(m.org)}<em>${t} · ${sub}</em></span><span class="r"><b>${af(m.iotAll)}</b><em>ac season</em></span>`,
          'mlp',
        )
      : bt(
          'mc',
          m.mc,
          `${sq(c)}<span><b>${esc(m.mc)}</b> ${og(m.org)}</span><span>${t}</span><em>${sub}</em><span><b>${af(m.iotAll)}</b> <em>ac season</em></span>${ic('rt', 14)}`,
          'ml',
        );
  };
  function nrBy(A) {
    if (!(A.nr.idle.n || A.nr.never.n)) return '';
    state.wnrF = wmcKeyOk(state.wnrF) && /^(idle|never)/.test(state.wnrF || '') ? state.wnrF : 'idle';
    state.wnrBy = state.wnrBy || 'terr';
    const Z = wNrByAgg(A),
      ci = Z.by === 'ci',
      mx = Math.max(1, ...Z.rows.map(r => r.n)),
      lim = state.wnrAll ? Z.rows : Z.rows.slice(0, 10),
      nG = Z.rows.filter(r => !r.none).length;
    const row = g => {
      const op = state.wnrOpen === g.key,
        sub = ci ? (g.none ? 'machines with no operator have no CI' : [...g.terrs].join(', ')) : g.none ? 'not on the sheet' : stN([...g.sts][0]);
      return `<div class="nbw"><div style="display:flex;align-items:center;gap:8px">${bt(
        'nrx',
        g.key,
        `<div class="nbn"><b>${esc(g.none && ci ? 'No CI' : g.name)}</b><em>${esc(sub)}</em></div><div class="nbx"><b>${nf(g.n)}</b> of ${nf(g.all)}<em>${Math.round(g.pct)}%</em></div><div class="nbb"><div style="width:${((100 * g.n) / mx).toFixed(0)}%">${stk(
          Z.parts.map(([k]) => [g.c[k] || 0, NRC[k]]),
          10,
        )}</div><em>${Z.parts
          .filter(([k]) => g.c[k])
          .map(([k, l]) => `<span>${sq(NRC[k])}${l.replace(' in 2+ days', '')} ${g.c[k]}</span>`)
          .join('')}</em></div><span class="go">${ic(op ? 'ch' : 'rt', 15)}</span>`,
        'nb' + (ci ? ' ci1' : ''),
        `aria-expanded="${op}"`,
      )}${ci && !g.none ? cbt(g.name, g.mob, U.mob ? '' : null) : ''}</div>${op ? `<div class="nbl">${g.idle.map(x => mcLn(x.m, Z.g0, ci)).join('')}</div>` : ''}</div>`;
    };
    return pn(
      12,
      `${hd(
        'Didn’t run, by ' + (ci ? 'CI' : 'territory'),
        `${pl(Z.n, 'machine')} in ${nG} ${ci ? (nG === 1 ? 'CI' : 'CIs') : nG === 1 ? 'territory' : 'territories'}`,
        segc(
          'nrby',
          [
            ['terr', 'By territory'],
            ['ci', 'By CI'],
          ],
          Z.by,
        ) + csv('nrby'),
      )}<div style="margin-bottom:12px">${drChips('wnrF', Z.key, Z.counts, [
        ['idle', 'Didn’t run ' + dW()],
        ['never', 'Didn’t run till ' + (isY() ? 'now' : dD())],
      ])}</div>${Z.rows.length ? lim.map(row).join('') : emp('No machine matches these reasons.')}${Z.rows.length > 10 ? `<div style="padding-top:12px">${bt('tog', 'wnrAll', state.wnrAll ? 'Show fewer' : 'Show all ' + Z.rows.length, 'btn')}</div>` : ''}`,
    );
  }
  function noIot(A) {
    const L = A.noIot.slice().sort((a, b) => b.acY - a.acY || a.mc.localeCompare(b.mc)),
      op = !!state.wtNoIotOpen,
      ac = L.reduce((a, m) => a + m.acY, 0),
      nv = L.filter(m => !(m.iotAll > 0)).length;
    if (!L.length)
      return pn(
        12,
        `<div class="hd" style="margin:0"><h2>Sprayed, no IoT acres</h2><em>Every machine that sprayed on ${dD()} also has IoT acres.</em></div>`,
      );
    const cols = [
      { h: 'Machine', f: { m: m => nameC(mcB(m)) } },
      { h: 'Sprayed ' + dD(), n: 1, f: { m: m => `<b>${af(m.acY)}</b>` } },
      { h: 'IoT ' + dD(), n: 1, f: { m: m => '<b class="tr">0</b>' } },
      { h: 'IoT season', n: 1, f: { m: m => (m.iotAll > 0 ? af(m.iotAll) : '<b class="tr">never</b>') } },
      { h: 'Retailer', f: { m: m => esc(m.party) } },
      { h: 'Territory', f: { m: m => esc(m.territory) } },
      { h: 'Operator', f: { m: m => opT(m) } },
      { h: 'CI', f: { m: m => esc(m.co || 'none') } },
      { h: 'Last ping', n: 1, f: { m: m => dt(m.lastPing) } },
    ];
    return pn(
      12,
      `<div class="hd" style="margin:0${op ? ' 0 12px' : ''}"><h2>Sprayed, no IoT acres</h2><b style="font-size:24px;line-height:1">${L.length}</b><em>${L.length === 1 ? 'machine' : 'machines'} · ${af(ac)} ac sprayed on ${dD()} with no IoT acres${nv ? `, ${nv} with none all season` : ''}</em><span class="sp"></span>${bt('tog', 'wtNoIotOpen', (op ? 'Hide' : 'Show') + ' machines ' + ic(op ? 'up' : 'ch', 14), 'btn', `aria-expanded="${op}"`)}${csv('noiot')}</div>${
        op
          ? list({
              cols,
              nodes: L.map(m => ({ l: 'm', r: m })),
              min: 980,
              mline: mlineOf(
                m => `<b>${af(m.acY)} ac</b><em>IoT 0</em>`,
                m => `${esc(m.party)} · ${esc(m.territory)} · IoT season ${m.iotAll > 0 ? af(m.iotAll) : 'never'}`,
              ),
            })
          : ''
      }`,
    );
  }
  const daysOf = (m, D) => D.slice(-14).map(d => m.days[d] || 0);
  const opBar = r => `<span class="om">${nf(r.op)} of ${nf(r.n)}</span>${mt(r.opPct, 't')}`;
  /* columns the Territory and AM tables share */
  const tCols = (A, first, extra = [], sp = { top: 1 }) => {
    const D = A.days,
      G = f => ({ 0: f, 1: f });
    return [
      first,
      ...extra,
      {
        h: 'Machines',
        k: 'n',
        n: 1,
        c: 'machines',
        o: 1,
        f: { ...G(r => nf(r.n) + (r.nAll && r.n < r.nAll ? ` <em>of ${r.nAll}</em>` : '')), m: () => '' },
      },
      { h: 'Plan ac', k: 'plan', n: 1, c: 'plan ac', o: 2, f: { ...G(r => plan0(r.plan, r.list)), m: m => plan0(m.planShare, [m]) } },
      {
        h: 'Overall ac · % of plan',
        k: 'acAll',
        n: 1,
        c: 'overall ac · % of plan',
        w: 1,
        o: 4,
        f: { ...G(r => `<b>${af(r.acAll)}</b> <em>${pf(r.pct)}</em>${mt(r.pct)}`), m: m => `<b>${af(wtAc(m))}</b>` },
      },
      { h: dD() + ' ac', k: 'acY', n: 1, c: () => dD() + ' ac', o: 3, f: { ...G(r => `<b>${af(r.acY)}</b>`), m: m => `<b>${af(m.acY)}</b>` } },
      {
        h: `Ran ${dD()} · overall`,
        k: sp.ran || 'ranY',
        n: 1,
        c: () => `Ran · overall`,
        o: 5,
        f: {
          ...G(r => `<b>${nf(r.ranY)}</b> <em>· ${nf(r.ranAll)}</em>`),
          m: m => (m.acY > 0 ? '<b style="color:var(--t)">Ran</b>' : wtAc(m) > 0 ? '<em>ran before</em>' : '<em>not yet</em>'),
        },
      },
      { h: 'Live', k: 'live', n: 1, c: 'live', o: 7, f: { ...G(r => `<em>${nf(r.live)}</em>`), m: m => `<em>${wtLive(m) ? 'Live' : 'No'}</em>` } },
      {
        h: 'Breakdown',
        k: 'brk',
        n: 1,
        c: 'breakdown',
        o: 6,
        f: { ...G(r => (r.brk ? `<b class="tr">${nf(r.brk)}</b>` : '<em>0</em>')), m: m => (m.brk ? '<b class="tr">Open</b>' : '<em>None</em>') },
      },
      { h: 'Scanned', k: 'scAll', n: 1, c: 'scanned ac', o: 8, f: { ...G(r => af(r.scAll)), m: m => af(m.scAll) } },
      { h: 'Operator mapped', k: 'opPct', c: 'operator mapped', w: 2, o: 9, f: { ...G(opBar), m: m => opT(m) } },
      { h: 'Last 14 days', c: 'last 14 days', ...sp, f: { ...G(r => spark(r.series, D)), m: m => spark(daysOf(m, D), D) } },
    ];
  };
  const mSub = m => `${opS(m)} · ${esc(m.party)}`;
  const mR = m => `<b>${af(wtAc(m))} ac</b><em>${af(m.acY)} ${isY() ? 'yesterday' : dD()}</em>`;
  function pgTerr(A) {
    const nm = A.rows.filter(r => !r.none).length;
    const first = {
      h: 'Territory · TM',
      k: 'name',
      f: {
        0: r => nameC(esc(r.name), esc(r.tms.map(p => p.n).join(', ') || 'no TM on the sheet'), r.none ? '' : stN(r.st)),
        m: m => nameC(mcB(m), esc(m.party)),
      },
    };
    const nodes = A.rows.map(r => ({
      l: 0,
      r,
      key: r.key,
      act: 'wtexp',
      open: !!state.wtOpen[r.key] || r.mcHit,
      more: pl(r.n, 'machine'),
      kids: () =>
        r.tmGroups.flatMap(g =>
          (r.tmGroups.length > 1 ? [{ h: `TM <b>${esc(g.n || 'not on the sheet')}</b> · ${pl(g.list.length, 'machine')}` }] : []).concat(
            g.list.map(m => ({ l: 'm', r: m })),
          ),
        ),
    }));
    return `<div class="gr">${strip(A)}${pn(12, hd('Territories', `${nm}${A.none ? `, and ${pl(A.none.n, 'machine')} without a territory` : ''}. Open a row for its machines.`, sel('wtSort', WT_SORTS, A.sort, 'Sort territories by') + csv('terr')) + (A.rows.length ? list({ cols: tCols(A, first), nodes, sort: A.sort, sortAct: 'wtsort', min: 1180, mline: mlineOf(mR, mSub) }) : emp('No territory matches these filters.', 'clear')))}</div>`;
  }

  /* ---- one machine: everything the sheets know about it ---- */
  const fig = (l, v, u, s) =>
    `<div><em>${l}</em><b>${v}${u ? ` <em style="display:inline;font-size:14px;letter-spacing:0">${u}</em>` : ''}</b>${s ? `<em>${s}</em>` : ''}</div>`;
  function panel(m) {
    const mc = m.mc,
      D = WRET.yday,
      dw = isY() ? 'yesterday' : dD(),
      ran = Object.keys(m.days).filter(d => d <= D && m.days[d] > 0).length,
      last = Object.keys(m.days)
        .filter(d => d <= D && m.days[d] > 0)
        .sort()
        .pop();
    const d14 = [];
    for (let i = 13; i >= 0; i--) d14.push(dayAdd(D, -i));
    const v14 = d14.map(d => m.days[d] || 0),
      r14 = v14.filter(v => v > 0).length;
    const plan = wPlanF(m.planShare, [m]) === '—' ? null : m.planShare,
      [sc, st] = m.iotY > 0 ? ['t', 'Ran ' + dw] : reasonT(m, 'idle');
    const S = [
      fig('Acres overall', af(m.acAll), '', plan ? `${pf((100 * m.acAll) / plan)} of ${nf(plan)} plan` : 'no plan'),
      fig('Acres ' + dw, af(m.acY)),
      fig('Days sprayed', nf(ran), '', last ? 'last ' + dt(last) : 'not yet'),
      fig('IoT acres overall', af(m.iotAll)),
      fig('IoT acres ' + dw, af(m.iotY)),
      fig('Scanned overall', af(m.scAll), '', af(m.scY) + ' ' + dw),
    ];
    const P =
        m.org === 'Bayer'
          ? [
              ['Momiji', 6, 'b'],
              ['Matenomore', 7, 't'],
            ]
          : [
              ['Spruce', 1, 'v'],
              ['Feego', 2, 'g'],
              ['Feego Edge', 3, 'v2'],
            ],
      crops = {};
    const pc = WPC.by[m.mc] || {};
    for (const d in pc)
      if (d <= D)
        pc[d].forEach(([b, c, a]) => {
          const o = crops[b] || (crops[b] = {});
          o[c] = (o[c] || 0) + a;
        });
    const prod = P.map(([n, i, c]) => {
      let y = 0,
        t = 0;
      for (const d in m.sdays)
        if (d <= D) {
          const v = m.sdays[d][i] || 0;
          t += v;
          if (d === D) y += v;
        }
      const cr = crops[n] || crops[n.toUpperCase()] || crops[n.toUpperCase().replace(' ', '_')];
      return { n, c, y, t, cr };
    }).filter(x => x.t > 0);
    const tk = (m.tickets || []).filter(t => t.open <= D).sort((a, b) => b.open.localeCompare(a.open));
    const R = m.retailer,
      ppl = [
        ['Retailer', m.party, '', m.village],
        ['Operator', opName(m), m.opNum],
        ['CI', m.co, m.coMob],
        ['AM', m.am, m.amNum],
        ['FO', R.foName, R.foMob],
        ['TM', R.tmName, R.tmMob],
        ['State head', m.sh, m.shMob],
      ]
        .map(
          ([l, n, no, s = realTel(no) && String(no) !== n ? String(no) : '']) =>
            `<div class="pr"><span><em>${l}</em><b>${n ? esc(n) : '<span style="color:#8a4a00">Not on the sheet</span>'}</b>${s && n ? `<em>${esc(s)}</em>` : ''}</span>${n ? cbt(l + ' ' + n, no, null, 'lt') : ''}</div>`,
        )
        .join('');
    const sec = (t, s, b) => `<section class="pn"><h3>${t}${s ? ` <em style="font-size:13px;font-weight:400">${s}</em>` : ''}</h3>${b}</section>`;
    return `<div class="ov" data-fa="close"></div><aside class="dr" role="dialog" aria-modal="true" aria-label="Machine ${esc(mc)}" data-sheetpanel="close" data-scroll="ddrawer:${esc(mc)}"><div class="drh" data-drag="1"><div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:1;min-width:0"><div style="font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.15">${esc(mc)} <em style="font-size:15px;letter-spacing:0">${esc(m.org)}</em></div><em>${esc(m.party)} · ${esc(m.territory)}, ${stN(m.st)}</em></div>${bt('close', '', ic('x', 20), 'xb', 'aria-label="Close"')}</div><div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;align-items:center"><span class="stt">${sq(sc)}${st}</span>${cbt('CI ' + m.co, m.coMob, 'Call CI', 'or2')}${cbt('the operator ' + opName(m), m.opNum, 'Call operator', 'lt')}</div></div>
 <div class="drb"><div class="sg">${S.join('')}</div><div class="sg two2">${fig('Last ping', dt(m.lastPing), '', !m.lastPing ? 'never pinged' : pingDead() ? 'the feed stopped on ' + dt(pingTo()) : wPing2(m) ? 'no ping in 2+ days' : '')}${fig('Breakdown', m.brk ? '<span class="tr">Open</span>' : 'None', '', 'at the end of ' + dD())}</div>
 ${sec('Acres sprayed, last 14 days', `${af(sum(v14))} ac on ${r14} of 14 days`, sum(v14) > 0 ? bars({ W: U.mob ? mw(326) : 440, H: U.mob ? 140 : 160, days: d14, vals: v14, gap: 6, r: 5, every: 4 }) : `<p class="nob">${last ? `Nothing sprayed in these 14 days. It last sprayed on ${dt(last)}.` : 'This machine has not sprayed this season.'}</p>`)}
 ${sec(
   'Scanned by product',
   '',
   prod.length
     ? `<div class="rw"><span></span><em>${dD()}</em><em>Season</em></div>${prod
         .map(
           x =>
             rw(x.n, af(x.y), af(x.t), x.c) +
             (x.cr
               ? `<em style="display:block;font-size:13px;margin:-4px 0 6px 18px">${Object.entries(x.cr)
                   .sort((a, b) => b[1] - a[1])
                   .map(([k, v]) => esc(k) + ' ' + af(v) + ' ac')
                   .join(' · ')}</em>`
               : ''),
         )
         .join(
           '',
         )}<div style="border-top:1px solid var(--ln)">${rw('<b>All scanned</b>', af(m.scY), `<b style="color:var(--tx)">${af(m.scAll)}</b>`)}</div>${m.org === 'Bayer' ? '<em style="font-size:13px">Crops are not on Bayer’s sheet.</em>' : ''}`
     : `<em>No scanned acres up to ${dD()}.</em>`,
 )}
 ${sec(
   'Breakdown tickets',
   tk.length ? nf(tk.length) : '',
   tk.length
     ? tk
         .map(t => {
           const cl = t.close && t.close <= D,
             n = dayGap(t.open, cl ? t.close : D);
           return `<div class="pr"><span class="tag tg-${cl ? 't' : 'r'}" style="flex:none">${cl ? 'Closed' : 'Open'}</span><span><b>${dt(t.open)}${cl && n ? ' to ' + dt(t.close) : ''}</b> <em style="display:inline;font-size:13px">${cl ? (n === 0 ? 'same day' : 'took ' + pl(n, 'day')) : n === 0 ? 'since today' : 'open ' + pl(n, 'day')}</em><em>${esc(t.tech || 'No technician named')}${t.tag ? ' · ' + esc(t.tag) : ''} · ticket ${esc(t.id)}</em></span>${cbt(t.tech || 'the technician', t.techMob, '', 'lt')}</div>`;
         })
         .join('')
     : `<em>${WTK.loaded ? `No breakdown tickets up to ${dD()}.` : WTK.pending ? 'Loading the breakdown tickets…' : 'The breakdown tickets did not load.'}</em>`,
 )}
 ${sec('Who to call', '', ppl)}
 ${sec('Where it is', '', m.lat != null ? `<div class="pr"><span><b>${esc(m.village || m.territory)}</b><em>Last ping position, ${dt(m.lastPing)}. Approximate.</em></span>${navA(m, ic('nav', 15) + 'Navigate', 'cb or2')}</div>` : `<em>The sheet has no usable position for this machine.</em>`)}
 ${plan ? `<div class="nt">Plan ${nf(plan)} ac = ${esc(m.party)}’s plan of ${nf(R.planAc)} ac ÷ ${pl(R.list.length, 'machine')}.</div>` : ''}</div></aside>`;
  }

  /* ---- Retailers ---- */
  const nmL = (l, n) =>
    !l.length
      ? '<em>none</em>'
      : esc(
          l
            .slice(0, n)
            .map(p => p.n)
            .join(', '),
        ) + (l.length > n ? ` <em>+${l.length - n}</em>` : '');
  const two2 = (a, av, b, bv) => `<span class="ln2"><em>${a}</em> ${av}</span><span class="ln2"><em>${b}</em> ${bv}</span>`;
  const NA = '<em>not assigned</em>';
  function pgRet(A) {
    const ms = A.rows.flatMap(r => r.list),
      DS = wtDays(),
      DV = DS.map(d => sum(ms, m => m.days[d] || 0)),
      pw = A.plan > 0 ? A.pct : null;
    const top = pn(
      6,
      `<div style="display:flex;align-items:flex-end;gap:10px"><div><em>Acres sprayed, ${dt(WRET.log.firstDate)} to ${dD()}</em><div class="hu"${U.mob ? ' style="font-size:50px"' : ''}>${af(A.acAll)}</div></div><span class="sp"></span><div style="text-align:right"><em>Against plan</em><div class="hu" style="font-size:${U.mob ? 28 : 38}px">${pf(pw)}</div></div></div><div style="margin:16px 0 8px"><span class="mt big" style="background:#d96a0c"><i style="background:#10231b;width:${Math.min(100, pw || 0)}%"></i></span></div><em>of ${nf(A.plan)} ac planned</em><div style="height:12px"></div>${bars(U.mob ? { W: mw(334), H: 130, days: DS, vals: DV, gap: 1.4 } : { W: 640, H: 150, days: DS, vals: DV, gap: 3, r: 4 })}`,
      'or r2',
    );
    const t = [
      kt(
        'Acres ' + dW(),
        af(A.acY),
        'ac',
        WRET.lastDate < WRET.yday ? `<b class="warn">The sheet stops at ${dt(WRET.lastDate)}</b>` : 'sheet has acres to ' + dt(WRET.lastDate),
        'dg',
      ),
      kt('Scanned ' + dW(), af(A.scY), 'ac', af(A.scAll) + ' ac in total'),
      kt('Retailers', nf(A.rows.length), '', `in ${pl(A.nTerr, 'territory', 'territories')}`),
      kt('Machines', nf(A.n), '', 'mapped to these retailers'),
    ];
    const lim = U.lim.ret || (U.mob ? 12 : 30),
      rows = A.rows.slice(0, lim);
    const cols = [
      {
        h: 'Retailer',
        k: 'party',
        f: {
          0: r => nameC(esc(r.party), `${esc(r.territory)}${A.st ? '' : ' · ' + stN(r.st)}`, esc(r.org)),
          m: m => nameC(mcB(m), `${opS(m)}${m.village ? ' · ' + esc(m.village) : ''}`),
        },
      },
      { h: 'Machines', k: 'n', n: 1, c: 'machines', o: 1, f: { 0: r => nf(r.n) + (r.n < r.nAll ? ` <em>of ${r.nAll}</em>` : ''), m: () => '' } },
      { h: 'Plan ac', k: 'plan', n: 1, c: 'plan ac', o: 2, f: { 0: r => plan0(r.plan, r.list), m: m => plan0(m.planShare, [m]) } },
      { h: dD() + ' ac', k: 'acY', n: 1, c: () => dD() + ' ac', o: 3, f: { 0: r => `<b>${af(r.acY)}</b>`, m: m => `<b>${af(m.acY)}</b>` } },
      { h: 'Last 7 days', k: 'ac7', n: 1, c: 'last 7 days', o: 5, f: { 0: r => af(r.ac7), m: m => af(m.ac7) } },
      {
        h: 'Overall ac · % of plan',
        k: 'acAll',
        n: 1,
        c: 'overall ac · % of plan',
        o: 4,
        w: 1,
        f: {
          0: r => `<b>${af(r.acAll)}</b> <em>${pf(r.pct)}</em>${mt(r.pct)}`,
          m: m => {
            const p = m.planShare > 0 ? (100 * m.acAll) / m.planShare : null;
            return `<b>${af(m.acAll)}</b> <em>${pf(p)}</em>${mt(p)}`;
          },
        },
      },
      { h: 'Scanned ac', k: 'scAll', n: 1, c: 'scanned ac', o: 6, f: { 0: r => af(r.scAll), m: m => af(m.scAll) } },
      { h: 'IoT ac', k: 'iotAll', n: 1, c: 'IoT ac', o: 7, f: { 0: r => af(r.iotAll), m: m => af(m.iotAll) } },
      {
        h: 'FO · TM',
        c: 'FO · TM',
        w: 1,
        o: 8,
        f: { 0: r => two2('FO', r.foName ? esc(r.foName) : NA, 'TM', r.tmName ? esc(r.tmName) : NA), m: () => '' },
      },
      {
        h: 'CI · AM',
        c: 'CI · AM',
        w: 1,
        o: 9,
        f: {
          0: r => two2('CI', nmL(r.cis, U.mob ? 3 : 2), 'AM', nmL(r.ams, U.mob ? 3 : 2)),
          m: m => two2('CI', esc(m.co) || '<em>none</em>', 'AM', esc(m.am) || '<em>none</em>'),
        },
      },
    ];
    const nodes = rows.map(r => ({
      l: 0,
      r,
      key: r.key,
      act: 'wpexp',
      open: !!state.wpOpen[r.key] || r.mcHit,
      more: pl(r.n, 'machine'),
      kids: () => r.list.map(m => ({ l: 'm', r: m })),
    }));
    const byn =
      /BAYER|ALL3/i.test(state.wtOrg || '') && !/^ALL$/.test(state.wtOrg)
        ? `<div class="nt" style="grid-column:1/-1;padding:0"><b>Showing UPL + SWAL.</b> Bayer’s sheet names no retailers, so this page never includes Bayer.</div>`
        : '';
    return `<div class="gr">${byn}${top}${U.mob ? `<div class="k2">${t.join('')}</div>` : t.map(x => x.replace('class="kt', 'class="s3 kt')).join('')}${pn(
      12,
      hd(
        'Retailers',
        `${nf(A.rows.length)}. Open a row for its machines. A machine’s plan is the retailer’s plan ÷ his machines${A.am || A.ci ? '. With an AM or CI picked, the figures count only their machines' : ''}.`,
        sel('wpSort', WP_SORTS, A.sort, 'Sort retailers by') + csv('ret'),
      ) +
        (rows.length
          ? list({
              cols,
              nodes,
              sort: A.sort,
              sortAct: 'wpsort',
              min: 1200,
              nocut: 1,
              mline: mlineOf(
                m => `<b>${af(m.acAll)} ac</b><em>${af(m.acY)} ${isY() ? 'yesterday' : dD()}</em>`,
                m => `${opS(m)}${m.co ? ' · CI ' + esc(m.co) : ''}`,
              ),
            })
          : emp('No retailer matches these filters.', 'clear')) +
        (A.rows.length > lim
          ? `<div style="padding-top:12px">${bt('more', 'ret|' + lim + '|30', 'Show 30 more', 'btn')} <em style="margin-left:8px">${lim} of ${nf(A.rows.length)} shown</em></div>`
          : ''),
    )}</div>`;
  }
  /* ---- Area managers ---- */
  function pgAm() {
    const W = wamAgg(),
      A = W.A,
      stn = r => r.sts.map(stN).join(' + ');
    const first = {
      h: 'AM · CI',
      k: 'name',
      f: {
        0: r =>
          r.none
            ? nameC('No AM: operator not mapped', '<span style="color:#8a4a00">The sheet names no CI or AM without an operator</span>')
            : nameC(esc(r.name), esc(r.subs.map(c => c.name).join(', ')), A.st ? '' : stn(r)),
        1: (c, x) => nameC(`<em>${x.none ? 'Territory' : 'CI'}</em> ${esc(c.name)}`, ''),
        m: m => nameC(mcB(m), `${esc(m.territory)} · ${esc(m.party)}`),
      },
    };
    const cis = { h: 'CIs', n: 1, c: 'CIs', o: 10, f: { 0: r => (r.none ? '—' : nf(r.subs.length)) } };
    const cols = tCols(A, first, [cis], { o: 11, w: 2, ran: 'ranPct' });
    cols.push({
      h: '',
      c: 'call',
      top: 1,
      f: {
        0: r => (r.none ? '' : cbt('AM ' + r.name, r.mob, U.mob ? null : '', 'lt')),
        1: (c, x) => (x.none ? '' : cbt('CI ' + c.name, c.mob, U.mob ? null : '', 'lt')),
      },
    });
    const nodes = W.rows.map(r => ({
      l: 0,
      r,
      key: r.key,
      act: 'wamexp',
      open: W.open(r.key),
      more: r.none ? pl(r.n, 'machine') + ' by territory' : pl(r.subs.length, 'CI'),
      kids: () =>
        r.subs.map(c => ({
          l: 1,
          r: c,
          none: r.none,
          key: c.key,
          act: 'wamexp',
          open: W.open(c.key),
          more: pl(c.n, 'machine'),
          kids: () => c.list.map(m => ({ l: 'm', r: m })),
        })),
    }));
    return `<div class="gr">${strip(A)}${pn(12, hd('Area managers', `${nf(W.named.length)}${W.none ? `, and ${pl(W.none.n, 'machine')} with no operator mapped` : ''}. Open an AM for the CIs, a CI for its machines.`, sel('wamSort', WAM_SORTS, W.sort, 'Sort AMs by') + csv('am')) + (W.rows.length ? list({ cols, nodes, sort: W.sort, sortAct: 'wamsort', min: 1260, mline: mlineOf(mR, m => `${opS(m)} · ${esc(m.territory)}`) }) : emp('No machine matches these filters.', 'clear')))}</div>`;
  }
  /* ---- TMs and field officers ---- */
  const SOON = '<em title="Not on the sheet yet">not yet</em>';
  function pgFo() {
    const W = wfoAgg(),
      A = W.A,
      op = W.foN ? (100 * W.foOn) / W.foN : null,
      bay = !W.foN && W.foBayer;
    const top = pn(
      5,
      `<em>Bookings completed, ${dt(A.days[0])} to ${dD()}</em><div style="display:flex;align-items:flex-end;gap:14px"><div class="hu">${nf(W.bk)}</div><span class="sp"></span><div style="text-align:right"><em>${isY() ? 'Yesterday' : dD()}</em><div class="hu" style="font-size:${U.mob ? 28 : 38}px">${nf(W.bkY)}</div></div></div>`,
      'or',
    );
    const ac = pn(
      4,
      `<em>Acres completed</em><div style="display:flex;align-items:flex-end;gap:14px"><b class="nn" style="font-size:${U.mob ? 38 : 46}px">${af(W.acAll)}</b><span class="sp"></span><div style="text-align:right"><em>${isY() ? 'Yesterday' : dD()}</em><b style="display:block;font-size:24px;line-height:1.1">${af(W.acY)}</b></div></div>`,
      'dg',
    );
    const so = pn(
      3,
      `<div class="kb">${dash(U.mob ? 64 : 72)}<div><span style="font-size:14px;font-weight:600">Bookings given, booked acres</span><em style="display:block;font-size:13px">Coming soon. These two figures are not on the sheet yet.</em></div></div>`,
    );
    const on = pn(
      6,
      bay
        ? `<div class="kb">${dash(84)}<div><span style="font-weight:600">FOs onboarded</span><em style="display:block">${pl(W.foBayer, 'Bayer FO')}. Onboarding is not on Bayer’s sheet.</em></div></div>`
        : `<div class="kb">${ring(op, '#128a55', U.mob ? 72 : 84)}<div style="flex:1"><span style="font-weight:600">FOs onboarded</span><b class="n" style="font-size:38px">${nf(W.foOn)}<em> of ${nf(W.foN)}</em></b><em>${pf(op)}${W.foBayer ? `, ${pl(W.foBayer, 'Bayer FO')} not counted` : ''}</em></div><div style="text-align:right"><em>Yet to onboard</em><b style="display:block;font-size:30px;line-height:1.1;color:${W.foOff ? '#8a4a00' : 'inherit'}">${nf(W.foOff)}</b></div></div>`,
    );
    const app = pn(
      6,
      `<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><div style="flex:1;min-width:220px"><h3 style="font-size:16px">FOs create bookings in the Nurture Partner app</h3><em>${W.foOff ? `${pl(W.foOff, 'FO')} still to onboard. Share this link with them.` : 'Share this link with a new FO.'}</em></div><a class="cb or2" href="${esc(live.WFO_APP)}" target="_blank" rel="noopener">Open in Google Play</a></div>`,
    );
    const onC = f => (f.none ? '<em>—</em>' : f.on ? '<span class="tag tg-t">Onboarded</span>' : '<span class="tag tg-a">Not yet</span>'),
      G = f => ({ 0: f, 1: f });
    const cols = [
      {
        h: 'TM · FO',
        k: 'name',
        f: {
          0: r =>
            nameC(
              esc(r.name),
              r.none
                ? '<span style="color:#8a4a00">These retailers have no TM on the sheet</span>'
                : esc(r.fos.map(f => (f.none ? 'no FO' : f.name)).join(', ')),
            ),
          1: f =>
            nameC(`<em>FO</em> ${esc(f.name)}`, f.self ? 'TM himself' : f.none ? '<span style="color:#8a4a00">Name missing on the sheet</span>' : ''),
          m: m => nameC(mcB(m), `${esc(m.party)} · ${esc(m.territory)}`),
        },
      },
      {
        h: 'Onboarded',
        k: 'onPct',
        c: 'onboarded',
        o: 1,
        f: { 0: r => (r.nFo ? `<b>${nf(r.nOn)}</b> <em>of ${nf(r.nFo)}</em>` : '<em>—</em>'), 1: onC, m: () => '' },
      },
      { h: 'Retailers', n: 1, c: 'retailers', o: 2, f: { ...G(r => nf(r.ret)), m: () => '' } },
      { h: 'Machines', k: 'n', n: 1, c: 'machines', o: 3, f: { ...G(r => nf(r.n)), m: () => '' } },
      { h: 'Bookings given', n: 1, c: 'bookings given', o: 7, f: G(() => SOON) },
      { h: 'Booked ac', n: 1, c: 'booked acres', o: 8, f: G(() => SOON) },
      { h: 'Bookings completed', k: 'bk', n: 1, c: 'bookings done', o: 4, f: { ...G(r => `<b>${nf(r.bk)}</b>`), m: m => `<b>${nf(m.bkAll)}</b>` } },
      { h: 'Acres completed', k: 'acAll', n: 1, c: 'acres done', o: 5, f: { ...G(r => `<b>${af(r.acAll)}</b>`), m: m => `<b>${af(wtAc(m))}</b>` } },
      { h: 'Bookings ' + dD(), n: 1, c: () => 'bookings ' + dD(), o: 6, f: { ...G(r => nf(r.bkY)), m: m => nf(m.bkY) } },
      { h: dD() + ' ac', k: 'acY', n: 1, c: () => dD() + ' ac', o: 9, f: { ...G(r => af(r.acY)), m: m => af(m.acY) } },
      {
        h: '',
        c: 'call',
        top: 1,
        f: {
          0: r => (r.none ? '' : cbt('TM ' + r.name, r.mob, U.mob ? null : '', 'lt')),
          1: f => (f.none ? '' : cbt('FO ' + f.name, f.mob, U.mob ? null : '', 'lt')),
        },
      },
    ];
    const nodes = W.rows.map(r => ({
      l: 0,
      r,
      key: r.key,
      act: 'wfoexp',
      open: W.open(r.key),
      more: pl(r.fos.length, 'FO'),
      kids: () =>
        r.fos.map(f => ({
          l: 1,
          r: f,
          key: f.key,
          act: 'wfoexp',
          open: W.open(f.key),
          more: pl(f.n, 'machine'),
          kids: () => f.list.map(m => ({ l: 'm', r: m })),
        })),
    }));
    const seg3 = segc(
      'wfoon',
      [
        ['', 'All FOs ' + nf(W.foN)],
        ['on', (U.mob ? 'On ' : 'Onboarded ') + nf(W.foOn)],
        ['off', (U.mob ? 'Not yet ' : 'Yet to onboard ') + nf(W.foOff)],
      ],
      W.on,
      'dk',
    );
    return `<div class="gr">${top}${ac}${so}${on}${app}${pn(
      12,
      hd(
        'TMs and their FOs',
        `${pl(W.tmN, 'TM')}${W.noFoMc ? `, and ${pl(W.noFoMc, 'machine')} with no FO named` : ''}. Open a TM for the FOs, an FO for the machines.`,
        seg3 + sel('wfoSort', WFO_SORTS, W.sort, 'Sort TMs by') + csv('fo'),
      ) +
        (W.rows.length
          ? list({
              cols,
              nodes,
              sort: W.sort,
              sortAct: 'wfosort',
              min: 1180,
              mline: mlineOf(
                m => `<b>${nf(m.bkAll)} bookings</b><em>${af(wtAc(m))} ac</em>`,
                m => `${esc(m.party)} · ${esc(m.territory)}`,
              ),
            })
          : emp('No FO matches these filters.', 'clear')),
    )}</div>`;
  }
  /* ---- Machines ---- */
  const stM = m => (m.iotY > 0 ? [m.brk ? 'r' : 't', m.brk ? 'Ran, breakdown open' : 'Ran'] : reasonT(m, 'idle'));
  function pgMc() {
    const W = wmcAgg(),
      A = W.A,
      sig = W.sig;
    if (U.mcSig !== sig) {
      U.mcSig = sig;
      U.lim.mc = 0;
    }
    const c = W.counts,
      lim = U.lim.mc || (U.mob ? 20 : 60),
      shown = W.list.slice(0, lim);
    const L = WMC_SHOW.map(([k, t]) => [
      k,
      k === 'idle'
        ? 'Didn’t run ' + dW()
        : k === 'all'
          ? 'All'
          : t.replace('Ran', 'Ran ' + dW()).replace(/till now/, isY() ? 'till now' : 'till ' + dD()),
    ]);
    const days = `<div class="crow${U.mob ? ' sc' : ''}">${U.mob ? '<span style="font-size:13px;color:var(--mu)">Days ran</span>' : '<span class="cl">Days ran</span>'}${bt('rund', 'wmcRunD|', 'Any', 'chip' + (W.dSel.length ? '' : ' on2'))}${W_RUND.map(([k, l]) => chip('rund', 'wmcRunD|' + k, l, W.dSel.includes(k), W.dc[k])).join('')}</div>`;
    const cols = [
      { h: 'Machine', k: 'mc', f: { m: m => nameC(mcB(m), '') } },
      {
        h: 'Status on ' + dD(),
        f: {
          m: m => {
            const [k, t] = stM(m);
            return `<span class="tn">${sq(k)}<span>${t}</span></span>`;
          },
        },
      },
      {
        h: 'Retailer · territory',
        f: {
          m: m =>
            `<b style="font-weight:600">${esc(m.party)}</b><span class="tm" style="padding:0;max-width:300px">${esc(m.territory)} · ${stN(m.st)}${m.village ? ' · ' + esc(m.village) : ''}</span>`,
        },
      },
      { h: 'Operator', f: { m: m => opT(m) } },
      { h: `IoT ac ${dD()}`, k: 'acY', n: 1, f: { m: m => `<b>${af(m.iotY)}</b>` } },
      { h: 'Season IoT ac', k: 'acAll', n: 1, f: { m: m => `<b>${af(m.iotAll)}</b>` } },
      { h: 'Days ran', k: 'days', n: 1, f: { m: m => nf(wmcIotDays(m)) } },
      { h: 'Scanned', n: 1, f: { m: m => af(m.scAll) } },
      { h: 'Last IoT acres', k: 'last', n: 1, f: { m: m => dt(wmcLast(m)) } },
      { h: 'Last ping', k: 'ping', n: 1, f: { m: m => `<em>${m.lastPing ? dt(m.lastPing) : 'none'}</em>` } },
    ];
    const mln = m => {
      const [k, t] = stM(m);
      return bt(
        'mc',
        m.mc,
        `<span style="display:grid;gap:3px"><span style="display:flex;gap:7px;align-items:center;flex-wrap:wrap"><b style="font-size:16px">${esc(m.mc)}</b>${og(m.org)}<span style="display:inline-flex;gap:6px;align-items:center;margin-left:auto;font-size:13.5px;font-weight:600">${sq(k)}${t}</span></span><em>${esc(m.territory)} · ${esc(m.party)}</em><span class="f3"><span><em>IoT ${dD()}</em><b>${af(m.iotY)} ac</b></span><span><em>Season</em><b>${af(m.iotAll)} ac</b></span><span><em>Days ran</em><b>${nf(wmcIotDays(m))}</b></span></span><em style="white-space:normal">${opS(m)} · scanned ${af(m.scAll)} · last ran ${dt(wmcLast(m))} · ping ${m.lastPing ? dt(m.lastPing) : 'none'}</em></span>`,
        'mlp',
      );
    };
    const q = (state.wmcQ || '').trim();
    return `<div class="gr">${pn(12, `${hd(`${pl(W.list.length, 'machine')}`, `of ${nf(A.n)}. Figures for ${dD()}${q ? `, matching “${esc(q)}”` : ''}. Open one for everything about it.`, sel('wmcSort', WMC_SORTS, W.sort, 'Sort machines by') + csv('mc'))}${drChips('wmcShow', W.show, c, L, 'Show')}${days}<div style="height:10px"></div>${shown.length ? list({ cols, nodes: shown.map(m => ({ l: 'm', r: m })), sort: W.sort, sortAct: 'wmcsort', min: 1160, mline: mln, nocut: 1 }) : emp(q ? `No machine matches “${esc(q)}”.` : 'No machine matches these filters.', 'clear')}${W.list.length > shown.length ? `<div style="padding-top:12px">${bt('more', 'mc|' + lim + '|60', 'Show ' + Math.min(60, W.list.length - shown.length) + ' more', 'btn')} <em style="margin-left:8px">${shown.length} of ${nf(W.list.length)} shown</em></div>` : ''}`)}</div>`;
  }
  /* ---- Map ---- */
  const DLAB = { 'Shahid Bhagat Singh Nagar': 'Nawanshahr', 'S.A.S. Nagar': 'Mohali', 'Sri Muktsar Sahib': 'Muktsar' };
  /* district map: val(b) → {v,t:tooltip,l:[lines],on,k:territory to pick}; steps 0..5 */
  function dmap({ val, mx, h, labs = 8, act }) {
    const L = WM.base.map(b => ({ b, x: val(b) })),
      u = WM.H / h,
      fs = 12.5 * u,
      cls = v => (v <= 0 ? 0 : Math.min(5, 1 + Math.floor((v / mx) * 4.99))),
      put = [],
      Lb = L.filter(o => o.x && o.x.l)
        .sort((a, b) => b.x.v - a.x.v)
        .slice(0, labs)
        .map(({ b, x }) => {
          const [px, py] = WM.proj(b.c[0], b.c[1]),
            w = Math.max(...x.l.map((t, i) => t.length * (i ? 0.56 : 0.6))) * fs,
            hh = x.l.length * fs * 1.15;
          for (const [dx, dy] of [
            [0, 0],
            [0, -0.55],
            [0, 0.55],
            [0.45, 0],
            [-0.45, 0],
            [0.4, 0.5],
            [-0.4, -0.5],
          ]) {
            const cx = px + dx * w,
              cy = py + dy * hh,
              B = [cx - w / 2, cy - hh / 2, cx + w / 2, cy + hh / 2];
            if (B[0] < 2 || B[2] > WM.W - 2) continue;
            if (put.some(p => B[0] < p[2] && B[2] > p[0] && B[1] < p[3] && B[3] > p[1])) continue;
            put.push(B);
            const k = cls(x.v);
            return x.l
              .map(
                (t, i) =>
                  `<text x="${cx.toFixed(0)}" y="${(cy - hh / 2 + fs * (0.95 + i * 1.12)).toFixed(0)}" text-anchor="middle" font-size="${fs.toFixed(1)}" class="ml${k}${i === 1 ? ' mb' : ''}" style="font-weight:${i === 1 ? 700 : 600};pointer-events:none">${esc(t)}</text>`,
              )
              .join('');
          }
          return '';
        })
        .join('');
    return `<svg viewBox="0 0 ${WM.W} ${WM.H}" height="${h}" style="display:block;max-width:100%;margin:0 auto" role="img" aria-label="Haryana and Punjab, by district">${L.map(({ b, x }) => `<path d="${b.d}" class="${x ? 'm' + cls(x.v) : 'mx'}"${x && x.on ? ' style="stroke:#10231b;stroke-width:4"' : ''}${x && x.k && act ? ` data-fa="${act}" data-k="${esc(x.k)}" cursor="pointer"` : ''} data-tip="${esc(b.name + (x ? '\n' + x.t : '\nNo territory on the sheet'))}"/>`).join('')}${Lb}</svg>`;
  }
  const dleg = (mx, u) =>
    `<div class="lg"><span>0</span>${[1, 2, 3, 4, 5].map(k => `<i class="q${k}"></i>`).join('')}<span>${nf(mx)} ${u}</span><i class="qx" style="margin-left:14px"></i><span>no territory</span></div>`;
  function heat(A) {
    const X = wchoroData(A),
      day = X.per === 'day',
      rp = X.n ? (100 * X.ran) / X.n : 0,
      cut = U.mob && !state.wcAll && X.T.length > 8 ? 8 : X.T.length,
      mx = X.mx || 1,
      rw2 = day ? 'ran ' + dW() : 'ran this season';
    const band = [
      [`IoT acres`, af(Math.round(X.ac)), day ? dD() : 'season to ' + dD()],
      ['Machines in territories', nf(X.n), `in ${pl(X.nT, 'territory', 'territories')}`],
      ['Machines that ran', `${nf(X.ran)}<em> of ${nf(X.n)}</em>`, pf(rp)],
      [
        'Territories with acres',
        `${nf(X.tAc)}<em> of ${nf(X.nT)}</em>`,
        X.nT - X.tAc ? `<span class="tr">${nf(X.nT - X.tAc)} with none</span>` : 'every one has acres',
      ],
    ];
    const map = dmap({
      mx,
      h: U.mob ? 470 : 900,
      labs: U.mob ? 8 : 24,
      act: 'wcterr',
      val: b => {
        const d = X.D[b.st + '|' + b.name];
        if (!d) return null;
        const tn = Object.keys(d.terrs);
        return {
          v: d.ac,
          on: A.terr && tn.includes(A.terr),
          k: tn.length === 1 ? tn[0] : '',
          t: `${af(d.ac)} IoT ac · ${d.ran} of ${d.n} machines ${rw2}\n${Object.entries(d.terrs)
            .sort((a, b) => b[1] - a[1])
            .map(([t, a]) => t + ' ' + af(a))
            .join(', ')}`,
          l: [tn.length > 1 && !U.mob ? tn.join(' + ') : DLAB[b.name] || b.name, af(Math.round(d.ac)), ...(U.mob ? [] : [`${d.ran}/${d.n} ran`])],
        };
      },
    });
    const rows = X.T.slice(0, cut)
      .map(
        t =>
          `<tr class="cr${t.name === A.terr ? ' onr' : ''}" data-fa="wcterr" data-k="${esc(t.name)}" aria-pressed="${t.name === A.terr}"><td><b style="font-weight:600">${esc(t.name)}</b><span class="tm" style="padding:0">${t.dist && t.dist.toLowerCase() !== t.name.toLowerCase() ? esc(DLAB[t.dist] || t.dist) + ', ' : ''}${stN(t.st)}</span></td><td class="n">${nf(t.n)}</td><td class="n"><b>${nf(t.ran)}</b> <em>${t.n ? Math.round((100 * t.ran) / t.n) : 0}%</em></td><td class="n" style="width:${U.mob ? '34%' : '30%'}"><b>${af(t.ac)}</b>${mt((100 * t.ac) / (X.T[0].ac || 1))}</td></tr>`,
      )
      .join('');
    return pn(
      12,
      `${hd(
        'Territory heat map',
        `IoT acres and machines that ran, ${day ? 'on ' + dD() : 'season to ' + dD()}. ${U.mob ? 'Tap' : 'Click'} a territory to see only its machines.`,
        segc(
          'set2',
          [
            ['wcPer|season', 'Season'],
            ['wcPer|day', isY() ? 'Yesterday' : dD()],
          ],
          'wcPer|' + X.per,
          'dk',
        ) + ba('wcdl', ic('img', 15) + 'Image', 'btn', 'title="Download the map as a picture"'),
      )}<div class="band">${band.map(([l, v, s]) => `<div><em>${l}</em><b>${v}</b><em>${s}</em></div>`).join('')}</div><div class="mpg"><div><div class="mapw" style="padding:12px 0">${map}</div><div style="padding-top:10px">${dleg(mx, 'acres')}</div></div><div><div class="twrap"><table class="tt"><thead><tr><th>Territory</th><th class="n">Machines</th><th class="n">Ran</th><th class="n">IoT ac</th></tr></thead><tbody>${rows}</tbody></table></div><div style="padding-top:12px;display:flex;gap:8px;flex-wrap:wrap">${cut < X.T.length ? bt('tog', 'wcAll', 'Show all ' + X.T.length + ' territories', 'btn') : ''}${A.terr ? bt('wcterr', A.terr, 'Show every territory', 'btn') : ''}</div></div></div><div class="nt" style="padding:12px 0 0">Two territories in one district are added on the map: ${[...new Set(X.T.filter(t => t.dist && t.dist.toLowerCase() !== t.name.toLowerCase()).map(t => t.name + ' is in ' + (DLAB[t.dist] || t.dist)))].slice(0, 5).join(', ') || 'none here'}.${X.noTerr ? ` ${pl(X.noTerr, 'machine')} without a territory ${X.noTerr === 1 ? 'is' : 'are'} not on this map.` : ''}</div>`,
    );
  }
  const TNC = { y: '#e8690b', s: '#0d3b2b', n: '#ffd21f' },
    TNS = { y: '#fff', s: '#fff', n: '#10231b' };
  function fit(G, bw, bh) {
    if (!G.length) return { k: 1, x: WM.W / 2, y: WM.H / 2 };
    const P = G.map(g => WM.proj(g.lon, g.lat)),
      x0 = Math.min(...P.map(p => p[0])),
      x1 = Math.max(...P.map(p => p[0])),
      y0 = Math.min(...P.map(p => p[1])),
      y1 = Math.max(...P.map(p => p[1])),
      h = Math.max(y1 - y0, ((x1 - x0) * bh) / bw, 60) * 1.18;
    return { k: Math.max(0.9, Math.min(9, WM.H / h)), x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  }
  function pinMap(A) {
    const show = wmShowKey(),
      mcs = wmShown(A),
      off = mcs.filter(m => m.lat == null || m.lon == null),
      G = wmGroups(A),
      all = A.rows.flatMap(r => r.list),
      bw = U.mob ? mw(362) : 860,
      bh = U.mob ? 520 : 660,
      sig = [A.sig, show, U.mob].join();
    if (U.mapSig !== sig) {
      U.mapSig = sig;
      U.zoom = null;
      U.pin = null;
    }
    const z = U.zoom || fit(G, bw, bh),
      vh = WM.H / z.k,
      vw = (vh * bw) / bh,
      u = vh / bh,
      sl = U.pin && G.find(g => g.key === U.pin);
    const allOld = G.every(g => g.stale),
      TO = { s: 0, y: 1, n: 2 };
    const pins = G.slice()
      .sort((a, b) => TO[a.tone] - TO[b.tone])
      .map(g => {
        const [x, y] = WM.proj(g.lon, g.lat),
          n = g.list.length,
          r = (n > 1 ? 11 : 7) * u,
          on = sl === g;
        return `<g data-fa="pin" data-k="${esc(g.key)}" cursor="pointer" opacity="${g.stale && !allOld && show !== 'stale' && sl !== g ? 0.55 : 1}" data-tip="${esc(n > 1 ? n + ' machines at one spot' : g.list[0].mc + ' · ' + g.list[0].territory + '\n' + af(g.list[0].iotAll) + ' IoT ac this season')}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(16 * u).toFixed(1)}" fill="transparent"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(on ? r * 1.35 : r).toFixed(1)}" fill="${TNC[g.tone]}" stroke="${g.noOp ? '#d6402a' : TNS[g.tone]}" stroke-width="${((on ? 3.4 : g.noOp ? 2.4 : 1.6) * u).toFixed(1)}"/>${n > 1 ? `<text x="${x.toFixed(1)}" y="${(y + 4.4 * u).toFixed(1)}" text-anchor="middle" font-size="${(12.5 * u).toFixed(1)}" style="font-weight:700" fill="${g.tone === 's' ? '#fff' : '#1c0f00'}">${n}</text>` : ''}</g>`;
      })
      .join('');
    const tl =
      z.k > 1.6
        ? WM.base
            .map(b => {
              const [x, y] = WM.proj(b.c[0], b.c[1]);
              return `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" text-anchor="middle" font-size="${(12.5 * u).toFixed(1)}" fill="#54665d" style="font-weight:600;pointer-events:none">${esc(DLAB[b.name] || b.name)}</text>`;
            })
            .join('')
        : '';
    const svg = `<div class="mapw pnb" data-pan="1" style="height:${bh}px${U.zoom && U.mob ? ';touch-action:none' : ''}"><svg viewBox="${(z.x - vw / 2).toFixed(1)} ${(z.y - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" width="100%" height="100%" role="img" aria-label="${G.length} places with machines"><g fill="#dbe6df" stroke="#fff" stroke-width="${(1.2 * u).toFixed(1)}">${WM.base.map(b => `<path d="${b.d}"/>`).join('')}</g>${tl}${pins}</svg><div class="zm">${bt('zoom', 'in', '+', '', 'aria-label="Zoom in"')}${bt('zoom', 'out', '−', '', 'aria-label="Zoom out"')}${bt('zoom', 'all', ic('map', 18), '', 'aria-label="Show all"')}</div></div>`;
    const card = sl
      ? `<div style="display:grid;gap:10px">${sl.list
          .slice(0, 6)
          .map(m => {
            const [k, t] = stM(m);
            return `<div class="pin2" style="margin:0"><div style="display:flex;align-items:center;gap:8px"><b style="font-size:17px">${esc(m.mc)}</b>${og(m.org)}<span class="sp"></span><span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600">${sq(k)}${t}</span></div><em style="display:block;font-size:13px;margin:4px 0 8px">${esc(m.party)} · ${esc(m.territory)} · last seen ${dt(m.lastPing)}</em><div style="display:flex;gap:8px;align-items:center"><b style="font-size:20px">${af(m.iotAll)}</b><em>IoT ac to ${dD()}</em><span class="sp"></span>${bt('mc', m.mc, 'Details', 'cb lt')}${navA(m, ic('nav', 15), 'cb or2', 'aria-label="Navigate to ' + esc(m.mc) + '"')}</div></div>`;
          })
          .join('')}${sl.list.length > 6 ? `<em>and ${sl.list.length - 6} more at this spot</em>` : ''}</div>`
      : `<div class="emp" style="padding:30px 10px">${ic('map', 30)}<br>${U.mob ? 'Tap' : 'Click'} a pin to see the machine here, with its details and the way to it.</div>`;
    const key = (c, t, r) => `<span><span class="dot" style="background:${c}${r ? ';' + r : ''}"></span>${t}</span>`;
    const lgn = `<div class="gh">${key(TNC.y, 'Sprayed ' + dW())}${key(TNC.s, 'Sprayed earlier')}${key(TNC.n, 'Not sprayed yet', 'border:1.5px solid #10231b')}${key('#fff', 'No operator: red ring', 'border:2.5px solid #d6402a')}${key('#0d3b2b', 'Faded: last ping 3+ days ago', 'opacity:.45')}</div>`;
    const note = `<div class="nt" style="padding:0">Positions are the last ping and approximate${pingDead() ? ', and the ping feed stopped on ' + dt(pingTo()) : ''}.${allOld && G.length ? ' Every last ping is now 3+ days old, so no pin is drawn faded.' : ''}${isY() ? '' : ` Colours are ${dD()}’s acres; positions are today’s.`}${
      off.length
        ? ` <b>${pl(off.length, 'machine has', 'machines have')} no usable position:</b> ${off
            .slice(0, 8)
            .map(m => bt('mc', m.mc, esc(m.mc), 'mcb'))
            .join(', ')}${off.length > 8 ? ` and ${off.length - 8} more` : ''}.`
        : ''
    }</div>`;
    const chips = `<div class="crow${U.mob ? ' sc' : ''}" style="margin-bottom:12px">${wmShowOpts()
      .map(([k, t]) => chip('set2', 'wmShow|' + k, t.replace('{day}', isY() ? 'yesterday' : dD()), show === k, all.filter(WM_TEST[k]).length))
      .join('')}</div>`;
    const h = hd(
      'Machine map',
      `${pl(mcs.length - off.length, 'machine')} at ${pl(G.length, 'place')}${show !== 'all' ? ', only what you picked below' : ''}`,
    );
    return U.mob
      ? pn(12, h + chips + svg + `<div style="height:12px"></div>${card}<div style="height:12px"></div>${lgn}${note}`)
      : pn(
          12,
          h +
            chips +
            `<div style="display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px"><div>${svg}</div><div style="display:grid;align-content:start;gap:16px"><div>${card}</div><div>${lgn}${note}</div></div></div>`,
        );
  }
  const pgMap = A =>
    !wmGeo()
      ? skel('the district map', null)
      : `<div class="gr">${U.mob ? pn(12, `<div class="kb">${ring(A.n ? (100 * A.workedIot) / A.n : 0, '#4fe39f', 72, '#1f5a45')}<div style="flex:1"><span>Worked ${dW()}</span><b class="n" style="font-size:36px">${nf(A.workedIot)}<em> of ${nf(A.n)}</em></b><em>on IoT acres</em></div><div style="text-align:right"><em>${dD()}</em><b style="display:block;font-size:22px;color:#fff">${af(A.iotY)} ac</b><em>season ${af(A.ioT)}</em></div></div>`, 'dg') : strip(A, { lite: 0 })}${heat(A)}${pinMap(A)}</div>`;

  /* ---- Top 10 ---- */
  function pgTop(A) {
    const W = wtopList(A),
      span = `${dt(A.days[0])} to ${dD()}`,
      by = W.by,
      L = W.list,
      bn = by === 'iot' ? 'IoT acres' : 'Acres sprayed',
      ot = by === 'iot' ? 'Sprayed ac' : 'IoT ac',
      val = m => wtopVal(m, by),
      oth = m => wtopVal(m, by === 'iot' ? 'ac' : 'iot'),
      dy = m => {
        const x = wtopDays(m, by);
        return Array.isArray(x) ? x.length : x && x.size != null ? x.size : +x || 0;
      },
      pd = m => (dy(m) ? val(m) / dy(m) : 0),
      mx = L.length ? val(L[0]) : 1,
      s10 = sum(L, val),
      all = by === 'iot' ? A.ioT : A.acAll,
      rk = m => L.indexOf(m) + 1;
    const tg = segc(
        'set2',
        [
          ['wtopBy|ac', 'Acres sprayed'],
          ['wtopBy|iot', 'IoT acres'],
        ],
        'wtopBy|' + by,
        'dk',
      ),
      B = L[0];
    if (!B) return `<div class="gr">${pn(12, hd('Top 10 machines', '', tg) + emp('No machine in this view has acres yet.', 'clear'))}</div>`;
    const t = [
      pn(
        5,
        `<em>${bn} by these ${L.length}, ${span}</em><div class="hu">${af(Math.round(s10))}</div><div style="margin:14px 0 8px"><span class="mt big" style="background:#d96a0c"><i style="background:#10231b;width:${((100 * s10) / all).toFixed(1)}%"></i></span></div><em>${pf((100 * s10) / all)} of all ${by === 'iot' ? 'IoT acres' : 'acres sprayed'}, from ${L.length} of ${nf(A.n)} machines</em>`,
        'or',
      ),
      pn(
        4,
        `<em>First place</em><div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:4px 0 6px"><b style="font-size:34px;letter-spacing:-.03em;line-height:1.1">${esc(B.mc)}</b><em>${esc(B.org)}</em></div><div style="font-size:15px">${esc(B.party)}, ${esc(B.territory)}</div><div style="display:flex;gap:26px;margin-top:14px">${[
          [af(val(B)), 'acres'],
          [nf(dy(B)), 'days ran'],
          [d1(pd(B)), 'acres a day'],
        ]
          .map(([a, b]) => `<div><b style="font-size:24px;display:block;line-height:1.1">${a}</b><em style="font-size:13px">${b}</em></div>`)
          .join('')}</div>`,
        'dg',
      ),
      pn(
        3,
        `<span style="font-weight:600">Machines that have sprayed</span><b class="nn" style="display:block;margin:6px 0 4px">${nf(W.ran)}</b><em>of ${nf(A.n)}. ${W.ran < A.n ? nf(A.n - W.ran) + ' have none so far.' : 'Every one.'}</em>${mt((100 * W.ran) / A.n, 't')}`,
      ),
    ];
    const cols = [
      { h: '#', f: { m: m => `<b style="font-size:20px">${rk(m)}</b>` } },
      { h: 'Machine', f: { m: m => mcB(m) } },
      {
        h: 'Retailer · territory',
        f: { m: m => `<b style="font-weight:600">${esc(m.party)}</b><span class="tm" style="padding:0">${esc(m.territory)} · ${stN(m.st)}</span>` },
      },
      { h: 'Operator', f: { m: m => opT(m) } },
      { h: bn + ' ↓', n: 1, f: { m: m => `<b style="font-size:16px">${af(val(m))}</b>${mt((100 * val(m)) / mx)}` } },
      { h: 'Days', n: 1, f: { m: m => nf(dy(m)) } },
      { h: 'Per day', n: 1, f: { m: m => d1(pd(m)) } },
      { h: ot, n: 1, f: { m: m => af(oth(m)) } },
    ];
    const ml = m =>
      bt(
        'mc',
        m.mc,
        `<b style="font-size:24px;width:32px;flex:none">${rk(m)}</b><span style="display:grid;gap:4px"><span style="display:flex;align-items:baseline;gap:6px"><b style="font-size:16px">${esc(m.mc)}</b>${og(m.org)}<b style="margin-left:auto;font-size:18px">${af(val(m))} ac</b></span>${mt((100 * val(m)) / mx)}<em>${esc(m.party)} · ${esc(m.territory)}</em><em>${opS(m)} · ${nf(dy(m))} days, ${d1(pd(m))} a day · ${by === 'iot' ? 'sprayed' : 'IoT'}&nbsp;${af(oth(m))}</em></span>`,
        'mlp',
      );
    return `<div class="gr">${t.join('')}${pn(12, hd('Top 10 machines', `${bn}, ${span}. ${nf(W.ran)} of ${nf(A.n)} machines have sprayed. Open one for everything about it.`, tg + csv('top')) + list({ cols, nodes: L.map(m => ({ l: 'm', r: m })), min: 980, mline: ml }))}${nt(`Days = days with ${by === 'iot' ? 'IoT acres' : 'acres sprayed'} to ${dD()}. Per day = ${by === 'iot' ? 'IoT acres' : 'acres'} ÷ those days.`)}</div>`;
  }
  /* ---- Acre target ---- */
  const CAUC = { never: 'r', brk: 'p', idle: 'a', late: 'v', slow: 'b', ok: 't' };
  const CAUT = {
    never: 'Close its ticket, map an operator, check the device.',
    brk: 'Down with a ticket open. Push the ticket to close.',
    idle: 'No acres and no ticket. Ring the CI or FO.',
    late: 'Began well after the others. Watch its pace.',
    slow: 'Runs, but covers little ground a day.',
    ok: 'At its pace it gets there.',
  };
  const PJ = { track: ['On track', 't'], risk: ['At risk', 'a'], off: ['Off track', 'r'] };
  function pgTgt() {
    const W = w250Agg(),
      T = W.T,
      c = W.counts,
      n = c.all,
      po = W.pOver || {},
      pu = W.pUnder || {},
      rc = W.run.counts,
      rk = W.run.key,
      mob = U.mob,
      lbl = k => ({ over: `Reached ${nf(T)}` })[k] || (W.bands.find(b => b[0] === k) || [])[1];

    const set = pn(
      12,
      `<div style="display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap"><label style="display:flex;align-items:center;gap:10px;font-weight:600">Target <input class="inp num" data-fa="w250t" type="number" min="1" max="5000" inputmode="numeric" value="${T}" aria-label="Acres a machine"><em>acres a machine</em></label><span class="crow">${W250_PRESETS.map(p => chip('w250t', p, p, p === T)).join('')}</span>${mob ? '' : '<span class="vr"></span>'}<label style="display:flex;align-items:center;gap:10px;font-weight:600">By ${dtI(`data-fa="w250d" min="${dayAdd(W.D, 1)}" aria-label="By date"`, W.dl || '', '168px')}</label>${W.dl ? bt('w250d', '', 'Remove the date', 'btn') : seaEnd() > W.D ? bt('w250d', seaEnd(), 'By ' + dt(seaEnd()), 'btn') : ''}<span class="sp"></span><em style="font-size:13px">Kept on this device. Default ${W250_DEF} acres, no date.</em></div>`,
    );
    const pb = k => (100 * c[k]) / (n || 1),
      bn = ['over', 'near', 'mid', 'low', 'none'],
      on = W.bSel;
    const hero = pn(
      6,
      `<div style="display:flex;align-items:flex-end;gap:14px"><div><em>Machines at ${nf(T)} acres or more</em><div class="hu">${nf(c.over)}</div></div><span class="sp"></span><div style="text-align:right"><em>of ${nf(n)}</em><div class="hu" style="font-size:${mob ? 28 : 38}px">${pf(pb('over'))}</div></div></div><div style="display:flex;gap:3px;height:16px;margin:16px 0 10px">${bn
        .filter(k => c[k])
        .map(
          k =>
            `<i style="flex:${c[k]} 0 0px;min-width:4px;border-radius:5px;background:${{ over: '#10231b', near: '#7a3d00', mid: '#c55f07', low: '#fbc48f', none: '#fff' }[k]}"></i>`,
        )
        .join(
          '',
        )}</div><div class="gh" style="padding:0;gap:4px 16px">${bn.map(k => `<span><i class="dot" style="background:${{ over: '#10231b', near: '#7a3d00', mid: '#c55f07', low: '#fbc48f', none: '#fff' }[k]}"></i>${lbl(k)} <b>${nf(c[k])}</b></span>`).join('')}</div>`,
      'or col',
    );
    const tl = [
      kt(
        'Almost there',
        nf(c.near),
        '',
        `${lbl('near')}. ${W.pUnder ? 'Typical machine behind is ' + af(Math.round(W.medGo)) + ' ac short' : ''}`,
        'dg',
      ),
      kt('Behind', nf(c.under), '', c.under ? `not at ${nf(T)} yet, ${nf(c.near)} of them almost there` : 'every machine is past it'),
      kt(`Didn’t run ${dW()}`, nf(W.idleN), '', `of the ${nf(c.under)} not at ${nf(T)}`),
      kt('Reached ' + dW(), nf(W.newOnDay), '', W.medTaken != null ? `typical: ${nf(Math.round(W.medTaken))} days from first run to ${nf(T)}` : ''),
    ];
    const by = W.proj
      ? pn(
          12,
          `${hd(`Will they make ${nf(T)} by ${dt(W.dl)}?`, `${pl(W.left, 'day')} left after ${dD()}, each machine at its own rate so far`)}<div class="band" style="margin:0">${[
            ['Already there', c.over, '#128a55'],
            ['Will make it', W.proj.track, '#5fae86'],
            ['Close call', W.proj.risk, '#f0b429'],
            ['Won’t make it', W.proj.off, '#d6402a'],
          ]
            .map(
              ([l, v, k]) =>
                `<div><em><i class="dot" style="background:${k};width:10px;height:10px;margin-right:6px"></i>${l}</em><b>${nf(v)}</b><em>${pf((100 * v) / (n || 1))} of machines</em></div>`,
            )
            .join('')}</div>`,
        )
      : '';
    const mxc = Math.max(1, ...W250_CAUSES.map(([k]) => W.cc[k].n)),
      why = pn(
        6,
        `${hd(`Why ${nf(c.under)} are behind`, 'One main reason each. ' + (mob ? 'Tap' : 'Click') + ' one to list its machines.')}${W250_CAUSES.filter(
          ([k]) => W.cc[k].n || k !== 'ok',
        )
          .map(([k, l]) => {
            const x = W.cc[k],
              s = W.cSel.includes(k);
            return bt(
              'w2sel',
              'w250Why|' + k,
              `<div style="display:flex;align-items:center;gap:8px">${sq(CAUC[k])}<b style="font-weight:600">${l}</b><span class="sp"></span><b style="font-size:18px">${nf(x.n)}</b><em style="width:42px;text-align:right">${pf((100 * x.n) / (c.under || 1))}</em></div><div style="margin:5px 0 4px">${mt((100 * x.n) / mxc, CAUC[k])}</div><em style="font-size:13px">${CAUT[k]}</em>`,
              'rsn' + (s ? ' on' : ''),
              `aria-pressed="${s}"${x.n ? '' : ' disabled'}`,
            );
          })
          .join('')}`,
      );
    const dR = [
      ['Ran on, of the days possible', po.util, pu.util, pf, 100],
      ['Acres on a day it ran', po.pace, pu.pace, d1, null],
      ['Days in breakdown', po.brk, pu.brk, d1, null],
      ['Days idle, no ticket', po.idle, pu.idle, d1, null],
    ];
    const dif = pn(
      6,
      `${hd('What the machines that made it do differently', `${nf(po.n || 0)} that reached ${nf(T)} against ${nf(pu.n || 0)} that have not`)}<div class="tl" style="margin-bottom:6px"><span><i class="d" style="background:#128a55"></i>Reached</span><span><i class="d" style="background:#a9b7af"></i>Behind</span></div>${dR
        .map(([l, a, b, f, m]) => {
          const M = m || Math.max(a || 0, b || 0, 1);
          return `<div style="padding:11px 0;border-top:1px solid var(--ln)"><div style="font-weight:600;margin-bottom:6px">${l}</div>${[
            [a, 't'],
            [b, 'g'],
          ]
            .map(
              ([v, k]) =>
                `<div style="display:grid;grid-template-columns:minmax(0,1fr) 54px;gap:10px;align-items:center;margin-top:3px">${mt((100 * (v || 0)) / M, k)}<b style="text-align:right">${v == null ? '—' : f(v)}</b></div>`,
            )
            .join('')}</div>`;
        })
        .join('')}`,
    );
    const gl = state.w250GAll ? W.groups : W.groups.slice(0, mob ? 6 : 10),
      pk = new Set(W.pickOn),
      fld = W.by === 'am' ? 'w250Ams' : 'w250Terrs';
    const wh = pn(
      12,
      `${hd(
        'Where they are',
        `${mob ? 'Tap' : 'Click'} to keep only those in the list below. Several at once is fine.${pk.size ? ` <b>${pk.size} picked</b>` : ''}`,
        segc(
          'set2',
          [
            ['w250By|terr', 'By territory'],
            ['w250By|am', 'By AM'],
          ],
          'w250By|' + W.by,
        ) +
          segc(
            'set2',
            [
              ['w250GSort|over', 'Most reached'],
              ['w250GSort|gap', 'Furthest behind'],
            ],
            'w250GSort|' + (W.gs === 'gap' ? 'gap' : 'over'),
          ) +
          (pk.size ? bt('set2', fld + '|', 'Clear', 'btn') : ''),
      )}<div style="display:grid;grid-template-columns:${mob ? 'minmax(0,1fr)' : '1fr 1fr'};gap:0 32px">${gl
        .map(g => {
          const s = pk.has(g.key);
          return bt(
            'w2sel',
            fld + '|' + g.key,
            `<span class="ck${s ? ' on' : ''}">${s ? ic('ok', 13, 3) : ''}</span><span style="flex:1;min-width:0"><span style="display:flex;gap:8px;align-items:baseline"><b style="font-weight:600">${esc(g.none && W.by === 'am' ? 'No AM: operator not mapped' : g.name)}</b><em style="font-size:12.5px">${W.by === 'am' ? '' : stN(g.st)}</em><span class="sp"></span><span><b>${nf(g.b.over)}</b> of ${nf(g.n)} <em>${pf(g.pct)}</em></span></span>${mt(g.pct, 't')}<em style="font-size:12.5px">${g.top ? `main reason behind: ${W250_CAUSES.find(x => x[0] === g.top.k)[1].toLowerCase()} ${nf(g.top.n)}` : 'all of them reached it'}${W.gs === 'gap' ? ` · ${af(Math.round(g.go))} ac short in all` : ''}</em></span>`,
            'whr' + (s ? ' on' : ''),
            `aria-pressed="${s}"`,
          );
        })
        .join(
          '',
        )}</div>${W.groups.length > gl.length || state.w250GAll ? `<div style="padding-top:12px">${bt('tog', 'w250GAll', state.w250GAll ? 'Show fewer' : 'Show all ' + W.groups.length, 'btn')}</div>` : ''}`,
    );
    const lim = U.lim.tgt || (mob ? 12 : 40),
      L = W.list.slice(0, lim),
      stt = x =>
        x.i.band === 'over'
          ? '<b style="color:var(--t)">Reached</b> <span style="color:var(--mu)">' + dt(x.i.cross) + '</span>'
          : `${sq(CAUC[x.c.cause])} ${W250_CAUSES.find(q => q[0] === x.c.cause)[1]}`;
    const rowC = (l, h) =>
        `<div class="crow${mob ? ' sc' : ''}">${mob ? `<span style="font-size:13px;color:var(--mu)">${l}</span>` : `<span class="cl">${l}</span>`}${h}</div>`,
      isU = on.length === W.bands.length - 1 && !on.includes('over');
    const fil =
      rowC(
        'Target',
        bt('set2', 'w250Bands|', 'All <b>' + nf(n) + '</b>', 'chip' + (on.length ? '' : ' on2')) +
          bt('w2under', '', 'Not at ' + nf(T) + ' <b>' + nf(c.under) + '</b>', 'chip' + (isU ? ' on' : '')) +
          bn.map(k => chip('w2sel', 'w250Bands|' + k, lbl(k), on.includes(k) && !isU, c[k])).join(''),
      ) +
      rowC(
        'Reason',
        bt('set2', 'w250Why|', 'Any', 'chip' + (W.cSel.length ? '' : ' on2')) +
          W250_CAUSES.filter(([k]) => W.cc[k].n)
            .map(([k, l]) => chip('w2sel', 'w250Why|' + k, l, W.cSel.includes(k), W.cc[k].n, CAUC[k]))
            .join(''),
      ) +
      drChips(
        'w250Run',
        rk,
        rc,
        [
          ['all', 'Any'],
          ['ran', 'Ran ' + dW()],
          ['idle', 'Didn’t run ' + dW()],
          ['never', 'Never ran'],
        ],
        isY() ? 'Yesterday' : dD(),
      ) +
      rowC(
        'Days ran',
        bt('rund', 'w250RunD|', 'Any', 'chip' + (W.dSel.length ? '' : ' on2')) +
          W_RUND.map(([k, l]) => chip('rund', 'w250RunD|' + k, l, W.dSel.includes(k), W.dc[k])).join(''),
      );
    const cols = [
      { h: 'Machine', k: 'mc', f: { m: x => mcB(x.m) } },
      {
        h: 'Territory · operator',
        f: { m: x => `<b style="font-weight:600">${esc(x.m.territory)}</b><span class="tm" style="padding:0">${opS(x.m)}</span>` },
      },
      { h: 'Season IoT acres', k: 'ac', n: 1, f: { m: x => `<b>${af(x.i.v)}</b>${mt((100 * x.i.v) / T, x.i.band === 'over' ? 't' : 'o')}` } },
      { h: 'IoT ac ' + dD(), n: 1, f: { m: x => af(x.m.iotY) } },
      { h: 'Days ran', k: 'ran', n: 1, f: { m: x => `<b>${nf(x.i.ran)}</b> <em>of ${nf(x.i.poss)}</em>` } },
      { h: 'Reason', f: { m: x => `<span class="tn">${stt(x)}</span>` } },
      ...(W.proj
        ? [
            {
              h: 'By ' + dt(W.dl),
              f: { m: x => (x.i.band === 'over' ? '<em>there</em>' : x.pj ? `<span class="tn">${sq(PJ[x.pj.st][1])} ${PJ[x.pj.st][0]}</span>` : '') },
            },
          ]
        : []),
      {
        h: 'Short by',
        k: 'go',
        n: 1,
        f: {
          m: x =>
            x.i.band === 'over'
              ? '<em>—</em>'
              : `<b>${af(Math.round(x.i.go))}</b> ac<span class="tm" style="padding:0">${x.i.need != null ? pl(x.i.need, 'running day') + ' at its pace' : 'has not run'}</span>`,
        },
      },
    ];
    const ml = x =>
      bt(
        'mc',
        x.m.mc,
        `<span style="display:grid;gap:4px"><span style="display:flex;align-items:baseline;gap:6px"><b style="font-size:16px">${esc(x.m.mc)}</b>${og(x.m.org)}<b style="margin-left:auto;font-size:17px">${af(x.i.v)} ac</b></span>${mt((100 * x.i.v) / T, x.i.band === 'over' ? 't' : 'o')}<span style="font-size:14px">${stt(x)}${x.pj ? ' · ' + PJ[x.pj.st][0].toLowerCase() : ''}</span><em>${esc(x.m.territory)} · ${opS(x.m)}</em><em>${x.i.band === 'over' ? '' : `${af(Math.round(x.i.go))} ac short · `}ran ${nf(x.i.ran)} of ${nf(x.i.poss)} days · ${dD()} ${af(x.m.iotY)} ac</em></span>`,
        'mlp',
      );
    const lst = pn(
      12,
      `${hd(pl(W.list.length, 'machine'), `of ${nf(n)}, IoT acres to ${dD()}`, sel('w250Sort', W250_SORTS, W.sort, 'Sort machines by') + (W.filtered || pk.size ? bt('w2clr', '', 'Clear picks', 'btn') : '') + csv('tgt'))}${fil}<div style="height:10px"></div>${L.length ? list({ cols, nodes: L.map(x => ({ l: 'm', r: x })), sort: W.sort, sortAct: 'w2sort', min: 1080, mline: ml, nocut: 1 }) : emp('No machine matches these picks.')}${W.list.length > L.length ? `<div style="padding-top:12px">${bt('w2more', '', 'Show ' + Math.min(40, W.list.length - L.length) + ' more', 'btn')} <em style="margin-left:8px">${L.length} of ${nf(W.list.length)} shown</em></div>` : ''}`,
    );
    return `<div class="gr">${set}${hero}<div class="s6 ${mob ? 'k2' : 'qq'}">${tl.join('')}</div>${by}${why}${dif}${wh}${lst}${nt(`<b>How the reason is picked:</b> every idle day is counted at a normal day, ${W.P != null ? d1(W.P) + ' acres' : 'the usual acres'} (the middle machine’s acres on a running day). A day with a ticket open counts as breakdown, a day before its first run as a late start, any other as idle; a short running day counts what it missed. The largest of these is the reason. They are estimates.`)}</div>`;
  }
  /* ---- 500 Drive: finished on its last day; an earlier day picked in the Day filter still reads as a running drive ---- */
  function drRun(W, n, p, by) {
    const mob = U.mob,
      T = W.T,
      L = [
        ['Reached ' + T, W.done, '#10231b'],
        ['On pace', W.track, '#7a3d00'],
        ['Close call', W.close, '#fbc48f'],
        ['Behind pace', W.off, '#fff'],
      ],
      d = W.will - W.willP;
    return [
      pn(
        7,
        `<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><span class="fin">${pl(W.left, 'day')} left after ${dD()}</span><em>${T} IoT acres a machine by ${by}</em></div><div style="display:flex;align-items:flex-end;gap:14px"><div><div class="hu">${nf(W.will)}</div><em>of ${nf(n)} machines will make ${T} by ${by}</em></div><span class="sp"></span><div style="text-align:right"><div class="hu" style="font-size:${mob ? 28 : 38}px">${d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + -d : 'same'}</div><em>since the day before</em></div></div><div style="display:flex;gap:3px;height:16px;margin:16px 0 10px">${L.filter(
          x => x[1],
        )
          .map(x => `<i style="flex:${x[1]} 0 0px;min-width:4px;border-radius:5px;background:${x[2]}"></i>`)
          .join(
            '',
          )}</div><div class="gh" style="padding:0">${L.map(x => `<span><i class="dot" style="background:${x[2]}"></i>${x[0]} <b>${nf(x[1])}</b></span>`).join('')}</div>`,
        'or',
      ),
      pn(
        5,
        `<div style="display:grid;gap:12px"><h2 style="font-size:18px">${nf(W.done + W.canMake)} could still make it</h2><div style="color:#d6e6de;line-height:1.5">That is if every machine under ${T} runs every day from here at its own pace${W.P != null ? `, or a normal day’s ${d1(W.P)} acres if that is higher` : ''}. A machine on pace gets there at its rate so far. A close call reaches 80% or more of it.</div></div>`,
        'dg mid',
      ),
    ];
  }
  function pgDrive() {
    const W = w500Agg(),
      T = W.T,
      by = dt(W500.by),
      mob = U.mob,
      n = W.rows.length,
      at = m => {
        let v = 0;
        for (const d in m.sdays) if (d <= W500.by) v += m.sdays[d][4] || 0;
        return v;
      },
      R = W.rows.map(r => ({ r, v5: at(r.m) })),
      on5 = R.filter(x => x.v5 >= T).length,
      after = W.done - on5,
      near = W.rows.filter(r => r.st !== 'done' && r.v >= 400).length,
      off = n - W.done - near,
      p = v => (100 * v) / (n || 1);
    const L = [
      ['Reached by ' + by, on5, '#10231b'],
      ['Reached after it', after, '#7a3d00'],
      ['400 to 499 acres now', near, '#fbc48f'],
      ['Under 400', off, '#fff'],
    ];
    const run = W.left > 0 ? drRun(W, n, p, by) : null,
      hero = run
        ? run[0]
        : pn(
            7,
            `<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><span class="fin">${ic('ok', 14, 2.6)}Finished on ${by}</span><em>${T} IoT acres a machine</em></div><div style="display:flex;align-items:flex-end;gap:14px"><div><div class="hu">${nf(on5)}</div><em>of ${nf(n)} machines made ${T} by ${by}</em></div><span class="sp"></span><div style="text-align:right"><div class="hu" style="font-size:${mob ? 28 : 38}px">${nf(W.done)}</div><em>have it by ${dD()}</em></div></div><div style="display:flex;gap:3px;height:16px;margin:16px 0 10px">${L.filter(
              x => x[1],
            )
              .map(x => `<i style="flex:${x[1]} 0 0px;min-width:4px;border-radius:5px;background:${x[2]}"></i>`)
              .join(
                '',
              )}</div><div class="gh" style="padding:0">${L.map(x => `<span><i class="dot" style="background:${x[2]}"></i>${x[0]} <b>${nf(x[1])}</b></span>`).join('')}</div>`,
            'or',
          );
    const dl = W.rows.filter(r => r.v >= T && r.v - r.y < T).length,
      cd = {};
    W.rows.forEach(r => {
      const m = r.m,
        k = m.coMob || (m.co ? 'n:' + m.co.toLowerCase() : '~none');
      cd[k] = (cd[k] || 0) + (r.v >= T && r.v - r.y < T ? 1 : 0);
    });
    const nx = run
      ? run[1]
      : pn(
          5,
          `<div style="display:grid;gap:12px"><h2 style="font-size:18px">The date has passed</h2><div style="color:#d6e6de;line-height:1.5">No machine can still make it by ${by}. ${dl ? `${pl(dl, 'more machine')} reached ${T} ${dW()}.` : `No machine reached ${T} ${dW()}.`} The lists below still work: they hold every machine under ${T} that did not run ${dW()}.</div><div>${bt('go', 'tgt', 'Set the next target' + ic('arr', 16), 'cb or2')}</div></div>`,
          'dg mid',
        );
    const prf = pn(
      12,
      `<div style="display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap"><b style="font-size:24px;color:var(--t);line-height:1">${nf(W.back.length)}</b><span>${W.back.length === 1 ? 'machine' : 'machines'} under ${T} that did not run on ${dt(W.Dp)} ran ${dW()}, for <b>${af(W.backAc)} acres</b>.</span>${W.back
        .slice(0, mob ? 4 : 9)
        .map(r => bt('mc', r.m.mc, esc(r.m.mc), 'mcb'))
        .join(' ')}${W.back.length > (mob ? 4 : 9) ? `<em>and ${W.back.length - (mob ? 4 : 9)} more</em>` : ''}</div>`,
    );
    const tab = W.tab,
      LT = W.lists[tab],
      inf = W500_LISTS.find(x => x[0] === tab),
      dc = { fix: 'r', staff: 'a', use: 'b' },
      lim = state.w500All ? LT.length : Math.min(LT.length, mob ? 8 : 12);
    const todo = pn(
      12,
      `${hd('Three lists, one for each machine that did not run', `under ${T} acres and no IoT acres ${dW()}`, csv('drive'))}<div class="t3">${W500_LISTS.map(
        ([k, t, w]) => {
          const q = W.lists[k];
          return bt(
            'set2',
            'w500Tab|' + k,
            `<span style="display:flex;align-items:center;gap:8px">${sq(dc[k])}<b style="font-weight:600">${t}</b></span><b style="font-size:32px;line-height:1.1;letter-spacing:-.03em">${nf(q.length)}</b><em>${w}</em><em>about ${nf(Math.round(q.length * (W.P || 0)))} acres a day lost</em>`,
            't3b' + (k === tab ? ' on' : ''),
            `aria-pressed="${k === tab}"`,
          );
        },
      ).join('')}</div><div class="nt" style="padding:14px 0 6px"><b>${inf[1]}:</b> ${inf[3]}.</div>${
        LT.length
          ? LT.slice(0, lim)
              .map(r => {
                const m = r.m,
                  why =
                    tab === 'fix'
                      ? `Down ${pl(r.down || 0, 'day')}${r.tk && r.tk.tech ? ` · technician ${esc(r.tk.tech)}` : ' · no technician named'}`
                      : tab === 'staff'
                        ? `No operator mapped${m.co ? '' : ' · no CI on the sheet'}`
                        : r.ping
                          ? `Has an operator · ${m.lastPing ? 'no ping since ' + dt(m.lastPing) : 'never pinged'}`
                          : 'Has an operator, no ticket';
                const cl =
                  (tab === 'fix' && r.tk && r.tk.tech ? cbt('technician ' + r.tk.tech, r.tk.techMob, 'Technician') : '') +
                  (tab === 'use' ? cbt('the operator of ' + m.mc, m.opNum, 'Operator') : '') +
                  (m.co ? cbt('CI ' + m.co, m.coMob, 'CI', 'lt') : m.tmName ? cbt('TM ' + m.tmName, m.tmMob, 'TM', 'lt') : '');
                return `<div class="tdl"><div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap">${mcB(m)}<b style="margin-left:${mob ? 'auto' : '6px'}">${af(Math.round(r.v))} ac</b><em style="font-size:13px">${af(Math.round(T - r.v))} short</em></div><em style="font-size:13px">${why}</em><em style="display:block;font-size:13px">${esc(m.territory)} · ${esc(m.party)}${m.co ? ' · CI ' + esc(m.co) : ''}</em></div><div style="display:flex;gap:6px;flex-wrap:wrap">${cl}</div></div>`;
              })
              .join('')
          : emp('Nothing on this list.')
      }${LT.length > (mob ? 8 : 12) ? `<div style="padding-top:12px">${bt('tog', 'w500All', state.w500All ? 'Show fewer' : 'Show all ' + nf(LT.length), 'btn')}</div>` : ''}`,
    );
    const dlt = d => (d > 0 ? `<b style="color:var(--t)">▲ ${d}</b>` : d < 0 ? `<b class="tr">▼ ${-d}</b>` : '<em>same</em>'),
      cn = g => (g.none ? 'No CI: operator not mapped' : esc(g.name)),
      ch = g => (run ? g.d : cd[g.key] || 0),
      CS = run
        ? W.cis
        : W.cs === 'up'
          ? W.cis.slice().sort((a, b) => a.none - b.none || (cd[b.key] || 0) - (cd[a.key] || 0) || b.pct - a.pct)
          : W.cis,
      C = state.w500CiAll ? CS : CS.slice(0, mob ? 8 : 12);
    const cols = [
      { h: 'CI · AM', f: { c: g => nameC(cn(g), g.am ? 'AM ' + esc(g.am) : '') } },
      { h: 'Machines', n: 1, f: { c: g => nf(g.n) } },
      {
        h: run ? 'Will make it' : `Reached ${T}`,
        n: 1,
        c: run ? 'will make it' : `reached ${T}`,
        w: 1,
        f: { c: g => `<b>${nf(g.will)}</b> <em>of ${nf(g.n)}, ${pf(g.pct)}</em>${mt(g.pct, 't')}` },
      },
      { h: 'Since the day before', n: 1, c: 'change', f: { c: g => dlt(ch(g)) } },
      { h: 'Ran ' + dD(), n: 1, c: () => 'ran ' + dD(), f: { c: g => `${nf(g.ran)} <em>of ${nf(g.n)}</em>` } },
      { h: 'On the lists', n: 1, c: 'on the lists', f: { c: g => nf(g.onList) } },
      { h: '', c: 'call', top: 1, f: { c: g => (g.none ? '' : cbt('CI ' + g.name, g.mob, mob ? null : '', 'lt')) } },
    ];
    const ci = pn(
      12,
      `${hd(
        'CI scoreboard',
        `machines ${run ? 'that will make' : 'at'} ${T} acres, and the change since the day before`,
        segc(
          'set2',
          [
            ['w500CiSort|on', run ? 'Most on track' : 'Most reached'],
            ['w500CiSort|up', 'Most improved'],
          ],
          'w500CiSort|' + W.cs,
        ),
      )}${list({ cols, nodes: C.map(g => ({ l: 'c', r: g, key: g.key })), min: 900 })}${W.cis.length > (mob ? 8 : 12) ? `<div style="padding-top:12px">${bt('tog', 'w500CiAll', state.w500CiAll ? 'Show fewer' : 'Show all ' + W.cis.length + ' CIs', 'btn')}</div>` : ''}`,
    );
    return `<div class="gr">${hero}${nx}${prf}${todo}${ci}${nt(`A normal day is ${W.P != null ? d1(W.P) : '—'} acres: the middle machine’s IoT acres on a running day, among machines that ran 3 days or more. Acres lost a day = machines on the list × a normal day.`)}</div>`;
  }
  /* ---- Breakdowns ---- */
  function bars2({ W, H, S, names, fs = 12.5, stack }) {
    const n = S.length,
      ax = 22,
      top = 18,
      m = nice(Math.max(1, ...S.map(x => (stack ? x.b + x.c : Math.max(x.b, x.c))))),
      bw = W / n,
      Y = v => ((H - ax - top) * v) / m;
    let o = '';
    for (const g of [m / 2, m]) {
      const y = H - ax - Y(g);
      o += `<line x1="0" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" class="gl"/><text x="0" y="${(y - 4).toFixed(1)}" class="ax" font-size="${fs}">${nf(g)}</text>`;
    }
    const ev = Math.max(1, Math.ceil(n / (W > 600 ? 6 : 4)));
    S.forEach((x, i) => {
      const X = i * bw,
        g = Math.min(2, bw * 0.2),
        r = (a, w, v, b, c) =>
          v > 0
            ? `<rect x="${a.toFixed(1)}" y="${(H - ax - Y(b) - Math.max(1.5, Y(v))).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1.5, Y(v)).toFixed(1)}" rx="1.2" fill="${c}"/>`
            : '';
      o += stack
        ? r(X + g / 2, bw - g, x.b, 0, names[0][0]) + r(X + g / 2, bw - g, x.c, x.b, names[1][0])
        : r(X + g / 2, (bw - g) / 2, x.b, 0, names[0][0]) + r(X + bw / 2, (bw - g) / 2, x.c, 0, names[1][0]);
      o += `<rect x="${X.toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H - ax}" fill="transparent" data-tip="${esc(x.t)}"/>`;
      if (i % ev === 0 && (n - 1 - i) * bw > fs * 6.4) o += `<text x="${X.toFixed(1)}" y="${H - 5}" class="ax" font-size="${fs}">${dt(x.d)}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(names.map(x => x[1]).join(', '))}" style="display:block">${o}<text x="${W}" y="${H - 5}" text-anchor="end" class="ax on" font-size="${fs}">${dt(S[n - 1].d)}</text></svg>`;
  }
  function pgBd() {
    if (!WTK.loaded)
      return WTK.pending
        ? skel('the breakdown tickets', null)
        : `<div class="gr">${pn(12, `<div class="emp"><b style="font-size:18px;color:var(--tx)">The breakdown tickets did not load.</b><br>The other pages use the breakdown mark on the machine sheet until they do.<br>${ba('refresh', 'Try again', 'btn')}</div>`)}</div>`;
    const W = wbdAgg(),
      A = W.A,
      D = W.D,
      mob = U.mob,
      nw = W.newD.length,
      cl = W.closedD.length,
      op = W.openEnd.length,
      net = nw - cl,
      pv = W.prev;
    if (!W.all.length) return `<div class="gr">${pn(12, emp('No breakdown tickets match these filters.', 'clear'))}</div>`;
    const v = net > 0 ? `The open pile grew by ${net}` : net < 0 ? `The open pile shrank by ${-net}` : 'The open pile held level',
      ag = W.buckets.map((b, i) => [b.n, ['g', 'a', 'r'][i], b.l]);
    const hero = pn(
      5,
      `<em>Open at the end of ${dD()}</em><div style="display:flex;align-items:flex-end;gap:14px"><div class="hu">${nf(op)}</div><span class="sp"></span>${pv ? `<div style="text-align:right"><em>end of ${dt(pv.d)}</em><div class="hu" style="font-size:${mob ? 28 : 38}px">${nf(pv.op)}</div></div>` : ''}</div><div style="margin-top:14px;font-weight:700;font-size:17px">${net > 0 ? '▲ ' : net < 0 ? '▼ ' : ''}${v} ${dW()}</div><em style="display:block">${nf(nw)} new, ${nf(cl)} closed${W.sameDay ? `, ${nf(W.sameDay)} of them opened the same day` : ''}. On ${nf(W.mcOpen)} of ${nf(A.n)} machines.</em>`,
      'or',
    );
    const car = pn(
      4,
      `<div style="display:flex;align-items:flex-end;gap:12px"><div><span style="font-weight:600">Carried over from earlier days</span><b class="nn" style="display:block;margin-top:4px">${nf(W.carried.length)}</b></div></div>${
        W.carried.length
          ? `<div style="margin:12px 0 8px">${stk(
              ag.map(x => [x[0], x[1]]),
              12,
            )}</div>${ag.map(([n, k, l]) => `<div style="display:flex;gap:8px;align-items:center;padding:3px 0">${sq(k)}<span>open ${l}</span><span class="sp"></span><b>${nf(n)}</b></div>`).join('')}`
          : '<em>Nothing older than the day.</em>'
      }`,
    );
    const t3 = pn(
      3,
      `<div style="display:grid;gap:14px">${[
        ['New ' + dW(), nf(nw), pv ? `${nf(pv.nw)} on ${dt(pv.d)}` : ''],
        ['Closed ' + dW(), nf(cl), pv ? `${nf(pv.cl)} on ${dt(pv.d)}` : ''],
        [
          'Time to fix',
          W.fixMed == null ? '—' : W.fixMed === 0 ? 'Same day' : pl(W.fixMed % 1 ? W.fixMed.toFixed(1) : W.fixMed, 'day'),
          `typical of ${nf(W.closedAll.length)} closed since ${dt(W.first)}`,
        ],
      ]
        .map(
          ([l, b, s]) =>
            `<div><em>${l}</em><div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><b style="font-size:26px;letter-spacing:-.02em;line-height:1.15">${b}</b><em style="font-size:13px">${s}</em></div></div>`,
        )
        .join('')}</div>`,
      'full',
    );
    const dim = mob ? { W: mw(334), H: 150 } : { W: 640, H: 190 },
      S = W.series,
      N1 = [
        ['#d6402a', 'New'],
        ['#128a55', 'Closed'],
      ],
      N2 = [
        ['#f3a193', 'Carried over'],
        ['#d6402a', 'Opened that day'],
      ];
    const c1 = pn(
        6,
        hd('New and closed, day by day', '', lgd(N1)) +
          bars2({ ...dim, S: S.map(x => ({ d: x.d, b: x.nw, c: x.cl, t: `${dt(x.d)}\n${x.nw} new, ${x.cl} closed` })), names: N1 }),
      ),
      c2 = pn(
        6,
        hd('Open at the end of each day', '', lgd(N2)) +
          bars2({
            ...dim,
            S: S.map(x => ({ d: x.d, b: x.co, c: x.op - x.co, t: `${dt(x.d)}\n${x.op} open: ${x.co} carried over, ${x.op - x.co} opened that day` })),
            names: N2,
            stack: 1,
          }),
      );
    const tk = (t, wt) => {
      const a = W.age(t),
        o = !t.close || t.close > D,
        two = W.openPer[t.m.mc] > 1,
        took = !o ? wtkDayN(t.open, t.close) : 0;
      return `<div class="tkl"><span class="tag ${o ? (a >= 7 ? 'tg-r' : a >= 3 ? 'tg-a' : 'tg-n') : 'tg-t'}">${o ? (a === 0 ? 'New' : pl(a, 'day')) : 'Closed'}</span><div style="flex:1;min-width:0">${mcB(t.m)}${two ? ` <span class="tag tg-r">${W.openPer[t.m.mc]} open tickets</span>` : ''}<em style="display:block;font-size:13px">${esc(t.m.territory)} · ${esc(t.m.party)}</em></div>${wt && !mob ? `<div style="width:200px;font-size:13.5px">${esc(t.tech || 'No technician named')}</div>` : ''}<em style="font-size:13px;${mob ? 'flex:1 0 100%;margin-top:-6px;padding-left:74px' : 'width:300px;text-align:right'}">${wt && mob ? esc(t.tech || 'No technician named') + '<br>' : ''}Opened ${dt(t.open)}${o ? '' : ` · closed ${dt(t.close)}${took ? ', took ' + pl(took, 'day') : ' the same day'}`} · ticket ${esc(t.id)}</em>${wt && t.tech && !mob ? cbt('technician ' + t.tech, t.techMob, '', 'lt') : ''}</div>`;
    };
    const cols = [
      {
        h: 'Technician',
        k: 'name',
        f: {
          t: g => nameC(esc(g.name), `${pl(g.assigned, 'ticket')} since ${dt(g.first)}`, g.tag ? `<span class="tag tg-n">${esc(g.tag)}</span>` : ''),
        },
      },
      { h: 'New ' + dD(), n: 1, c: () => 'new ' + dD(), o: 3, f: { t: g => nf(g.newD) } },
      { h: 'Closed ' + dD(), k: 'closedD', n: 1, c: () => 'closed ' + dD(), o: 1, f: { t: g => `<b>${nf(g.closedD)}</b>` } },
      { h: 'Closed overall', k: 'closedAll', n: 1, c: 'closed overall', o: 2, f: { t: g => `<b>${nf(g.closedAll)}</b>` } },
      { h: 'Average a day', k: 'avg', n: 1, c: 'average a day', o: 4, f: { t: g => g.avg.toFixed(1) } },
      { h: 'Open now', k: 'open', n: 1, c: 'open now', o: 5, f: { t: g => (g.open ? `<b class="tr">${nf(g.open)}</b>` : '0') } },
      {
        h: 'Oldest open',
        k: 'oldest',
        n: 1,
        c: 'oldest open',
        o: 6,
        f: { t: g => (g.oldest == null ? '<em>—</em>' : g.oldest === 0 ? 'new' : pl(g.oldest, 'day')) },
      },
      { h: '', c: 'call', top: 1, f: { t: g => (g.none ? '' : cbt('technician ' + g.name, g.mob, mob ? null : '', 'lt')) } },
    ];
    const nodes = W.techs.map(g => ({
      l: 't',
      r: g,
      key: g.key,
      act: 'wbdexp',
      open: !!(state.wbdOpen || {})[g.key],
      more: 'tickets',
      kids: () => [
        {
          h: `<div style="color:var(--tx);font-size:14px">${g.openList.length ? `<div class="nt" style="padding:0 0 4px">Open at the end of ${dD()}, oldest first</div>${g.openList.map(t => tk(t)).join('')}` : ''}${g.closedDList.length ? `<div class="nt" style="padding:8px 0 4px">Closed ${dW()}</div>${g.closedDList.map(t => tk(t)).join('')}` : ''}${!g.openList.length && !g.closedDList.length ? `<div class="nt" style="padding:0">Nothing open and nothing closed ${dW()}. ${nf(g.closedAll)} closed since ${dt(g.first)}.</div>` : ''}</div>`,
        },
      ],
    }));
    const te = pn(
      12,
      hd(
        'Technicians',
        `${nf(W.techs.filter(g => !g.none).length)}. Output is tickets closed; the average is tickets closed ÷ days since the first ticket. Open a name for the tickets.`,
        sel('wbdSort', WBD_SORTS, W.sort, 'Sort technicians by') + csv('bd'),
      ) + list({ cols, nodes, sort: W.sort, sortAct: 'wbdsort', min: 980 }),
    );
    const sh = state.wbdAll ? W.carried : W.carried.slice(0, 15),
      old = W.carried.length
        ? pn(
            12,
            `${hd('Still open from earlier days, oldest first', `${pl(W.carried.length, 'ticket')} opened before ${dD()} and not closed by its end.${W.multi ? ` ${pl(W.multi, 'machine has', 'machines have')} two open tickets at once: fix on the sheet.` : ''}`)}${sh.map(t => tk(t, 1)).join('')}${W.carried.length > 15 ? `<div style="padding-top:12px">${bt('tog', 'wbdAll', state.wbdAll ? 'Show the oldest 15' : 'Show all ' + W.carried.length, 'btn')}</div>` : ''}`,
          )
        : '';
    return `<div class="gr">${hero}${car}${t3}${c1}${c2}${te}${old}${nt('One ticket is one breakdown, with the day it opened and the day it closed. The breakdown figures on the other pages read these same tickets.')}</div>`;
  }
  /* ---- Dry run: this season against last, read by territory ---- */
  const k2 = v => (v == null || !isFinite(v) ? '—' : (+v).toFixed(2));
  function pgDry() {
    if (!WDR.loaded) return WDR.error && !WDR.loading ? failed('The dry run sheet', 'wdrretry') : skel('the dry run sheet', null);
    const Z = wdrAgg(),
      C = Z.C,
      P = Z.P,
      mob = U.mob,
      ly =
        Z.ly === 'same' ? `${dt(WDR.prevFirst)} to ${dt(WDR.curLast)} ${WDR.prevFirst.slice(0, 4)}` : `${dt(WDR.prevFirst)} to ${dty(WDR.prevLast)}`,
      nw = (o, l, k) => `${bt('wdrlyx', k, (o ? ic('ok', 14, 2.6) : '') + l, 'chip' + (o ? ' on' : ' cut'), `aria-pressed="${o}"`)}`;
    const ctl = `<div class="fb">${[
      ['wdrSt', 'State', [['', 'All states'], ...Z.sts.map(s => [s, s])], Z.st],
      ['wdrOrg', 'Assigned to', [['ALL', 'All companies'], ...Z.orgs.map(s => [s, s])], Z.org],
    ]
      .map(
        ([k, l, o, c]) =>
          `<div>${bt('menu', 'd' + k, `<span><em>${l}</em>${esc((o.find(x => x[0] === c) || o[0])[1])}</span>${ic('ch', 15)}`, 'fbt' + (c && c !== 'ALL' ? ' set' : ''), `aria-expanded="${U.menu === 'd' + k}"`)}${U.menu === 'd' + k ? `<div class="pop">${o.map(([v, t]) => bt('set2', k + '|' + v, `<span>${esc(t)}</span>${v === c ? ic('ok', 16) : ''}`, 'op' + (v === c ? ' on' : ''))).join('')}</div>` : ''}</div>`,
      )
      .join(
        '',
      )}<div class="lyc" style="flex:3 1 auto;background:#fff;border-radius:14px;padding:6px 14px;align-items:center;gap:8px;flex-wrap:wrap"><em style="display:inline;font-size:13px">Last year counts</em>${Z.lyOrgs.map(([k, n]) => nw(!Z.lyEx.includes(k), `${esc(k)} <b>${nf(n)}</b>`, k)).join('')}</div>${Z.narrowed ? bt('wdrclr', '', ic('x', 15) + 'Clear', 'clr') : ''}</div>`;
    if (!Z.rows.length)
      return (
        ctl +
        `<div class="gr">${pn(12, emp('No machine matches.') + `<div style="text-align:center">${bt('wdrclr', '', 'Clear', 'btn')}</div>`)}</div>`
      );
    const chg = (a, b, f, g, u) => {
      if (a == null || b == null || !b) return 'no last year';
      const d = a - b;
      if (Math.abs(d) < 0.005) return 'same as last year';
      return `<b style="${g ? `color:${d < 0 ? '#4fe39f' : '#ffb066'}` : ''}">${d < 0 ? '▼' : '▲'} ${f(Math.abs(d))} (${d > 0 ? '+' : '−'}${Math.abs(Math.round((100 * d) / b))}%)</b>`;
    };
    const r0 = v => nf(Math.round(v)),
      big = pn(
        5,
        `<em>Dry run km for every acre sprayed</em><div style="display:flex;align-items:flex-end;gap:14px"><div class="hu">${k2(C.kmAc)}</div><span class="sp"></span><div style="text-align:right"><em>Last year</em><div class="hu" style="font-size:${mob ? 28 : 38}px">${k2(P.kmAc)}</div></div></div><div style="margin-top:12px;font-weight:700;font-size:16px">${C.kmAc < P.kmAc ? '▼' : '▲'} ${k2(Math.abs(C.kmAc - P.kmAc))} km ${C.kmAc < P.kmAc ? 'less' : 'more'} for each acre than last year</div><em>${r0(C.ac)} acres this year, ${r0(P.ac)} last. Lower is better.</em><div style="margin-top:16px">${[
          ['This year', C.kmAc, '#10231b'],
          ['Last year', P.kmAc, '#fbc48f'],
        ]
          .map(
            ([l, v, c]) =>
              `<div style="display:grid;grid-template-columns:74px minmax(0,1fr);gap:10px;align-items:center;margin-top:8px"><em>${l}</em><i style="display:block;height:14px;border-radius:5px;background:${c};width:${((100 * (v || 0)) / Math.max(C.kmAc || 0, P.kmAc || 0, 0.01)).toFixed(1)}%"></i></div>`,
          )
          .join('')}</div>`,
        'or col',
      );
    const T = [
      ['Dry run km', r0(C.km), r0(P.km), chg(C.km, P.km, r0), `${nf(C.n)} machines ran this year, ${nf(P.n)} last`],
      ['Km a running machine', r0(C.kmMc), r0(P.kmMc), chg(C.kmMc, P.kmMc, r0), 'dry run km ÷ machines that ran'],
      ['Acres a running machine', r0(C.acMc), r0(P.acMc), chg(C.acMc, P.acMc, r0), 'acres sprayed ÷ machines that ran'],
      ['Km a running day', d1(C.kmRun), d1(P.kmRun), chg(C.kmRun, P.kmRun, d1), `${nf(C.rDays)} running days this year, ${nf(P.rDays)} last`],
    ];
    const four = `<div class="s7 ${mob ? 'k2' : 'qq'}">${T.map(([l, a, b, c, s]) => kt(l, a, '', `Last year ${b} · ${c}<br>${s}`)).join('')}</div>`;
    const sh = s => (/^madhya/i.test(s) ? 'MP' : s),
      nm = (p, m = 2) =>
        p
          .slice(0, m)
          .map(x => x[0])
          .join(', ') + (p.length > m ? ` +${p.length - m}` : ''),
      fg = (a, b, x = '') => `<b>${a}</b>${x}<em class="lyr">${mob ? 'last year ' : ''}${b}</em>`,
      ar = (a, b) =>
        a == null || b == null || Math.abs(a - b) < 0.005 ? '' : a < b ? ' <span style="color:var(--t)">▼</span>' : ' <span class="tr">▲</span>';
    const V = {
        n: x => (x ? nf(x.n) : '—'),
        km: x => (x && x.rDays ? r0(x.km) : '—'),
        kmMc: x => (x && x.kmMc != null ? r0(x.kmMc) : '—'),
        acMc: x => (x && x.acMc != null ? r0(x.acMc) : '—'),
        kmAc: x => (x && x.kmAc != null ? k2(x.kmAc) : '—'),
        kmRun: x => (x && x.kmRun != null ? d1(x.kmRun) : '—'),
      },
      gc = g => (g.lyOnly ? null : g.c);
    const G = (k, f) => ({
        g: g =>
          k === 'kmAc'
            ? fg(V.kmAc(g.few ? null : gc(g)), V.kmAc(g.p), g.few || g.lyOnly ? '' : ar(g.c.kmAc, g.p && g.p.kmAc))
            : fg(V[k](gc(g)), V[k](g.p)),
        r: f,
      }),
      pr = r => (r.p && r.p.rDays ? r.p : null),
      few = r => (r.c.rDays < WDR_FEW ? null : r.c);
    const cols = [
      {
        h: 'Territory',
        k: 'name',
        f: {
          g: g =>
            `<span class="tn"><!--c--><b class="t1">${esc(g.name)}</b></span><span class="tm" style="max-width:400px;white-space:normal">${g.lyOnly ? 'No machine here this year' : g.orgs.map(([k, n]) => esc(k) + ' ' + nf(n)).join(' · ')}</span><span class="tm" style="max-width:400px;white-space:normal">${g.p ? `Last year: ${pl(g.nPrev, 'machine')}, ran in ${esc(nm(g.lySt.map(([k, n]) => [sh(k), n])))} · ${esc(nm(g.lyOrg))}` : 'Last year: no machine sprayed here'}</span>${g.few && !g.lyOnly ? `<span class="tm">Only ${pl(g.c.rDays, 'running day')} this year, so no km per acre</span>` : ''}`,
          r: r =>
            nameC(
              `${esc(r.o.mc)} ${og(r.o.cur.org)}`,
              r.o.prev ? `Last year: ${esc(r.o.prev.terr)} · ${esc(sh(r.o.prev.stMain))} · ${esc(r.o.prev.org)}` : 'New this year',
            ),
        },
      },
      {
        h: 'Machines ran',
        k: 'mc',
        n: 1,
        c: x => (x === 0 ? 'machines ran' : 'days ran'),
        f: G('n', r => fg(pl(r.c.rDays, 'day'), pr(r) ? pl(pr(r).rDays, 'day') : '—')),
      },
      { h: 'Dry run km', k: 'km', n: 1, c: 'dry run km', f: G('km', r => fg(V.km(r.c), V.km(pr(r)))) },
      { h: 'Km a machine', k: 'kmmc', n: 1, c: 'km a machine', f: G('kmMc', () => '') },
      { h: 'Acres a machine', k: 'acmc', n: 1, c: 'acres a machine', f: G('acMc', r => fg(r0(r.c.ac), pr(r) ? r0(pr(r).ac) : '—')) },
      {
        h: 'Km per acre',
        k: 'kmac',
        n: 1,
        c: 'km per acre',
        f: G('kmAc', r => fg(V.kmAc(few(r)), V.kmAc(pr(r)), few(r) ? ar(r.c.kmAc, pr(r) && pr(r).kmAc) : '')),
      },
      { h: 'Km a running day', k: 'kmrun', n: 1, c: 'km a running day', f: G('kmRun', r => fg(V.kmRun(r.c), V.kmRun(pr(r)))) },
    ];
    const gs = state.wdrAll ? Z.groups : Z.groups.slice(0, WDR_ROWS),
      nodes = gs.map(g => ({
        l: 'g',
        r: g,
        key: g.key,
        act: g.list.length ? 'wdrexp' : '',
        open: state.wdrOpen === g.key && g.list.length,
        more: pl(g.list.length, 'machine'),
        kids: () => g.list.map(r => ({ l: 'r', r })),
      }));
    const tb = pn(
      12,
      `${hd(
        'Territories',
        `This year on top, last year in the same territory under it. ▼ green means fewer km per acre than last year. Open one for its machines.`,
        segc(
          'set2',
          [
            ['wdrLy|same', 'Last year, same dates'],
            ['wdrLy|all', 'Whole season'],
          ],
          'wdrLy|' + Z.ly,
        ) +
          sel('wdrSort', WDR_SORTS, Z.sort, 'Sort by') +
          csv('dry'),
      )}${list({ cols, nodes, sort: Z.sort, sortAct: 'wdrsort', min: 1080 })}${Z.groups.length > WDR_ROWS ? `<div style="padding-top:12px">${bt('tog', 'wdrAll', state.wdrAll ? 'Show fewer' : 'Show all ' + Z.groups.length, 'btn')}</div>` : ''}`,
    );
    return `${ctl}<div class="gr">${big}${four}${nt(`<b>Last year is read by territory.</b> ${nf(P.n)} machines ran in the same territories last season (${ly}), against ${nf(C.n)} this season (${dt(WDR.curFirst)} to ${dt(WDR.curLast)})${Z.nLyOnly ? `, including ${pl(Z.nLyOnly, 'territory that ran only last year', 'territories that ran only last year')}, listed last` : ''}.${Z.lyEx.length ? ` Last year leaves out ${esc(Z.lyEx.join(' and '))}; this year is unchanged.` : ''}`)}${tb}${nt(`Dry run km = km driven on days the machine sprayed. A day over ${WDR_TRANSPORT} km is a move, not a dry run, and is left out: ${pl(C.tDays + P.tDays, 'day')}, ${r0(C.tKm + P.tKm)} km. A territory or machine with fewer than ${WDR_FEW} running days shows no km per acre.`)}</div>`;
  }

  /* ---- Cumulative ---- */
  const SC = ['#a9b7af', '#0d3b2b', '#e8690b'],
    vs2 = (a, b, f, u, up, dn) => {
      if (a == null || !b) return '';
      const d = a - b,
        p = Math.round((100 * Math.abs(d)) / b),
        g = d >= 0;
      return { g, t: `${g ? '▲' : '▼'} ${f(Math.abs(d))}${u} (${p}%) ${g ? up : dn}` };
    };
  const vtag = (x, l, dk) => (x ? `<span class="vtg ${x.g ? 'g' : 'b'}${dk ? ' dk' : ''}">${x.t} ${l}</span>` : '');
  function cumD() {
    const st = ['HR', 'PB'].includes(state.wsnSt) ? state.wsnSt : 'ALL',
      sts = st === 'ALL' ? ['HR', 'PB'] : [st],
      SS = wsnSeasons(),
      lo = wsnLastOff(),
      cl = (v, a, b) => Math.max(a, Math.min(b, v)),
      from = cl(state.wsnFrom == null ? WSN_FROM0 : +state.wsnFrom, 0, WSN_N - 1),
      to = Math.max(from, cl(state.wsnTo == null ? Math.max(from, lo) : +state.wsnTo, 0, WSN_N - 1)),
      edge = lo >= from ? Math.min(to, lo) : to,
      has = lo >= from,
      c = SS.length - 1;
    const D = SS.map(s => wsnDaily(st, s.y, s.cur ? lo : null)),
      M = SS.map(s => wsnDaily(st, s.y, s.cur ? lo : null, WSN.M)),
      C = D.map(d => {
        const o = new Array(WSN_N).fill(null);
        let a = 0;
        for (let i = from; i < WSN_N; i++) {
          if (d[i] == null) break;
          a += d[i];
          o[i] = a;
        }
        return o;
      }),
      R = M.map((m, i) => m.map((n, o) => (n > 0 && D[i][o] != null ? D[i][o] / n : null)));
    const ag = SS.map((s, i) => {
      let a = 0,
        n = 0,
        pk = -1,
        po = from;
      for (let o = from; o <= edge; o++) {
        a += D[i][o] || 0;
        const v = M[i][o] || 0;
        n += v;
        if (v > pk) {
          pk = v;
          po = o;
        }
      }
      return { a, n, rpm: n ? a / n : null, md: n / (edge - from + 1), pk, po };
    });
    return { st, sts, SS, lo, from, to, edge, has, c, D, M, C, R, ag, nm: st === 'ALL' ? 'Haryana + Punjab' : stN(st) };
  }
  function pgCum() {
    if (!WSN.loaded) return WSN.error && !WSN.loading ? failed('The seasons tab', 'wsnretry') : skel('the seasons tab', null);
    const X = cumD(),
      { SS, c, edge, from, to, C, D, M, R, ag, sts, st } = X,
      mob = U.mob,
      L = wsnLbl,
      ord = [c, c - 1, c - 2],
      y = wsnCurYear(),
      rg = `${L(from)} to ${L(edge)}`;
    const dIn = (k, lab, o) =>
      `<label style="display:flex;align-items:center;gap:9px;font-weight:600;${mob ? 'justify-content:space-between' : ''}">${lab}${dtI(`data-fa="wsnd" data-k="${k}" min="${wsnDate(y, 0)}" max="${wsnDate(y, WSN_N - 1)}" aria-label="${lab}"`, wsnDate(y, o), mob ? '190px' : '168px')}</label>`;
    const set = pn(
      12,
      `<div style="display:flex;align-items:center;gap:12px 18px;flex-wrap:wrap">${segc(
        'set2',
        [
          ['wsnSt|ALL', 'HR + PB'],
          ['wsnSt|HR', 'Haryana'],
          ['wsnSt|PB', 'Punjab'],
        ],
        'wsnSt|' + st,
        'dk',
      )}<div style="${mob ? 'display:grid;gap:8px;width:100%' : 'display:flex;gap:18px'}">${dIn('wsnFrom', 'From', from)}${dIn('wsnTo', 'To', to)}</div>${from !== WSN_FROM0 || state.wsnTo != null ? bt('wsnrs', '', 'Reset dates', 'btn') : bt('wsnfull', '', 'Whole season', 'btn')}<span class="sp"></span><em style="font-size:13px">Every season on the same dates. Acres here are booked acres, Bayer included.</em></div>`,
    );
    if (!X.has) return `<div class="gr">${set}${pn(12, emp('This season has no acres in this range yet.'))}</div>`;
    const a = C[c][edge],
      W1 = mob ? mw(330) : 860,
      H1 = mob ? 230 : 372,
      S = (V, w = 2.2) => [c - 2, c - 1, c].map(i => ({ v: V[i], c: SC[i], w: i === c ? 3.2 : w, name: SS[i].label, dot: i === c }));
    const hero = pn(
      4,
      `<div><em>Acres since ${L(from)}, ${X.nm}</em><div class="hu" style="font-size:${mob ? 52 : 58}px">${af(Math.round(a))}</div><div style="display:grid;gap:7px;margin:14px 0 18px;justify-items:start">${[
        c - 1,
        c - 2,
      ]
        .map(i =>
          vtag(
            vs2(a, C[i][edge], v => nf(Math.round(v)), ' ac', 'ahead of', 'behind'),
            SS[i].label,
          ),
        )
        .join(
          '',
        )}</div></div><div>${ord.map(i => `<div class="snr"><i style="background:${i === c ? '#10231b' : i === c - 1 ? '#7a3d00' : '#fbc48f'}"></i><span>${SS[i].label}${i === c ? ' <em>this season</em>' : ''}</span><b>${af(Math.round(C[i][edge]))}</b><span class="mt" style="flex:1 0 100%;background:#d96a0c"><u style="display:block;height:100%;border-radius:3px;background:${i === c ? '#10231b' : i === c - 1 ? '#7a3d00' : '#fbc48f'};width:${((100 * C[i][edge]) / Math.max(...ord.map(j => C[j][edge] || 1))).toFixed(1)}%"></u></span>${i !== c && to > edge ? `<em style="flex:1 0 100%;padding-left:22px;font-size:13px">${af(Math.round(C[i][to]))} ac by ${L(to)}</em>` : ''}</div>`).join('')}<em style="display:block;margin-top:12px;font-size:13px">All read on ${L(edge)}.</em></div>`,
      'or col',
    );
    const chart = pn(
      8,
      hd('Cumulative acres', `${X.nm}, ${L(from)} to ${L(to)}`, lgd(ord.map(i => [SC[i], SS[i].label]))) +
        lines({ W: W1, H: H1, S: S(C), n: to, x0: from, lab: L, f: v => nf(Math.round(v)), unit: 'ac', mark: to > edge ? edge : null }),
    );
    const fleet = WRET.machines.filter(m => sts.includes(m.st)).length,
      pf0 = WSN_MCN[SS[c - 1].y] ? sts.reduce((q, k) => q + WSN_MCN[SS[c - 1].y][k], 0) : 0,
      pc = fleet ? a / fleet : 0,
      pp = pf0 ? C[c - 1][edge] / pf0 : null,
      pm = vs2(pc, pp, d1, ' ac', 'more than', 'less than');
    const cmp = (rows, mx) =>
      rows
        .map(
          ([i, v, big, s]) =>
            `<div style="padding:10px 0;border-top:1px solid var(--ln)"><div style="display:flex;align-items:baseline;gap:9px"><i class="dot" style="background:${SC[i]};width:10px;height:10px"></i><span style="font-weight:600">${SS[i].label}</span><span class="sp"></span><b style="font-size:24px;letter-spacing:-.02em">${big}</b></div><div style="margin:4px 0 5px"><span class="mt"><i style="background:${SC[i]};width:${((100 * v) / mx).toFixed(1)}%"></i></span></div><em style="font-size:13px">${s}</em></div>`,
        )
        .join('');
    const apm = pn(
      4,
      `${hd('Acres per machine', rg + (pf0 ? ' in both seasons' : ''))}${vtag(pm, SS[c - 1].label)}<div style="margin-top:10px">${cmp([[c, pc, d1(pc) + ' <em style="font-size:14px">ac</em>', `${af(Math.round(a))} ac ÷ ${nf(fleet)} machines, Bayer included`], ...(pf0 ? [[c - 1, pp, d1(pp) + ' <em style="font-size:14px">ac</em>', `${af(Math.round(C[c - 1][edge]))} ac ÷ ${nf(pf0)} machines${st === 'ALL' ? `, Haryana ${nf(WSN_MCN[SS[c - 1].y].HR)} + Punjab ${nf(WSN_MCN[SS[c - 1].y].PB)}` : ''}`]] : [])], Math.max(pc, pp || 0) || 1)}${pf0 ? '' : `<em>No machine count is kept for ${SS[c - 1].label}.</em>`}</div>`,
    );
    const tot = D.map(d => {
        let q = 0;
        for (let o = from; o <= edge; o++) q += d[o] || 0;
        return q;
      }),
      day = pn(
        8,
        hd(
          'Acres sprayed each day',
          `The same dates in each season. ${mob ? 'Tap' : 'Point at'} a day for its figures.`,
          lgd(ord.map(i => [SC[i], SS[i].label + ' <b style="color:var(--tx)">' + nf(Math.round(tot[i])) + '</b>'])),
        ) + lines({ W: W1, H: mob ? 210 : 262, S: S(D, 1.8), n: to, x0: from, lab: L, f: v => nf(Math.round(v)), unit: 'ac' }),
      );
    const W2x = mob ? mw(330) : 640,
      H2 = mob ? 200 : 250;
    const tl3 = f => `<div class="s3">${ord.map(f).join('')}</div>`,
      s3 = (i, big, u, s1, s2) =>
        `<div><em><i class="dot" style="background:${SC[i]};width:9px;height:9px;margin-right:6px"></i>${SS[i].label}</em><b>${big}<em> ${u}</em></b><em>${s1}</em><em>${s2}</em></div>`;
    const rpm = pn(
      6,
      `${hd('Acres per running machine, each day', `${X.nm}, average ${rg}`)}<div class="vts">${[c - 1, c - 2].map(i => vtag(vs2(ag[c].rpm, ag[i].rpm, d1, ' ac', 'more than', 'less than'), SS[i].label)).join('')}</div>${tl3(i => s3(i, d1(ag[i].rpm), 'ac', `${nf(Math.round(ag[i].a))} ac ÷ ${nf(ag[i].n)} machine-days`, `${L(edge)}: ${R[i][edge] == null ? 'none ran' : d1(R[i][edge]) + ' ac, ' + nf(M[i][edge]) + ' ran'}`))}${lines({ W: W2x, H: H2, S: S(R, 1.8), n: to, x0: from, lab: L, f: d1, unit: 'ac' })}`,
    );
    const mcn = pn(
      6,
      `${hd('Machines that ran each day', `${X.nm}, average ${rg}`)}<div class="vts">${[c - 1, c - 2]
        .map(i =>
          vtag(
            vs2(ag[c].md, ag[i].md, v => nf(Math.round(v)), '', 'more than', 'fewer than'),
            SS[i].label,
          ),
        )
        .join(
          '',
        )}</div>${tl3(i => s3(i, nf(Math.round(ag[i].md)), 'a day', `busiest ${L(ag[i].po)}: ${nf(ag[i].pk)}`, `${L(edge)}: ${nf(M[i][edge] || 0)} ran`))}${lines(
        {
          W: W2x,
          H: H2,
          S: S(
            M.map((m, i) => m.map((v, o) => (D[i][o] == null ? null : v))),
            1.8,
          ),
          n: to,
          x0: from,
          lab: L,
          f: nf,
          unit: 'ran',
        },
      )}`,
    );
    const Q = wsnRunData(sts, SS[c].y, from, edge),
      tb = state.wsnRun === 'all' ? 'all' : 'cum',
      avg = Q.n && Q.nDays ? Q.cumAc / Q.n / Q.nDays : null,
      big2 =
        tb === 'cum'
          ? [
              [`To ${L(edge)}`, d1(Q.per[edge]), 'ac per machine', `${af(Math.round(Q.cumAc))} IoT ac ÷ ${nf(Q.n)} machines that have run`],
              ['Machines run till now', nf(Q.n), `of ${nf(Q.fleet)}`, 'ran on at least one day'],
            ]
          : [
              [
                `On ${L(edge)}`,
                d1(Q.dayAll[edge]),
                'ac per machine',
                `${af(Math.round(Q.acDay[edge] || 0))} IoT ac ÷ ${nf(Q.nRun[edge] || 0)} machines run till then`,
              ],
              ['Average a day', d1(avg), 'ac per machine', `${af(Math.round(Q.cumAc))} ac ÷ ${nf(Q.n)} machines ÷ ${nf(Q.nDays)} days`],
            ];
    const run = pn(
      12,
      `${hd(
        'Acres per running machine, this season only',
        Q.start == null
          ? ''
          : `${X.nm}, ${L(Q.start)} to ${L(edge)}. IoT acres from the Main sheet, UPL + SWAL${wDepAll() ? '' : ', deployed machines'}.`,
        segc(
          'set2',
          [
            ['wsnRun|cum', 'Till now'],
            ['wsnRun|all', mob ? 'Per day' : 'Per day, of machines run till now'],
          ],
          'wsnRun|' + tb,
        ),
      )}${Q.start == null || !Q.n ? emp('No machine ran in this range.') : `<div style="display:grid;grid-template-columns:${mob ? 'minmax(0,1fr)' : '260px minmax(0,1fr)'};gap:${mob ? 14 : 30}px"><div style="display:grid;gap:10px;align-content:center;${mob ? 'grid-template-columns:1fr 1fr' : ''}">${big2.map(([l, v, u, s]) => `<div style="background:#f1f5f2;border-radius:18px;padding:14px 16px"><em style="font-size:13px">${l}</em><b style="display:block;font-size:${mob ? 26 : 32}px;letter-spacing:-.03em;line-height:1.2">${v}</b><em style="font-size:13px;display:block">${u}</em><em style="font-size:12.5px;display:block;margin-top:4px">${s}</em></div>`).join('')}</div>${lines({ W: mob ? mw(330) : 1040, H: mob ? 200 : 270, S: [{ v: tb === 'cum' ? Q.per : Q.dayAll, c: SC[2], w: 3, name: 'Acres per machine', dot: 1 }], n: edge, x0: Q.start, lab: L, f: d1, unit: 'ac' })}</div>`}`,
    );
    return `<div class="gr">${set}${hero}${chart}${apm}${day}${rpm}${mcn}${run}${nt(`<b>How to read this page.</b> All cards but the last read the seasons tab (booked acres, every programme machine, Bayer included), so their totals are higher than the machine pages. Acres per machine divides by all ${nf(fleet)} programme machines on the sheets, Bayer included and deployed or not. ${pf0 ? `${SS[c - 1].label} uses the 9 Nov machine count plus 60 for Haryana and 40 for Punjab. ` : ''}The last card starts on ${dt(WRET.log.firstDate)}, when the Main sheet starts.`)}</div>`;
  }
  /* ---- Simulator ---- */
  const r1 = v => (v == null || !isFinite(v) ? '—' : String(Math.round(v * 10) / 10)),
    lk = v => (U.mob && Math.abs(v) >= 1e5 ? (v / 1e5).toFixed(2) + ' L' : af(Math.round(v))),
    MON = { Oct: 'October', Nov: 'November', Dec: 'December', Jan: 'January', Feb: 'February', Mar: 'March' };
  const simM = () => {
    const C = wsimScope();
    return [
      C,
      wsimModel(
        C.org,
        C.sts,
        C.end,
        state.wsimRun == null || state.wsimRun === '' ? null : +state.wsimRun,
        state.wsimApr == null || state.wsimApr === '' ? null : +state.wsimApr,
        C.pi,
      ),
    ];
  };
  function simOut() {
    const [, W] = simM(),
      ok = W.projPer >= W.ly.avg - 0.05,
      sh = W.ly.avg - W.projPer,
      ln = (t, b) => `<div class="snl"><em>${t}</em><span>${b}</span></div>`;
    return `<div class="ver ${ok ? 'g' : 'b'}"><b>${ok ? (W.gap <= 0 ? 'Already past last season’s average' : `Reaches ${af(Math.round(W.ly.avg))} ac per machine on ${dt(W.hit)}`) : `Ends at ${af(Math.round(W.projPer))} ac per machine, ${af(Math.round(sh))} short`}</b><span>${nf(Math.round(W.R))} machines × ${r1(W.P)} ac = ${af(Math.round(W.daily))} ac a day for ${pl(W.left, 'day')}. Season total ${af(Math.round(W.proj))} ac, ${pf(W.pct)} of the ${af(Math.round(W.target))} ac target.</span></div>${W.gap <= 0 ? '' : `<div style="margin-top:10px">${ln('Needed a day', `<b>${af(Math.round(W.needDay))}</b> ac <em>now ${af(Math.round(W.cu.p7.ac))}</em>`)}${ln(`Machines running, at ${r1(W.P)} ac each`, W.needRun == null || !isFinite(W.needRun) ? '—' : `<b>${nf(Math.ceil(W.needRun))}</b> of ${nf(W.M)}${W.needRun > W.M ? ' <em>more than there are</em>' : ''}`)}${ln(`Acres each, with ${nf(Math.round(W.R))} running`, W.needEach == null || !isFinite(W.needEach) ? '—' : `<b>${r1(W.needEach)}</b> ac <em>now ${r1(W.cu.p7.each)}</em>`)}</div>`}`;
  }
  function simMon() {
    const [, W] = simM(),
      ly = W.ly,
      cu = W.cu,
      mob = U.mob,
      ms = [];
    for (let m = cu.first.slice(0, 7); m <= W.end.slice(0, 7);) {
      ms.push(m);
      const y = +m.slice(0, 4),
        o = +m.slice(5);
      m = o === 12 ? `${y + 1}-01` : `${y}-${String(o + 1).padStart(2, '0')}`;
    }
    const rows = ms.map(mk => {
      const lkk = +mk.slice(0, 4) - 1 + mk.slice(4),
        mo = mk.slice(5);
      let la = 0,
        lr = 0,
        ln = 0,
        ta = 0,
        tr = 0;
      ly.days.forEach((d, i) => {
        if (d.slice(0, 7) === lkk) {
          la += ly.iot[i];
          lr += ly.ran[i];
          ln++;
        }
      });
      cu.days.forEach((d, i) => {
        if (d.slice(0, 7) === mk) {
          ta += cu.iot[i];
          tr += cu.ran[i];
        }
      });
      const me = new Date(Date.UTC(+mk.slice(0, 4), +mo, 0)).toISOString().slice(0, 10),
        s0 = mk + '-01' > W.D ? mk + '-01' : wsimAdd(W.D, 1),
        s1 = me < W.end ? me : W.end,
        sd = s1 >= s0 ? wsimGap(s0, s1) + 1 : 0,
        sim = sd * W.daily;
      return {
        name: WSIM_MON[+mo - 1],
        has: ln > 0,
        la,
        lRan: ly.mRan[mo],
        lEach: lr ? la / lr : null,
        lPer: ly.den ? la / ly.den : 0,
        ta,
        sim,
        sd,
        need: sd && W.left && W.gap > 0 ? (W.gap * sd) / W.left : 0,
        act: mk + '-01' <= W.D,
        tRan: cu.mRan[mo] || 0,
        tEach: tr ? ta / tr : null,
        tPer: W.N ? (ta + sim) / W.N : 0,
      };
    });
    const ad = a => a.reduce((p, q) => p + q, 0),
      lr = ad(ly.ran),
      tr = ad(cu.ran),
      T = {
        name: 'Season',
        kind: 'tot',
        sd: 0,
        has: true,
        act: true,
        la: ly.total,
        ta: cu.total,
        sim: sum(rows, r => r.sim),
        lRan: ly.ranEver,
        tRan: cu.ranEver,
        tgt: W.target,
        tEach: tr ? cu.total / tr : null,
        lEach: lr ? ly.total / lr : null,
        lPer: ly.avg,
        tPer: W.projPer,
      };
    const K = [...rows.map(r => ({ ...r, kind: r.sd ? (r.act ? 'part' : 'sim') : 'done' })), T],
      tg = c => (c.kind === 'done' ? 'actual' : c.kind === 'part' ? `${pl(c.sd, 'day')} tried` : c.kind === 'sim' ? 'tried' : 'whole season'),
      ch = (t, ok) => `<i class="ck2 ${ok ? 'g' : 'b'}">${t}</i>`,
      ty = (v, b) => `<b${b ? ' class="bg"' : ''}>${v}</b>`,
      lyl = (v, h = true) => `<em>${mob ? 'LY ' : 'last season '}${h ? v : '—'}</em>`;
    const per = c =>
        ty(af(c.tPer), 1) +
        lyl(af(c.lPer), c.has) +
        (c.has ? ch(`${c.tPer >= c.lPer ? '▲' : '▼'} ${af(Math.abs(c.tPer - c.lPer))}`, c.tPer >= c.lPer) : ''),
      ac = c => {
        const t = c.ta + c.sim;
        return (
          ty(lk(t)) +
          lyl(lk(c.la), c.has) +
          (c.sim > 0 ? `<em class="sm">${lk(c.sim)} tried</em>` : '') +
          (c.tgt
            ? ch(`${mob ? '' : 'target '}${lk(c.tgt)} ${t >= c.tgt - 0.5 ? '✓' : '✗'}`, t >= c.tgt - 0.5)
            : c.need > 0
              ? ch(`${mob ? '' : 'need '}${lk(c.need)} ${c.sim >= c.need - 0.5 ? '✓' : '✗'}`, c.sim >= c.need - 0.5)
              : '')
        );
      },
      rn = c => ty(c.act ? nf(c.tRan) : c.sim > 0 ? nf(Math.round(W.R)) + '<em>/day</em>' : '—') + lyl(nf(c.lRan), c.has && c.lRan != null),
      ea = c => ty(c.tEach != null ? r1(c.tEach) : c.sim > 0 ? r1(W.P) : '—') + lyl(r1(c.lEach), c.has && c.lEach != null);
    const un = ly.meas === 'rep' ? 'booked acres' : 'IoT acres',
      bd = (l, h, f) =>
        `<div class="mrow"><div class="mlb"><b>${l}</b><em>${h}</em></div>${K.map(c => `<div class="mc ${c.kind}">${f(c)}</div>`).join('')}</div>`;
    return `<div class="mtx" style="--n:${K.length}"><div class="mrow hd2"><div class="mlb"></div>${K.map(c => `<div class="mc ${c.kind}"><b>${c.name}</b><em>${tg(c)}</em></div>`).join('')}</div>${bd('Acres per machine', `${un} ÷ ${W.basis === 'ran' ? 'machines that ran' : 'all machines'}, ${nf(W.N)} now, ${nf(ly.den)} last season`, per)}${bd('Acres', un, ac)}${bd('Machines ran', 'in the month', rn)}${bd('Acres each a day', 'per running machine', ea)}</div>`;
  }
  function simCh() {
    const [, W] = simM(),
      mob = U.mob,
      x0 = `${+W.end.slice(0, 4) - (W.end.slice(5) < '07' ? 1 : 0)}-10-15`,
      N = wsimGap(x0, W.end),
      A = () => new Array(N + 1).fill(null),
      a = A(),
      b = A(),
      p = A(),
      t = new Array(N + 1).fill(W.ly.avg);
    W.ly.days.forEach((d, i) => {
      const o = wsimGap(x0, `${+d.slice(0, 4) + 1}${d.slice(4)}`),
        n = wsimLyDen(W.ly, i);
      if (o >= 0 && o <= N) a[o] = n ? W.ly.cum[i] / n : 0;
    });
    W.cu.days.forEach((d, i) => {
      const o = wsimGap(x0, d),
        n = W.basis === 'ran' ? W.cu.ranTo[i] : W.M;
      if (o >= 0 && o <= N) b[o] = n ? W.cu.cum[i] / n : 0;
    });
    const o0 = wsimGap(x0, W.D);
    for (let o = o0; o <= N; o++) p[o] = W.nowPer + ((W.projPer - W.nowPer) * (o - o0)) / Math.max(1, N - o0);
    return lines({
      W: mob ? mw(330) : 1300,
      H: mob ? 230 : 300,
      n: N,
      lab: o => dt(wsimAdd(x0, o)),
      unit: 'ac',
      S: [
        { v: t, c: '#d6402a', w: 1.6, da: 1, name: 'Last season’s average' },
        { v: a, c: SC[1], w: 2.2, name: 'Last season' },
        { v: p, c: '#8a4a00', w: 2.6, da: 1, name: 'With the values above', dot: 1 },
        { v: b, c: SC[2], w: 3.2, name: 'This season' },
      ],
    });
  }
  const simV = () => {
    const [, W] = simM();
    return { R: nf(Math.round(W.R)), P: r1(W.P) };
  };
  function pgSim() {
    if (!WLY.d) return WLY.error ? failed('Last season’s figures', 'wsimretry') : skel('last season’s figures', null);
    const [C, W] = simM(),
      S = state,
      mob = U.mob,
      ld = WLY.d.days,
      lyR = `${dt(ld[0])} to ${dt(ld[ld.length - 1])}`,
      sg = (k, L, c) =>
        segc(
          'set2',
          L.map(([v, t]) => [k + '|' + v, t]),
          k + '|' + c,
        ),
      pi = C.org === 'ALL' && S.wsimPI !== false,
      p7 = W.cu.p7,
      ah = W.lyAhead;
    const set = pn(
      12,
      `<div style="display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap">${sg(
        'wsimAc',
        [
          ['iot', 'IoT acres'],
          ['rep', 'Booking acres'],
        ],
        S.wsimAc === 'rep' ? 'rep' : 'iot',
      )}${sg(
        'wsimMc',
        [
          ['all', 'All machines'],
          ['ran', 'Machines that ran'],
        ],
        W.basis,
      )}${sg(
        'wsimOrg',
        mob
          ? [
              ['ALL', 'All'],
              ['OPEN', 'UPL + SWAL'],
              ['Bayer', 'Bayer'],
            ]
          : WSIM_ORGS,
        C.org,
      )}${sg('wsimSt', WSIM_STS, C.st)}${C.org === 'ALL' ? bt('simpi', '', `<span class="ck${pi ? ' on' : ''}" style="width:20px;height:20px">${pi ? ic('ok', 12, 3) : ''}</span>Count PI in last season`, 'btn', `aria-pressed="${pi}"`) : ''}</div>`,
    );
    const d1x = wsimAdd(W.D, 1),
      one = d1x.slice(0, 7) === W.end.slice(0, 7),
      mn = MON[WSIM_MON[+d1x.slice(5, 7) - 1]],
      lm = one ? wsimLyWin(W.ly, wsimLyDate(d1x), wsimLyDate(W.end)) : null,
      bh = W.nowPer - W.samePer;
    const tiles = [
      kt(
        one ? mn + ' target' : 'Target to ' + dt(W.end),
        W.gap <= 0 ? '0' : af(Math.round(W.gap)),
        'ac',
        W.gap <= 0
          ? 'already past last season’s average'
          : `<b>${af(Math.round(W.needDay))} ac a day</b> for ${pl(W.left, 'day')}, +${af(Math.round(W.ly.avg - W.nowPer))} per machine${lm && lm.n ? `. Last season did ${af(Math.round(lm.ac))} in the same days` : ''}`,
        's3 or',
      ),
      kt(
        'Target: last season’s average',
        af(W.ly.avg),
        'ac',
        `per machine. ${af(Math.round(W.ly.total))} ac ÷ ${nf(W.ly.den)} machines${W.basis === 'ran' ? ' that ran' : ''}, ${lyR}${C.org === 'ALL' ? (C.pi ? ', PI in' : ', PI out') : ''}`,
        's3',
      ),
      kt(
        `This season to ${dt(W.D)}`,
        af(W.nowPer),
        'ac',
        `per machine. ${af(Math.round(W.A))} ac ÷ ${nf(W.N)} machines${W.basis === 'ran' ? ` that ran, of ${nf(W.M)}` : `, ${nf(W.cu.ranEver)} ran`}. ${pf((100 * W.nowPer) / W.ly.avg)} of target`,
        's3',
      ),
      kt(
        `Last season by ${dt(W.D)}`,
        af(W.samePer),
        'ac',
        `per machine. ${af(Math.round(W.lyTo.ac))} ac ÷ ${nf(W.lyTo.den)} machines. This season is ${af(Math.round(Math.abs(bh)))} ${bh >= 0 ? 'ahead' : 'behind'}`,
        's3',
      ),
    ].join('');
    const now = S.wsimRun == null && S.wsimApr == null,
      isl = !now && +S.wsimRun === Math.round(ah.run) && +S.wsimApr === Math.round(ah.each * 10) / 10,
      V = simV(),
      rng = (id, l, v, mx, st, tx, h) =>
        `<label class="rgl"><span><em>${l}</em><b data-sv="${id}">${tx}</b></span><input type="range" min="0" max="${mx}" step="${st}" value="${v}" data-fa="simset" data-live="simlive" data-k="${id}" aria-label="${l}"><em class="h">${h}</em></label>`;
    const sim = pn(
      5,
      `<div class="hd"><h2>Try it</h2><span class="sp"></span>${segc(
        'simpre',
        [
          ['now', 'Last 7 days'],
          ['ly', 'Last season'],
        ],
        now ? 'now' : isl ? 'ly' : '',
        'dkk',
      )}</div>${rng('wsimRun', 'Machines running a day', Math.round(W.R), W.M, 1, V.R, `of ${nf(W.M)}. Last 7 days ${nf(Math.round(p7.run))}. Last season ran ${pf(100 * ah.share)} of its fleet on these dates`)}${rng('wsimApr', 'Acres each running machine a day', Math.round(W.P * 10) / 10, 40, 0.1, V.P, `Last 7 days ${r1(p7.each)}. Last season ${r1(ah.each)} on these dates`)}<label style="display:flex;align-items:center;gap:10px;margin:4px 0 14px;flex-wrap:wrap"><em>Last day</em>${dtI(`data-fa="set" data-k="wsimEnd" min="${d1x}" max="${+C.def.slice(0, 4) + 1}-03-31" aria-label="Last day"`, C.end, '168px')}<em>${pl(W.left, 'day')} left</em>${C.end !== C.def ? bt('set2', 'wsimEnd|', 'Back to ' + dt(C.def), 'lkk') : ''}</label><div data-sim="out">${simOut()}</div>`,
      'dg',
    );
    const mon = pn(
      7,
      `${hd('Month by month', `${mob ? 'LY = last season, L = lakh. Shaded = the values you try.' : 'Shaded = the values you try.'}`)}<div data-sim="mon">${simMon()}</div><div class="nt" style="padding:10px 0 0">The months add up to Season. “Need” is what the days left must bring for ${af(Math.round(W.ly.avg))} per machine.</div>`,
    );
    const ch = pn(
      12,
      `${hd(
        'Acres per machine, day by day',
        '',
        lgd([
          [SC[2], 'This season'],
          ['#8a4a00', 'With the values above'],
          [SC[1], 'Last season, same dates'],
          ['#d6402a', 'Last season’s average, the target'],
        ]),
      )}<div data-sim="ch">${simCh()}</div>`,
    );
    const L = [];
    (C.org === 'ALL' ? ['OPEN', 'Bayer'] : [C.org]).forEach(o =>
      C.sts.forEach(s =>
        L.push({ nm: (o === 'OPEN' ? 'UPL + SWAL' : o === 'ALL' ? 'All' : o) + ', ' + stN(s), w: wsimModel(o, [s], C.end, null, null, false) }),
      ),
    );
    if (L.length > 1)
      L.push({ nm: 'All shown' + (C.org === 'ALL' && C.pi ? ', PI in last season' : ''), w: wsimModel(C.org, C.sts, C.end, null, null, C.pi), t: 1 });
    const pj = w => {
        const ok = w.projPer >= w.ly.avg - 0.05;
        return `<b style="color:${ok ? 'var(--t)' : '#b3301c'}">${ok ? '▲' : '▼'} ${af(w.projPer)}</b>`;
      },
      c0 = [
        { h: 'Project, state', f: { r: r => `<b${r.t ? '' : ' style="font-weight:600"'}>${r.nm}</b>` } },
        {
          h: `Machines${W.basis === 'ran' ? ' ran' : ''}, now and last season`,
          c: 'Machines, last season',
          n: 1,
          w: 2,
          f: { r: r => `<b>${nf(r.w.N)}</b> <em>/ ${nf(r.w.ly.den)}</em>` },
        },
        { h: 'Per machine now', c: 'Per machine now', n: 1, f: { r: r => af(r.w.nowPer) } },
        { h: 'Last season by ' + dt(W.D), c: 'Last season then', n: 1, f: { r: r => af(r.w.samePer) } },
        { h: 'Target', c: 'Target', n: 1, f: { r: r => af(r.w.ly.avg) } },
        { h: 'Needed ac a day', c: 'Needed a day', n: 1, f: { r: r => (r.w.gap <= 0 ? '—' : af(Math.round(r.w.needDay))) } },
        { h: 'Last 7 days, ac a day', c: 'Last 7 days', n: 1, f: { r: r => af(Math.round(r.w.cu.p7.ac)) } },
        { h: 'At that pace, by ' + dt(C.end), c: 'By ' + dt(C.end), n: 1, f: { r: r => pj(r.w) } },
      ];
    const tb = pn(
      12,
      hd(
        'By project and state',
        `Each at its own pace of the last ${p7.n} days, to ${dt(C.end)}. ▲ reaches its own last-season average, ▼ falls short.`,
      ) + list({ cols: c0, nodes: L.map(r => ({ l: 'r', r })), min: 1000 }),
    );
    return `<div class="gr">${set}${mob ? `<div class="k2 s12">${tiles.replace(/class="kt s3/g, 'class="kt')}</div>` : tiles}${sim}${mon}${ch}${tb}${nt(`${W.ly.meas === 'rep' ? 'Booked acres in both seasons. PI booked almost nothing last season, so leave PI out here.' : 'IoT acres in both seasons, Bayer included.'} ${W.basis === 'ran' ? 'Machines are those that ran on at least one day.' : 'Machines are every machine on the sheet, ran or not.'} Last season is fixed: it closed on ${dty(ld[ld.length - 1])}. UPL + SWAL is measured against last season’s Open machines, Bayer against Bayer.`)}</div>`;
  }
  const ACT0 = {};
  /* a slider moved: both values are now the reader's own, the untouched one starts from what it showed */
  const simPin = () => {
    const [, W] = simM();
    if (state.wsimRun == null) state.wsimRun = Math.round(W.R);
    if (state.wsimApr == null) state.wsimApr = Math.round(W.P * 10) / 10;
  };
  Object.assign(ACT0, {
    wsnd(k, v) {
      if (!v) return;
      const o = wsimGap(wsnDate(wsnCurYear(), 0), v);
      if (o < 0 || o >= WSN_N) return;
      state[k] = o;
      if (k === 'wsnFrom' && state.wsnTo != null && state.wsnTo < o) state.wsnTo = o;
    },
    wsnrs() {
      state.wsnFrom = null;
      state.wsnTo = null;
    },
    wsnfull() {
      state.wsnFrom = WSN_FROM0;
      state.wsnTo = WSN_N - 1;
    },
    simpi() {
      state.wsimPI = state.wsimPI === false;
    },
    simpre(k) {
      if (k === 'now') {
        state.wsimRun = state.wsimApr = null;
      } else {
        const [, W] = simM();
        state.wsimRun = Math.round(W.lyAhead.run);
        state.wsimApr = Math.round(W.lyAhead.each * 10) / 10;
      }
    },
    simset(k, v) {
      simPin();
      state[k] = +v;
    },
    simlive(k, v) {
      simPin();
      state[k] = +v;
      const q = s => root.querySelector(s),
        V = simV();
      q('[data-sv="wsimRun"]').textContent = V.R;
      q('[data-sv="wsimApr"]').textContent = V.P;
      q('[data-sim="out"]').innerHTML = simOut();
      q('[data-sim="mon"]').innerHTML = simMon();
      q('[data-sim="ch"]').innerHTML = simCh();
    },
  });

  /* ---- Where to focus ---- */
  const WHY = {
      use: ['Use', 'b', 'Operator is there, no ticket open', '#7fb0f5'],
      staff: ['Staff', 'a', 'No operator mapped', '#f0b429'],
      fix: ['Fix', 'r', 'Breakdown ticket still open', '#ff8d7d'],
    },
    WHO = { use: 'Ask the operator and the CI for bookings', staff: 'Ask the CI for an operator', fix: 'Push the ticket to close' };
  const wtg = s => `<span class="tag tg-${WHY[s][1]}">${WHY[s][0]}</span>`,
    rdays3 = t => `${pf(100 * (t.nb || 0))} ran in 3 days`;
  function mvL() {
    const F = nbT(),
      by = {};
    WM.base.forEach(b => (by[b.st + '|' + b.name.toLowerCase()] = b));
    const T = Object.values(F)
      .filter(t => !t.all && t.n >= 8)
      .map(t => ({ ...t, b: by[t.st + '|' + String(aliasTerr(t.st, t.name)).toLowerCase()], sh: t.r / t.n }))
      .filter(t => t.b);
    return T.filter(t => t.sh < 0.25)
      .map(q => {
        const c = T.filter(b => b.sh >= 0.4 && b.b !== q.b)
          .map(b => ({ b, k: km(q.b.c, b.b.c) }))
          .sort((a, b) => a.k - b.k)[0];
        return c && { q, b: c.b, k: c.k };
      })
      .filter(Boolean)
      .sort((a, b) => b.q.n - b.q.y - (a.q.n - a.q.y) || a.k - b.k);
  }
  function pgFocus() {
    if (!wmGeo()) return skel('the district map', null);
    const F = focusAgg(),
      A = F.A,
      mob = U.mob,
      D = F.D,
      S = state,
      fw = WHY[S.fcW] ? S.fcW : '',
      nS = F.st.length;
    if (!A.n) return `<div class="gr">${pn(12, emp('No machine matches these filters.', 'clear'))}</div>`;
    if (!nS) return `<div class="gr">${pn(12, emp(`Every machine in this view ran ${dW()}.`))}</div>`;
    const hero = pn(
      12,
      `<div style="display:flex;align-items:center;gap:${mob ? 6 : 24}px;flex-wrap:wrap"><div class="hu" style="font-size:${mob ? 60 : 76}px;color:#ffb066">${nf(Math.round(F.tot))}</div><div style="flex:1 1 300px"><b style="font-size:${mob ? 17 : 20}px;line-height:1.3;display:block">acres a day could come back from the ${nf(nS)} machines that stopped</b><em style="display:block;margin-top:4px">The machines in view did ${nf(Math.round(F.fleet))} IoT acres ${isY() ? 'on ' : ''}${dW() === 'yesterday' ? dD() : dW()}. This is an estimate: each stopped machine at its own usual pace, times the share of machines near it that ran in the last 3 days.</em></div></div><div class="fh">${['use', 'staff', 'fix'].map(k => bt('fcw', k, `<i style="background:${WHY[k][3]}"></i><span><b>${WHY[k][0]} ${nf(Math.round(F.w[k]))} ac</b><em>${pl(F.G[k].length, 'machine')}. ${WHY[k][2]}.</em></span>${fw === k ? ic('ok', 18, 2.4) : ic('rt', 16)}`, fw === k ? 'on' : '', `style="flex:${mob ? '1 0 100%' : Math.max(0.22 * F.tot, F.w[k]).toFixed(0) + ' 1 0px'}" aria-pressed="${fw === k}"`)).join('')}</div>`,
      'dg',
    );
    const mx = F.terr.length ? F.terr[0].w : 1,
      dm = Math.max(1, ...Object.values(F.dist).map(d => d.w)),
      lbN = {};
    Object.values(F.dist).forEach(d => (lbN[d.b.st + '|' + d.b.name] = d));
    const map = pn(
      5,
      `${hd('On the map', 'acres a day that could come back')}${dmap({
        val: b => {
          const d = lbN[b.st + '|' + b.name];
          return d && d.w >= 0.5
            ? {
                v: d.w,
                l: [DLAB[b.name] || b.name, nf(Math.round(d.w))],
                t: `${nf(Math.round(d.w))} ac a day could come back\n${pl(d.n, 'machine')} stopped`,
              }
            : null;
        },
        mx: dm,
        h: mob ? 430 : 620,
        labs: mob ? 9 : 16,
      })}<div class="lg" style="margin-top:10px"><span>0</span>${[1, 2, 3, 4, 5].map(k => `<i class="q${k}"></i>`).join('')}<span>${nf(Math.round(dm))} acres a day</span></div><div class="nt" style="padding:8px 0 0">By district: Khanna is inside Ludhiana, Malerkotla inside Sangrur.</div>`,
    );
    let c = 0,
      hf = 0;
    for (const t of F.terr) {
      c += t.w;
      hf++;
      if (c >= F.tot / 2) break;
    }
    const all = S.fcTA,
      TL = F.terr.slice(0, all ? 99 : mob ? 6 : 10),
      keys = `<div class="gh" style="padding:0 0 6px">${['fix', 'staff', 'use'].map(k => `<span>${sq(WHY[k][1])}${WHY[k][0]}</span>`).join('')}</div>`;
    const terr = pn(
      7,
      `${hd('Territories, most to gain first', F.terr.length > 2 ? `${nf(hf)} of them hold half of it` : '', csv('focus territories'))}${keys}${TL.map(
        (t, i) =>
          bt(
            'flt',
            'terr|' + (t.key === '~' ? '' : S.wtTerr === t.name ? '' : t.name),
            `<span class="rk">${i + 1}</span><span class="ftn"><b>${esc(t.name)}</b><em>${nf(t.st.length)} of ${nf(t.n)} stopped, ${rdays3(t)}</em></span><span class="ftb"><span style="display:block;width:${Math.max(3, (100 * t.w) / mx).toFixed(1)}%">${stk(
              [
                [t.by.fix, 'r'],
                [t.by.staff, 'a'],
                [t.by.use, 'b'],
              ],
              mob ? 10 : 14,
            )}</span></span><span class="ftv"><b>${nf(Math.round(t.w))}</b> ac</span>`,
            'ft',
            t.key === '~' ? 'disabled' : `aria-label="Keep only ${esc(t.name)}"`,
          ),
      ).join(
        '',
      )}${F.terr.length > TL.length || all ? `<div style="padding-top:12px">${bt('tog', 'fcTA', all ? 'Show fewer' : 'Show all ' + F.terr.length, 'btn')}</div>` : ''}`,
    );
    const wh = S.fcBy === 'am' ? 'am' : 'ci',
      pTel = p => (wh === 'am' ? p.m0.amNum : p.m0.coMob),
      PL = F[wh].filter(p => p.key !== '~'),
      PN = F[wh].filter(p => p.key === '~'),
      pa = S.fcPA,
      mL = l =>
        l
          .slice()
          .sort(worthSort)
          .slice(0, 8)
          .map(m =>
            bt(
              'mc',
              m.mc,
              `<span><b>${esc(m.mc)}</b> ${og(m.org)}<em>${esc(m.territory)}, stopped ${xi(m).q == null ? 'all season' : pl(xi(m).q, 'day')}</em></span>${wtg(xi(m).s)}<span class="r"><b>${d1(worth(m))}</b> ac</span>`,
              'mlp',
            ),
          )
          .join('');
    const ci = pn(
      5,
      `${hd(
        wh === 'ci' ? 'Which CI to ring' : 'Which AM to ring',
        '',
        segc(
          'set2',
          [
            ['fcBy|ci', 'CI'],
            ['fcBy|am', 'AM'],
          ],
          'fcBy|' + wh,
        ),
      )}${PL.slice(0, pa ? 99 : mob ? 5 : 7)
        .map((p, i) => {
          const o = S.fcO === p.key,
            nm = wpPer(p.name);
          return `<div class="ci"><span class="rk">${i + 1}</span>${bt('fco', p.key, `<b>${esc(nm)}&nbsp;${ic(o ? 'up' : 'ch', 13)}</b><em>${esc(p.terr.slice(0, 2).join(', '))}${p.terr.length > 2 ? ` +${p.terr.length - 2}` : ''}${wh === 'ci' && p.am ? ' · AM ' + esc(wpPer(p.am).split(' ')[0]) : ''}</em>`, 'ftn', `aria-expanded="${o}"`)}${mob ? `<span class="cix" style="width:auto"><b style="font-size:16px">${nf(Math.round(p.w))}</b> ac<em>${nf(p.st.length)} of ${nf(p.n)} stopped</em></span>` : `<span class="cix"><b>${nf(p.st.length)}</b> of ${nf(p.n)}<em>stopped</em></span><span class="ftv"><b>${nf(Math.round(p.w))}</b> ac</span>`}${tel(pTel(p), ic('ph', 16), 'call', nm) || '<i class="call no"></i>'}</div>${o ? `<div class="cio">${mL(p.st)}${p.st.length > 8 ? `<em>and ${nf(p.st.length - 8)} more in the list below</em>` : ''}</div>` : ''}`;
        })
        .join(
          '',
        )}${PL.length > (mob ? 5 : 7) ? `<div style="padding-top:12px">${bt('tog', 'fcPA', pa ? 'Show fewer' : 'Show all ' + PL.length, 'btn')}</div>` : ''}${PN.length ? `<div class="nt" style="padding:10px 0 0">${nf(PN[0].st.length)} stopped machines name no ${wh === 'ci' ? 'CI' : 'AM'}, because no operator is mapped: ${nf(Math.round(PN[0].w))} ac a day. Ring the FO or TM.</div>` : ''}`,
    );
    const MV = mvL().slice(0, 4),
      mv = pn(
        5,
        `${hd('Idle here, busy there', 'machines that could move')}${MV.length ? MV.map(x => `<div class="mv"><span><b>${esc(x.q.name)}</b><em>${pf(100 * x.q.sh)} ran in 3 days</em></span>${ic('arr', 18)}<span><b>${esc(x.b.name)}</b><em>${pf(100 * x.b.sh)} ran in 3 days</em></span><span class="mvk"><b>${nf(Math.round(x.k))} km</b><em>${nf(x.q.n - x.q.y)} stopped there</em></span></div>`).join('') + '<div class="nt" style="padding:10px 0 0">Nearest busy territory, straight line between district centres.</div>' : '<em>No quiet territory has a busy one near it.</em>'}`,
      );
    const ML = fw ? F.st.filter(m => xi(m).s === fw) : F.st,
      li = U.lim.fc || (mob ? 8 : 15),
      MM = ML.slice(0, li),
      own = v => (v ? d1(v) + ' ac' : '—');
    const cols = [
      { h: 'Machine', f: { m: m => mcB(m) } },
      { h: 'Territory', f: { m: m => esc(m.territory) } },
      { h: 'To do', f: { m: m => wtg(xi(m).s) } },
      { h: 'Days stopped', n: 1, f: { m: m => (xi(m).q == null ? 'never ran' : nf(xi(m).q)) } },
      {
        h: 'Last 14 days',
        f: {
          m: m =>
            spark(
              xi(m).b,
              Array.from({ length: 14 }, (_, i) => dayAdd(D, i - 13)),
            ),
        },
      },
      { h: 'Own pace', n: 1, f: { m: m => own(xi(m).per) } },
      { h: 'Could add', n: 1, f: { m: m => `<b>${own(worth(m))}</b>` } },
      { h: 'CI', f: { m: m => esc(m.co ? wpPer(m.co) : '—') } },
    ];
    const mlF = m =>
      bt(
        'mc',
        m.mc,
        `<span style="display:grid;gap:3px"><span style="display:flex;align-items:center;gap:8px"><b style="font-size:16px">${esc(m.mc)}</b>${og(m.org)}${wtg(xi(m).s)}<span class="sp"></span><b style="font-size:17px">${own(worth(m))}</b></span><em style="white-space:normal">${esc(m.territory)} · stopped ${xi(m).q == null ? 'all season' : pl(xi(m).q, 'day')} · own pace ${own(xi(m).per)}${m.co ? ' · CI ' + esc(wpPer(m.co)) : ''}</em></span>`,
        'mlp',
      );
    const sgw = segc(
      'set2',
      [['fcW|', 'All ' + nf(nS)], ...['use', 'staff', 'fix'].map(k => ['fcW|' + k, WHY[k][0] + ' ' + nf(F.G[k].length)])],
      'fcW|' + fw,
    );
    const mc = pn(
      12,
      `${hd('Machines to act on first', fw ? `${WHO[fw]}.` : 'Biggest gain first. Open one for its people and its history.', sgw + csv('focus machines'))}${list({ cols, nodes: MM.map(m => ({ l: 'm', r: m })), min: 980, mline: mlF, nocut: 1 })}${ML.length > li ? bt('more', `fc|${li}|${mob ? 12 : 25}`, `Show ${nf(Math.min(ML.length - li, mob ? 12 : 25))} more of ${nf(ML.length)} ${ic('ch', 15)}`, 'xp') : ''}`,
    );
    return `<div class="gr">${hero}${map}${terr}${ci}<div class="s7 stkd" style="display:grid;gap:14px;align-content:start">${mv.replace('class="pn s5', 'class="pn')}${pn(12, `${hd('How sure is this number?')}<div class="snt"><p><b>What it is good for.</b> Ranking: which place, person or machine to take first.</p><p><b>What it is not.</b> A promise. A machine that stood for 40 days may have no work left near it, so its share of neighbours that ran keeps its number small.</p><p><b>Where the reasons come from.</b> Fix = a breakdown ticket was open that day. Staff = no operator mapped. Use = neither, so the work or the booking is missing. ${pingDead() && pingTo() ? `The ping feed stopped on ${dt(pingTo())}, so “no ping” is not used as a reason here.` : '“No ping” is not used as a reason here.'}</p></div>`).replace(' s12', '')}</div>${mc}</div>`;
  }
  const wpPer = n =>
    String(n || '')
      .replace(/\s*-\s*(Spruce|Utkarsh)$/i, '')
      .replace(/\s+(FO|Fo|CI|AM|TM)$/, '');
  /* ---- How to improve ---- */
  function water(S) {
    const mob = U.mob,
      W = mob ? mw(340) : 760,
      H = mob ? 300 : 330,
      a = S.last,
      b = a + S.e1,
      c = b + S.e2,
      d = S.now,
      B = [
        [mob ? ['Last', 'season'] : ['Last season'], 0, a, 'n', nf(Math.round(a)), nf(S.N0) + (mob ? '' : ' machines')],
        [
          S.N < S.N0 ? ['Fewer', 'machines'] : ['More', 'machines'],
          Math.min(a, b),
          Math.max(a, b),
          S.e1 < 0 ? 'r' : 't',
          S.e1,
          `${nf(S.N)}, was ${nf(S.N0)}`,
        ],
        [
          S.e2 < 0 ? (mob ? ['Fewer', 'days'] : ['Fewer days each']) : mob ? ['More', 'days'] : ['More days each'],
          Math.min(b, c),
          Math.max(b, c),
          S.e2 < 0 ? 'r' : 't',
          S.e2,
          `${d1(S.md / S.N)}, was ${d1(S.mdL / S.N0)}`,
        ],
        [
          S.e3 < 0 ? (mob ? ['Fewer', 'acres'] : ['Fewer acres a day']) : mob ? ['More', 'acres'] : ['More acres a day'],
          Math.min(c, d),
          Math.max(c, d),
          S.e3 < 0 ? 'r' : 't',
          S.e3,
          `${d1(S.now / S.md)}, was ${d1(S.last / S.mdL)}`,
        ],
        [mob ? ['This', 'season'] : ['This season'], 0, d, 'o', nf(Math.round(d)), nf(S.N) + (mob ? '' : ' machines')],
      ];
    const fs = mob ? 12.5 : 14,
      bt0 = H - (mob ? 56 : 48),
      t = 26,
      m = Math.max(a, b, c, d) * 1.02,
      Y = v => t + (bt0 - t) * (1 - v / m),
      w = W / 5,
      lv = [a, b, c, d];
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block" role="img" aria-label="From last season to this season">${B.map(
      ([l, lo, hi, k, v, s], i) => {
        const x = i * w + w * 0.1,
          bw = w * 0.8,
          L = mob ? l : [l.join(' ')],
          vt = typeof v === 'number' ? (v < 0 ? '−' : '+') + nf(Math.round(Math.abs(v))) : v;
        return `<rect x="${x.toFixed(1)}" y="${Y(hi).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, Y(lo) - Y(hi)).toFixed(1)}" rx="6" class="w-${k}"/>${i < 4 ? `<line x1="${(x + bw).toFixed(1)}" x2="${(x + w).toFixed(1)}" y1="${Y(lv[i]).toFixed(1)}" y2="${Y(lv[i]).toFixed(1)}" class="cn"/>` : ''}<text x="${(x + bw / 2).toFixed(1)}" y="${(Y(hi) - 7).toFixed(1)}" text-anchor="middle" class="wv" font-size="${mob ? 13 : 16}">${vt}</text>${L.map((q, j) => `<text x="${(x + bw / 2).toFixed(1)}" y="${bt0 + 17 + j * 14}" text-anchor="middle" class="wl" font-size="${fs}">${q}</text>`).join('')}${mob ? '' : `<text x="${(x + bw / 2).toFixed(1)}" y="${bt0 + 36}" text-anchor="middle" class="ax" font-size="13">${s}</text>`}`;
      },
    ).join('')}<line x1="0" x2="${W}" y1="${bt0}" y2="${bt0}" class="gl"/></svg>${
      mob
        ? `<div class="wsm">${[
            ['Machines', nf(S.N), nf(S.N0)],
            ['Days ran, each', d1(S.md / S.N), d1(S.mdL / S.N0)],
            ['Acres a running day', d1(S.now / S.md), d1(S.last / S.mdL)],
          ]
            .map(([l, x, y]) => `<div><em>${l}</em><b>${x}</b><em>was ${y}</em></div>`)
            .join('')}</div>`
        : ''
    }`;
  }
  function weeks(K, k, k0, f, u) {
    const mob = U.mob,
      W = mob ? mw(340) : 640,
      H = mob ? 180 : 215,
      b = H - 24,
      n = K.length,
      w = W / n,
      mx = Math.max(...K.flatMap(d => [d[k], d[k0]])) * 1.04;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block" role="img" aria-label="Week by week">${K.map((d, i) => {
      const v = d[k],
        h = ((b - 22) * v) / mx,
        h0 = ((b - 22) * d[k0]) / mx,
        on = i === n - 1,
        yl = Math.min(b - h - 6, Math.abs(b - h - 6 - (b - h0)) < 13 && h0 > h ? b - h0 - 6 : b - h - 6);
      return `<rect x="${(i * w + 4).toFixed(1)}" y="${(b - h).toFixed(1)}" width="${(w - 8).toFixed(1)}" height="${h.toFixed(1)}" rx="4" class="${on ? 'bl' : 'br'}"/><rect x="${(i * w + 2).toFixed(1)}" y="${(b - h0 - 1.5).toFixed(1)}" width="${(w - 4).toFixed(1)}" height="3" rx="1.5" fill="#0d3b2b"/><text x="${(i * w + w / 2).toFixed(1)}" y="${yl.toFixed(1)}" text-anchor="middle" class="ax${on ? ' on' : ''}" font-size="${mob ? 12.5 : 13}">${f(v)}</text>${i % 2 === (n - 1) % 2 ? `<text x="${i === n - 1 ? W : (i * w + w / 2).toFixed(1)}" y="${H - 5}" text-anchor="${i === n - 1 ? 'end' : 'middle'}" class="ax" font-size="12.5">${wsnLbl(Math.max(0, d.a))}</text>` : ''}<rect x="${(i * w).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${b}" fill="transparent" data-tip="${esc(`${wsnLbl(d.a)} to ${wsnLbl(d.b)}\nThis season: ${f(v)} ${u}\nLast season: ${f(d[k0])} ${u}`)}"/>`;
    }).join('')}</svg>`;
  }
  const imV = S => {
    const m = state.imR == null ? Math.round(S.w7.md / 7) : +state.imR,
      a = state.imE == null ? Math.round((S.w7.ac / S.w7.md) * 10) / 10 : +state.imE;
    return { m, a, add: m * a * S.left, t: S.now + m * a * S.left };
  };
  const dl = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' });
  function imOut() {
    const S = seaAgg(state.wtSt || null),
      V = imV(S),
      d = V.t - S.last,
      w0 = (S.w7.ac / 7) * S.left;
    return `<em>Season by ${dl(S.end)}</em><b class="hu" style="display:block;color:#ffb066;font-size:${U.mob ? 46 : 56}px;margin:2px 0 6px">${nf(Math.round(V.t))}</b><span>${nf(Math.round(V.add))} more acres in the ${pl(S.left, 'day')} left${Math.abs(V.add - w0) > 60 ? `, ${nf(Math.round(Math.abs(V.add - w0)))} ${V.add > w0 ? 'more' : 'fewer'} than at last week’s pace` : ''}. ${d < 0 ? `Still ${nf(Math.round(-d))} under last season’s ${dD()} total.` : `Past last season’s ${dD()} total.`}</span>`;
  }
  function pgImp() {
    if (!WSN.loaded) return WSN.error && !WSN.loading ? failed('The seasons tab', 'wsnretry') : skel('the seasons tab', null);
    if (!wmGeo()) return skel('the district map', null);
    const I = impAgg(),
      F = I.F,
      A = I.F.A,
      S = seaAgg(state.wtSt || null),
      mob = U.mob,
      V = imV(S),
      d = S.last - S.now,
      W = w250Agg(),
      po = W.pOver || {},
      pu = W.pUnder || {},
      nm = state.wtSt ? stN(state.wtSt) : 'Haryana + Punjab';
    const oth = flts(A)
        .filter(f => f.set && !['st', 'day'].includes(f.k))
        .map(f => esc(f.val)),
      scp = oth.length
        ? `<div class="scp on"><b>Still all of ${nm}.</b> This card follows only the State filter, not ${oth.join(', ').replace(/, ([^,]*)$/, ' or $1')}.</div>`
        : '<div class="scp">This card follows only the State filter.</div>';
    const why = pn(
      7,
      `${hd(d > 0 ? `Why we are ${nf(Math.round(d))} acres behind last season` : `Why we are ${nf(Math.round(-d))} acres ahead of last season`, `${nm}, ${wsnLbl(WSN_FROM0)} to ${wsnLbl(S.oL)}, booked acres, Bayer included`)}${scp}${S.ok ? water(S) : '<em>There is no machine count for last season here, so the gap cannot be split.</em>'}`,
    );
    const rg = (id, l, v, mi, mx, st, tx, h) =>
      `<label class="rgl"><span><em>${l}</em><b data-sv="${id}">${tx}</b></span><input type="range" min="${mi}" max="${mx}" step="${st}" value="${v}" data-fa="imset" data-live="imlive" data-k="${id}" aria-label="${l}"><em class="h">${h}</em></label>`;
    const wi = pn(
      5,
      `<div class="hd"><h2>What if we do more?</h2>${state.imR != null || state.imE != null ? '<span class="sp"></span>' + bt('imrs', '', 'Back to last week', 'lkk') : '<em>drag to try</em>'}</div>${scp}${rg('imR', 'Machines running a day', V.m, 0, S.N, 1, nf(V.m), `${nf(Math.round(S.w7.md / 7))} a day last week, of ${nf(S.N)}`)}${rg('imE', 'Acres each running machine a day', V.a, 0, 30, 0.1, d1(V.a), `${d1(S.w7.ac / S.w7.md)} last week, ${d1(S.last / S.mdL)} last season to this date`)}<div data-sim="im" style="border-top:1px solid #2b5c4a;padding-top:14px">${imOut()}</div>`,
      'dg',
    );
    const tc = {};
    F.G.staff.forEach(m => {
      if (m.territory !== WRET_NO_TERR) tc[m.territory] = (tc[m.territory] || 0) + 1;
    });
    const t3 = Object.entries(tc)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3),
      n3 = t3.reduce((a, b) => a + b[1], 0),
      lw = F.G.fix.filter(m => (xi(m).down || 0) >= 8).length;
    const LV = [
        [
          'use',
          `Use the ${pl(F.G.use.length, 'machine')} standing with an operator`,
          'No ticket is open. Ask the operator and the CI for bookings.',
          F.w.use,
          'b',
        ],
        [
          'staff',
          `Give an operator to ${pl(F.G.staff.length, 'machine')}`,
          t3.length
            ? `Start with ${t3
                .map(x => esc(x[0]))
                .join(', ')
                .replace(/, ([^,]*)$/, ' and $1')}: ${n3} of the ${F.G.staff.length}.`
            : '',
          F.w.staff,
          'a',
        ],
        [
          'fix',
          `Fix the ${nf(F.G.fix.length)} with an open ticket`,
          lw ? `${nf(lw)} of them have been down for more than a week.` : 'None has been down for more than a week.',
          F.w.fix,
          'r',
        ],
        ['slow', `Bring ${pl(I.slow.length, 'slow machine')} to normal pace`, `They run, but cover less than ${d1(I.P)} acres a day.`, I.slowG, 't'],
      ]
        .filter(x => x[3] > 0)
        .sort((a, b) => b[3] - a[3]),
      mx = LV.length ? LV[0][3] : 1,
      so = state.imO;
    const lev = pn(
      12,
      `${hd('What to do, biggest first', 'IoT acres a day each one could add, for the machines in the filters. An estimate.')}${LV.map(
        ([k, t, s, v, c], i) =>
          bt(
            k === 'slow' ? 'imo' : 'imgo',
            k,
            `<span class="rk">${i + 1}</span><span class="lvn"><b>${t}</b><em>${s}</em></span><span class="lvb">${mt((100 * v) / mx, c, 'big')}</span><span class="ftv"><b>+${nf(Math.round(v))}</b> ac${mob ? '' : ' a day'}</span>${ic(k === 'slow' ? (so === 'slow' ? 'up' : 'ch') : 'rt', 16)}`,
            'lv',
          ) +
          (k === 'slow' && so === 'slow'
            ? `<div class="cio cg">${I.slow
                .slice()
                .sort((a, b) => xi(a).per - xi(b).per)
                .slice(0, 12)
                .map(m =>
                  bt(
                    'mc',
                    m.mc,
                    `<span><b>${esc(m.mc)}</b> ${og(m.org)}<em>${esc(m.territory)}</em></span><span class="r"><b>${d1(xi(m).per)}</b> ac a day</span>`,
                    'mlp',
                  ),
                )
                .join('')}</div>`
            : ''),
      ).join('')}`,
    );
    const GR = [
        ['Days it ran, of the days possible', po.util, pu.util, pf, 60],
        ['Acres on a running day', po.pace, pu.pace, d1, 22],
        ['Idle days, no ticket', po.idle, pu.idle, d1, Math.max(po.idle || 0, pu.idle || 0) * 1.15 || 1],
        ['Days in breakdown', po.brk, pu.brk, d1, Math.max(po.idle || 0, pu.idle || 0) * 1.15 || 1],
      ],
      X = (v, m) => Math.max(0, Math.min(100, (100 * (v || 0)) / m)).toFixed(1);
    const gd = pn(
      6,
      `${hd('What good machines do differently')}<div class="gh"><span><i class="dot k-t"></i>${nf(po.n || 0)} machines that reached ${nf(W.T)} acres</span><span><i class="dot ho"></i>${nf(pu.n || 0)} still behind</span></div>${GR.map(([l, x, y, f, m]) => `<div class="gd"><span>${l}</span><div class="gx"><i class="gl2"></i><i class="gb" style="left:${Math.min(X(x, m), X(y, m))}%;width:${Math.abs(X(x, m) - X(y, m)).toFixed(1)}%"></i><i class="dot k-t" style="left:${X(x, m)}%"></i><i class="dot ho" style="left:${X(y, m)}%"></i></div><b>${x == null ? '—' : f(x)}</b><em>${y == null ? '—' : f(y)}</em></div>`).join('')}${po.idle < pu.idle ? `<div class="nt" style="padding:10px 0 0">${po.brk >= pu.brk ? 'The good ones do not break down less. They stand idle less.' : 'The good ones stand idle less.'}</div>` : ''}`,
    );
    const dw = [
        ['With a ticket open', I.was.fix, 'r'],
        ['No operator', I.was.staff, 'a'],
        ['No reason on the sheet', I.was.use, 'b'],
      ],
      bw = dw.filter(x => x[1][1]).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0];
    const push = pn(
      6,
      `${hd('Did last week’s push work?')}<div style="display:flex;align-items:center;gap:16px;margin-bottom:12px">${ring((100 * I.wr) / (I.wn || 1), '#e8690b', 72)}<div style="font-size:16px;line-height:1.35"><b>${nf(I.wr)} of the ${nf(I.wn)}</b> machines stopped on ${dt(I.D0)} have run since.</div></div>${dw.map(([l, [a, b], k]) => `<div class="dw"><span>${l}</span>${mt(b ? (100 * a) / b : 0, k, 'big')}<b>${nf(a)} of ${nf(b)}</b><em>${b ? pf((100 * a) / b) : '—'}</em></div>`).join('')}${bw ? `<div class="nt" style="padding:10px 0 0">${bw[0] === 'No operator' ? 'Machines without an operator come back least.' : `“${bw[0]}” came back least.`}</div>` : ''}`,
    );
    const lgw = lgd([
      ['#bcd3c6', 'This season'],
      ['#e8690b', 'Last 7 days'],
      ['#0d3b2b', 'Last season, same week'],
    ]);
    const w1 = pn(
        6,
        hd('Machines running a day', 'average for each week', lgw) + weeks(S.wk, 'run', 'run0', v => nf(Math.round(v)), 'machines a day'),
      ),
      w2 = pn(6, hd('Acres each on a running day', 'average for each week', lgw) + weeks(S.wk, 'each', 'each0', d1, 'ac'));
    return `<div class="gr">${why}${wi}${lev}${gd}${push}${w1}${w2}${nt(`The season gap, the what-if and the two weekly charts read the seasons tab: booked acres, every programme machine, Bayer included. They follow the State filter only. The other cards read IoT acres and follow every filter. Last season’s fleet is ${nf(S.N0)} machines, the count kept on the Cumulative page.`)}</div>`;
  }
  Object.assign(ACT0, {
    fcw(k) {
      state.fcW = state.fcW === k ? '' : k;
      U.lim.fc = 0;
    },
    fco(k) {
      state.fcO = state.fcO === k ? null : k;
    },
    imo(k) {
      state.imO = state.imO === k ? null : k;
    },
    imgo(k) {
      state.fcW = k;
      U.lim.fc = 0;
      ACT.go('focus');
    },
    imrs() {
      state.imR = state.imE = null;
    },
    imset(k, v) {
      state[k] = +v;
    },
    imlive(k, v) {
      state[k] = +v;
      const S = seaAgg(state.wtSt || null),
        V = imV(S),
        q = s => root.querySelector(s);
      q('[data-sv="imR"]').textContent = nf(V.m);
      q('[data-sv="imE"]').textContent = d1(V.a);
      q('[data-sim="im"]').innerHTML = imOut();
    },
  });

  /* ---- downloads: the console's own CSV files, plus three for the two new pages ---- */
  const st0 = () => ({ st: state.wtSt || 'all' });
  function save(name, head, rows) {
    const text = '\ufeff' + [head, ...rows].map(r => r.map(csvCell).join(',')).join('\n'),
      a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = `Wheat-North_${name}_${state.wtSt || 'HR-PB'}_${WRET.yday}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 0);
  }
  const n1 = v => (v == null || !isFinite(v) ? '' : Math.round(v * 10) / 10);
  const PPL = [
    'Operator',
    'Operator mobile',
    'CI',
    'CI mobile',
    'AM',
    'AM mobile',
    'State head',
    'State head mobile',
    'FO',
    'FO mobile',
    'TM',
    'TM mobile',
  ];
  const ppl = m => [
    m.opName,
    m.opNum,
    m.co,
    m.coMob,
    m.am,
    m.amNum,
    wShName(m),
    m.shMob,
    m.retailer.foName,
    m.retailer.foMob,
    m.retailer.tmName,
    m.retailer.tmMob,
  ];
  const stopHead = ['Days stopped', 'Breakdown age (days)', 'IoT acres a running day', 'Acres a day it could add (estimate)'];
  const stopRow = m => [xi(m).q == null ? 'never ran' : xi(m).q, xi(m).down ?? '', n1(xi(m).per), n1(worth(m))];
  function focusCSV() {
    const F = focusAgg(),
      L = WHY[state.fcW] ? F.st.filter(m => xi(m).s === state.fcW) : F.st;
    save(
      'where-to-focus_machines',
      ['Rank', 'Machine', 'Company', 'State', 'Territory', 'To do', ...stopHead, ...PPL],
      L.map((m, i) => [i + 1, m.mc, m.org, stN(m.st), m.territory, WHY[xi(m).s][0], ...stopRow(m), ...ppl(m)]),
    );
  }
  function focusTerrCSV() {
    const F = focusAgg();
    save(
      'where-to-focus_territories',
      [
        'Rank',
        'Territory',
        'State',
        'TM',
        'Machines',
        `Stopped on ${WRET.yday}`,
        'Fix (open ticket)',
        'Staff (no operator)',
        'Use (operator, no ticket)',
        'Ran in the last 3 days %',
        'Acres a day that could come back (estimate)',
        'From fix',
        'From staff',
        'From use',
      ],
      F.terr.map((t, i) => [
        i + 1,
        t.name,
        t.key === '~' ? '' : stN(t.m0.st),
        t.tmN.join(' / '),
        t.n,
        t.st.length,
        t.c.fix,
        t.c.staff,
        t.c.use,
        Math.round(100 * (t.nb || 0)),
        n1(t.w),
        n1(t.by.fix),
        n1(t.by.staff),
        n1(t.by.use),
      ]),
    );
  }
  function improveCSV() {
    const I = impAgg(),
      F = I.F,
      L = ['use', 'staff', 'fix']
        .flatMap(k =>
          F.G[k]
            .slice()
            .sort(worthSort)
            .map(m => [WHY[k][0] + ': ' + WHY[k][2], m, stopRow(m)]),
        )
        .concat(
          I.slow
            .slice()
            .sort((a, b) => xi(a).per - xi(b).per)
            .map(m => [`Slow: runs under ${d1(I.P)} acres a day`, m, [0, '', n1(xi(m).per), n1(I.P - xi(m).per)]]),
        );
    save(
      'how-to-improve_machines',
      ['What to do', 'Machine', 'Company', 'State', 'Territory', ...stopHead, ...PPL],
      L.map(([w, m, s]) => [w, m.mc, m.org, stN(m.st), m.territory, ...s, ...ppl(m)]),
    );
  }
  const CSV = {
    terr: [wterrCSV, 'wterr_csv'],
    map: [wterrCSV, 'wterr_csv'],
    ret: [wplanCSV, 'wplan_csv', () => ({ st: state.wpSt || 'all' })],
    am: [wamCSV, 'wam_csv'],
    fo: [wfoCSV, 'wfo_csv'],
    mc: [wmcCSV, 'wmc_csv'],
    top: [wtopCSV, 'wtop_csv', () => ({ ...st0(), by: state.wtopBy })],
    tgt: [w250CSV, 'w250_csv', () => ({ ...st0(), t: w250T() })],
    drive: [w500CSV, 'w500_csv'],
    bd: [wbdCSV, 'wbd_csv'],
    dry: [wdrCSV, 'wdr_csv', () => ({ st: state.wdrSt || 'all', ly: state.wdrLy })],
    nrby: [wNrByCSV, 'wnrby_csv', () => ({ by: state.wnrBy || 'terr' })],
    noiot: [wNoIotCSV, 'wnoiot_csv'],
    focus: [focusCSV, 'wfocus_csv'],
    'focus machines': [focusCSV, 'wfocus_csv'],
    'focus territories': [focusTerrCSV, 'wfocus_terr_csv'],
    imp: [improveCSV, 'wimp_csv'],
  };
  /* ---- actions: each changes `state` (shared with index.html) or U; run() then redraws ---- */
  let _toastT = 0;
  const toast = t => {
    U.toast = t;
    clearTimeout(_toastT);
    _toastT = setTimeout(() => {
      U.toast = '';
      live.render();
    }, 4000);
  };
  const flip = (l, v) => (Array.isArray(l) ? (l.includes(v) ? l.filter(x => x !== v) : [...l, v]) : [v]);
  const openRow = (f, k) => {
    state[f] = state[f] || {};
    state[f][k] = !state[f][k];
  };
  /* keep the menu open after these; every other action closes it */
  const KEEP_MENU = { menu: 1, cal: 1 };
  /* keys that hold a list: picking a value in their segment clears them */
  const LISTS = { w250Bands: 1, w250Why: 1, w250Terrs: 1, w250Ams: 1 };
  const TRACK = { wsimAc: 'wsim_measure', wsimMc: 'wsim_basis', wdrLy: 'wdr_lastyear', w500Tab: 'w500_tab' };
  const ACT = {
    go(k) {
      if (gateExpired()) {
        gateLock();
        return;
      }
      const g = PG[k][2];
      if (U.last[g]) U.last[g] = k;
      U.sheet = U.mc = null;
      U.sr = false;
      U.toTop = true;
      if (state.view !== VK[k]) {
        state.view = VK[k];
        trackView(VK[k]);
      }
    },
    menu(k) {
      U.menu = U.menu === k ? null : k;
      if (k === 'fday') U.cal = WRET.yday.slice(0, 7);
    },
    sheet(k) {
      U.sheet = k;
      U.cal = WRET.yday.slice(0, 7);
    },
    close() {
      if (U.mc) U.mc = null;
      else U.sheet = null;
    },
    cal(k) {
      U.cal = k;
    },
    flt(k) {
      const i = k.indexOf('|');
      setF(k.slice(0, i), k.slice(i + 1));
      if (U.sheet && U.sheet !== 'all') U.sheet = null;
    },
    fsel(k, v) {
      setF(k, v);
    },
    date(k, v) {
      if (v) setF('day', v);
    },
    clear() {
      clrF();
      if (U.view === 'mc') {
        state.wmcShow = 'all';
        state.wmcRunD = [];
      }
      state.wfoOn = '';
    },
    stog() {
      U.sr = !U.sr;
      U.focusQ = U.sr;
    },
    qx() {
      state[QK()] = '';
      U.focusQ = true;
    },
    csv(k) {
      const [fn, ev, p] = CSV[k];
      fn();
      track(ev, (p || st0)());
    },
    mc(k) {
      const m = WRET.machines.find(x => x.mc === k);
      if (m) {
        U.mc = m;
        track('machine_open', { machine: m.mc, project: 'wheat' });
      }
    },
    set(k, v) {
      state[k] = v;
    },
    set2(k) {
      const i = k.indexOf('|'),
        f = k.slice(0, i),
        v = k.slice(i + 1);
      state[f] = LISTS[f] ? [] : v;
      if (f === 'wsimOrg' || f === 'wsimSt') state.wsimRun = state.wsimApr = null;
      if (f === 'fcW') U.lim.fc = 0;
      if (TRACK[f]) track(TRACK[f], { k: v });
    },
    tog(k) {
      state[k] = !state[k];
    },
    allc(k) {
      U.allC[k] = 1;
    },
    more(k) {
      const [f, c, n] = k.split('|');
      U.lim[f] = +c + +n;
    },
    /* Territories */
    wtexp(k) {
      openRow('wtOpen', k);
    },
    wcterr(k) {
      setF('terr', state.wtTerr === k ? '' : k);
    },
    nr(k) {
      state.wmcShow = k;
      state.wmcQ = '';
      state.wmcRunD = [];
      ACT.go('mc');
    },
    nrby(k) {
      state.wnrBy = k;
      state.wnrOpen = null;
      state.wnrAll = false;
    },
    nrx(k) {
      state.wnrOpen = state.wnrOpen === k ? null : k;
    },
    dr(k) {
      const [f, a, b] = k.split('|');
      drSet(f, a, b);
      U.lim.tgt = 0;
    },
    rund(k) {
      const [f, v] = k.split('|');
      state[f] = v ? flip(state[f], v) : [];
    },
    /* Retailers, AMs, FOs, Machines, Breakdowns */
    wtsort(k) {
      state.wtSort = k;
    },
    wpexp(k) {
      openRow('wpOpen', k);
    },
    wpsort(k) {
      state.wpSort = k;
    },
    wamexp(k) {
      openRow('wamOpen', k);
    },
    wamsort(k) {
      state.wamSort = k;
    },
    wfoexp(k) {
      openRow('wfoOpen', k);
    },
    wfosort(k) {
      state.wfoSort = k;
    },
    wfoon(k) {
      state.wfoOn = k;
    },
    wmcsort(k) {
      state.wmcSort = k;
    },
    wbdsort(k) {
      state.wbdSort = k;
    },
    wbdexp(k) {
      openRow('wbdOpen', k);
    },
    /* Map */
    pin(k) {
      U.pin = U.pin === k ? null : k;
    },
    zoom(k) {
      if (k === 'all') {
        U.zoom = { k: 1, x: WM.W / 2, y: WM.H / 2 };
        return;
      }
      const v = root.querySelector('[data-pan] svg').viewBox.baseVal;
      U.zoom = { k: zClamp((WM.H / v.height) * (k === 'in' ? 1.5 : 1 / 1.5)), x: v.x + v.width / 2, y: v.y + v.height / 2 };
    },
    /* Acre target */
    w250t(k, v) {
      const t = Math.round(+(k || v));
      if (!(t >= 1 && t <= 5000)) {
        toast('Type a target from 1 to 5,000 acres.');
        return;
      }
      state.w250Tgt = t;
      w250Save('mpoc_w250_tgt', t);
      track('w250_target', { t });
    },
    w250d(k, v) {
      const d = k || v || '';
      state.w250Dl = d;
      w250Save('mpoc_w250_dl', d);
    },
    w2sel(k) {
      const i = k.indexOf('|'),
        f = k.slice(0, i);
      state[f] = flip(state[f], k.slice(i + 1));
      U.lim.tgt = 0;
    },
    w2under() {
      const on = (state.w250Bands || []).length === 4 && !state.w250Bands.includes('over');
      state.w250Bands = on ? [] : ['near', 'mid', 'low', 'none'];
      U.lim.tgt = 0;
    },
    w2clr() {
      Object.assign(state, { w250Bands: [], w250Why: [], w250Terrs: [], w250Ams: [], w250Run: 'all', w250RunD: [] });
      U.lim.tgt = 0;
    },
    w2sort(k) {
      state.w250Sort = k;
    },
    w2more() {
      U.lim.tgt = (U.lim.tgt || (U.mob ? 12 : 40)) + 40;
    },
    /* Dry run */
    wdrlyx(k) {
      state.wdrLyEx = flip(state.wdrLyEx || [], k);
      track('wdr_lyex', { k });
    },
    wdrclr() {
      Object.assign(state, { wdrSt: '', wdrOrg: 'ALL', wdrLyEx: [], wdrQ: '' });
    },
    wdrexp(k) {
      state.wdrOpen = state.wdrOpen === k ? '' : k;
    },
    wdrsort(k) {
      state.wdrSort = k;
    },
    ...ACT0,
  };
  /* ---- the page ---- */
  const PAGES = {
    terr: pgTerr,
    ret: pgRet,
    am: pgAm,
    fo: pgFo,
    map: pgMap,
    mc: pgMc,
    focus: pgFocus,
    imp: pgImp,
    top: pgTop,
    tgt: pgTgt,
    drive: pgDrive,
    bd: pgBd,
    dry: pgDry,
    cum: pgCum,
    sim: pgSim,
  };
  /* the pages that read a tab of their own fetch it on first sight, as the console always did */
  const NEED = { cum: [WSN, live.loadWsn], imp: [WSN, live.loadWsn], dry: [WDR, live.loadWdr], sim: [WLY, live.loadWly] };
  function body() {
    const c = conn();
    if (c === 'load') return [skel(), null];
    if (c === 'fail') return [failed('The sheet', 'wpretry'), null];
    const v = U.view,
      [src, load] = NEED[v] || [];
    if (src && !src.loaded && !src.loading && !src.error) setTimeout(load, 0);
    const A = OWN[v] ? null : AG();
    try {
      return [PAGES[v](A), A];
    } catch (e) {
      console.error('[MP-Ops] page', v, e);
      return [failed('This page', 'refresh'), A];
    }
  }
  function html() {
    const [b, A] = body();
    if (!U.mob) return shellD(b, A);
    /* the phone layout on a computer: the same page inside a handset frame */
    return isPhone()
      ? shellM(b, A)
      : `<div class="x frame"><div class="phone">${shellM(b, A)}</div>${ba('device', ic('all', 18) + 'Back to desktop view', 'btn')}</div>`;
  }
  let root = null;
  const KEEP = '.dr,.shb,.pfl,.pop,.twrap';
  const keyOf = (e, i) => e.className + (e.className === 'twrap' ? i : '');
  /* the control that has the keyboard, so that it still has it after the page is redrawn */
  const focusKey = e =>
    e && root.contains(e) && (e.dataset.fa || e.dataset.act)
      ? [e.tagName, e.dataset.fa || '', e.dataset.act || '', e.dataset.k || '', e.type || '']
      : null;
  function draw(app) {
    root = app;
    const page = {},
      box = {},
      q = root.querySelector('[data-q]'),
      ae = document.activeElement,
      sel = q && ae === q ? [q.selectionStart, q.selectionEnd] : null,
      fk = sel ? null : focusKey(ae);
    root.querySelectorAll('[data-scroll]').forEach(e => {
      page[e.dataset.scroll] = e.scrollTop;
    });
    root.querySelectorAll(KEEP).forEach((e, i) => {
      box[keyOf(e, i)] = [e.scrollTop, e.scrollLeft];
    });
    const was = root.querySelector('.dr') ? 'mc' : root.querySelector('.sh') ? 'sheet' : '';
    root.innerHTML = html();
    if (!U.toTop)
      root.querySelectorAll('[data-scroll]').forEach(e => {
        if (page[e.dataset.scroll]) e.scrollTop = page[e.dataset.scroll];
      });
    root.querySelectorAll(KEEP).forEach((e, i) => {
      const k = box[keyOf(e, i)];
      if (k) {
        e.scrollTop = k[0];
        e.scrollLeft = k[1];
      }
    });
    U.toTop = false;
    /* a panel that was already open is redrawn in place: only opening it plays the motion and takes the keyboard */
    const now = U.mc ? 'mc' : U.sheet ? 'sheet' : '';
    if (was)
      root.querySelectorAll('.dr,.sh,.ov').forEach(e => {
        e.style.animation = 'none';
      });
    if (sel || U.focusQ) {
      const n = root.querySelector('[data-q]');
      if (n) {
        n.focus({ preventScroll: true });
        if (sel)
          try {
            n.setSelectionRange(sel[0], sel[1]);
          } catch (_) {}
      }
      U.focusQ = false;
    } else if (now && now !== was) {
      const c = root.querySelector('.dr .xb,.sh .xb');
      if (c) c.focus({ preventScroll: true });
    } else if (fk && !(fk[4] === 'number' && U.mob)) {
      for (const e of root.querySelectorAll(fk[1] ? '[data-fa]' : '[data-act]')) {
        const k = focusKey(e);
        if (k && k.join('\n') === fk.join('\n')) {
          e.focus({ preventScroll: true });
          break;
        }
      }
    }
    root.querySelectorAll('.pop:not(.rt)').forEach(e => {
      const r = e.getBoundingClientRect(),
        w = root.getBoundingClientRect().right - 8;
      if (r.right > w) e.style.left = Math.round(w - r.right) + 'px';
    });
  }
  /* run one action the way index.html's setState does: change, keep the phone's Back button in step, redraw */
  function run(fn) {
    const before = { view: state.view, depth: _ovDepth(state) };
    fn();
    histSync(before);
    live.render();
  }
  const zClamp = k => Math.max(0.8, Math.min(14, k));
  /* listeners, once, on the element index.html draws into. They do nothing while another look or login is on screen. */
  function mount(app) {
    root = app;
    const on = () => live.active();
    let typing = 0,
      dragged = 0,
      pan = null,
      touches = new Map(),
      pinch = null;
    app.addEventListener(
      'click',
      e => {
        if (!on()) return;
        if (performance.now() - dragged < 120) {
          e.stopImmediatePropagation();
          e.preventDefault();
          return;
        }
        if (e.target.closest('[data-act]')) U.menu = null;
      },
      true,
    );
    app.addEventListener('click', e => {
      if (!on()) return;
      const d = e.target.closest('.dti input');
      if (d && d.showPicker) {
        try {
          d.showPicker();
        } catch (_) {}
        return;
      }
      const b = e.target.closest('[data-fa],[data-act],a');
      if (!b) {
        if (U.menu && !e.target.closest('.pop'))
          run(() => {
            U.menu = null;
          });
        return;
      }
      const a = b.dataset.fa;
      if (!a || b.tagName === 'SELECT' || b.tagName === 'INPUT' || b.disabled) return;
      const fn = ACT[a];
      if (!fn) return;
      e.preventDefault();
      if (a === 'csv') {
        fn(b.dataset.k);
        if (U.menu)
          run(() => {
            U.menu = null;
          });
        return;
      }
      run(() => {
        if (!KEEP_MENU[a]) U.menu = null;
        fn(b.dataset.k || '', b.dataset.v);
      });
    });
    app.addEventListener('change', e => {
      const b = e.target,
        fn = on() && ACT[b.dataset.fa];
      if (!fn || (b.tagName !== 'INPUT' && b.tagName !== 'SELECT')) return;
      run(() => fn(b.dataset.k || '', b.value));
      if (b.dataset.fa === 'simset') track('wsim_slider', { k: b.dataset.k });
    });
    app.addEventListener('input', e => {
      if (!on()) return;
      const b = e.target;
      if (b.dataset.q) {
        state[b.dataset.q] = b.value;
        clearTimeout(typing);
        const m = b.dataset.q === 'wmcQ' && wmcExact(b.value);
        if (m) {
          run(() => {
            U.mc = m;
          });
          track('machine_open', { machine: m.mc, project: 'wheat', via: 'search' });
        } else
          typing = setTimeout(() => {
            if (on()) live.render();
          }, 180);
      } else if (b.dataset.live) ACT[b.dataset.live](b.dataset.k, b.value);
    });
    document.addEventListener(
      'keydown',
      e => {
        if (e.key === 'Escape' && on() && U.menu) {
          e.stopImmediatePropagation();
          run(() => {
            U.menu = null;
          });
        }
      },
      true,
    );
    app.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && on() && e.target.matches('tr[data-fa]')) {
        e.preventDefault();
        e.target.click();
      }
    });
    /* the map: drag to move, two fingers or the buttons to zoom. The page keeps scrolling under one finger until it is zoomed. */
    const vb = v => {
        const b = v.viewBox.baseVal;
        return { x: b.x, y: b.y, w: b.width, h: b.height };
      },
      setVb = (v, x, y, w, h) => v.setAttribute('viewBox', [x, y, w, h].map(n => n.toFixed(1)).join(' '));
    const mid = () => {
      const [a, b] = [...touches.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };
    app.addEventListener('pointerdown', e => {
      if (!on()) return;
      const w = e.target.closest('[data-pan]');
      if (!w || e.button || e.target.closest('.zm')) return;
      const v = w.querySelector('svg'),
        r = v.getBoundingClientRect(),
        b = vb(v);
      if (e.pointerType !== 'mouse') {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 2) {
          const m = mid();
          pan = null;
          pinch = { v, r, b, m, s: Math.max(b.w / r.width, b.h / r.height) };
          return;
        }
        if (!U.zoom) return;
      }
      pan = { id: e.pointerId, v, w, x: e.clientX, y: e.clientY, b, s: b.w / r.width, moved: false };
    });
    app.addEventListener('pointermove', e => {
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) {
        const { v, r, b, m, s } = pinch,
          n = mid(),
          k = zClamp(((WM.H / b.h) * n.d) / m.d) / (WM.H / b.h),
          px = b.x + (m.x - r.left) * s,
          py = b.y + (m.y - r.top) * s;
        setVb(v, px - ((n.x - r.left) * s) / k, py - ((n.y - r.top) * s) / k, b.w / k, b.h / k);
        pinch.on = true;
        return;
      }
      if (!pan || e.pointerId !== pan.id) return;
      const dx = e.clientX - pan.x,
        dy = e.clientY - pan.y;
      if (!pan.moved && Math.hypot(dx, dy) < 5) return;
      if (!pan.moved) {
        pan.moved = true;
        pan.w.classList.add('gr2');
      }
      setVb(pan.v, pan.b.x - dx * pan.s, pan.b.y - dy * pan.s, pan.b.w, pan.b.h);
    });
    const end = e => {
      touches.delete(e.pointerId);
      const v = pinch && pinch.on ? pinch.v : pan && pan.moved && e.pointerId === pan.id ? pan.v : null;
      if (v && v.isConnected) {
        const b = vb(v);
        U.zoom = { k: WM.H / b.h, x: b.x + b.w / 2, y: b.y + b.h / 2 };
        dragged = performance.now();
        if (pan) pan.w.classList.remove('gr2');
        setTimeout(() => {
          if (on()) live.render();
        }, 0);
      }
      if (pinch && touches.size < 2) pinch = null;
      if (pan && e.pointerId === pan.id) pan = null;
    };
    /* a trackpad pinch, or the wheel with Ctrl / Cmd held. A plain wheel scrolls the page. */
    let settle = 0;
    app.addEventListener(
      'wheel',
      e => {
        const w = on() && (e.ctrlKey || e.metaKey) && e.target.closest('[data-pan]');
        if (!w) return;
        e.preventDefault();
        const v = w.querySelector('svg'),
          r = v.getBoundingClientRect(),
          b = vb(v),
          f = Math.max(0.8, Math.min(1.25, Math.exp(-e.deltaY * (Math.abs(e.deltaY) < 50 ? 0.01 : 0.0015)))),
          k = zClamp((WM.H / b.h) * f) / (WM.H / b.h),
          fx = (e.clientX - r.left) / r.width,
          fy = (e.clientY - r.top) / r.height,
          x = b.x + b.w * fx * (1 - 1 / k),
          y = b.y + b.h * fy * (1 - 1 / k);
        setVb(v, x, y, b.w / k, b.h / k);
        U.zoom = { k: WM.H / (b.h / k), x: x + b.w / k / 2, y: y + b.h / k / 2 };
        clearTimeout(settle);
        settle = setTimeout(() => {
          if (on()) live.render();
        }, 140);
      },
      { passive: false },
    );
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    let wide = innerWidth,
      rz = 0;
    window.addEventListener('resize', () => {
      clearTimeout(rz);
      rz = setTimeout(() => {
        if (innerWidth === wide) return; // the keyboard or the address bar: only the height changed
        wide = innerWidth;
        if (live.active() && U.mob) live.render();
      }, 200);
    });
    /* the small label over a mark: follows a mouse, stays where a finger tapped */
    const hide = () => {
      const t = app.querySelector('.tip');
      if (t) t.hidden = true;
    };
    const show = e => {
      const src = on() && e.target.closest && e.target.closest('[data-tip]'),
        t = app.querySelector('.tip');
      if (!t) return;
      if (!src) {
        t.hidden = true;
        return;
      }
      t.textContent = src.dataset.tip;
      t.hidden = false;
      const f = (t.closest('.phone') || { getBoundingClientRect: () => ({ left: 0, top: 0, width: innerWidth }) }).getBoundingClientRect(),
        x = e.clientX - f.left,
        y = e.clientY - f.top,
        w = t.offsetWidth,
        h = t.offsetHeight;
      t.style.left = Math.max(6, Math.min(f.width - w - 6, x - w / 2)) + 'px';
      t.style.top = (y - h - 14 < 6 ? y + 18 : y - h - 14) + 'px';
    };
    app.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') show(e);
    });
    app.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') show(e);
    });
    app.addEventListener('pointerleave', hide);
    app.addEventListener('scroll', hide, true);
  }
  return { mount, draw };
}
