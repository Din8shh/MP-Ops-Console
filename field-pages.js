/* The Field look for every login except the Wheat admin (wheat-field.js) and Bayer (bayer/index.html, self-contained).
   index.html imports this after the PIN and hands it the console's own functions as `live`. This file is the frame: the
   header, the page tabs, the filters, the phone's bars and sheets, the details panel, and the small drawing pieces the
   pages share. What each programme shows is in its own file, loaded for that programme only:
     field-teams.js (Wheat state, sales and company teams) · field-kharif.js · field-iot.js · field-imap.js
   Rules:
   · No figure is counted here or in those files: every number comes from index.html's own functions.
   · data-fa is this look's own click (ACT below, plus the programme's `acts`); data-act is index.html's.
   · Text from a sheet always goes through esc(). */
import { createKit, createEngine } from './field-kit.js?v=1';

export async function createPages(live) {
  const { state, gateExpired, gateLock, trackView, isPhone } = live;
  const U = {
    get view() {
      return state.view;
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
      return state.selected;
    },
    set mc(m) {
      state.selected = m;
    },
    menu: null,
    toast: '',
    sr: false,
    cal: null,
    zoom: null,
    pin: null,
    allC: {},
    lim: {},
  };
  const kit = createKit({ U, live });
  const { esc, nf, af, dt, ICO, ic, bt, ba, sq, mt, stk, pn, hd } = kit;
  Object.assign(ICO, {
    cloud: 'M7 18h10a4 4 0 000-8 6 6 0 00-11.500 1.500A3.500 3.500 0 007 18z',
    pend: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 3',
    warn: ICO.bd,
    prod: 'M8 4h8v4l2 3v9H6v-9l2-3zM6 14h12',
    cup: ICO.top,
    ind: 'M12 21s7-5.700 7-11a7 7 0 10-14 0c0 5.300 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
    bat: 'M3 8h15v8H3zM21 11v2M10 9l-2 3h4l-2 3',
    sig: 'M4 18v-3M9 18v-7M14 18V8M19 18V5M4 4l16 16',
    edit: 'M4 20h4L19 9l-4-4L4 16z',
    lang: 'M4 6h9M8 4v2c0 4-2 7-5 8M5 10c1 2 4 4 7 4M13 20l4-10 4 10M14.500 17h5',
  });
  /* ---- drawing pieces the pages share ---- */
  const P = (a, b) => (b > 0 ? (100 * a) / b : 0);
  const gr = b => `<div class="gr">${b}</div>`;
  /* stacked share of two or three companies, with the counts in words under it */
  const orgB = (u, s, o) =>
    `<span class="ob">${stk(
      [
        [u, 'o'],
        [s, 't'],
        [o, 'g'],
      ],
      7,
    )}<em>${
      [
        [u, 'UPL'],
        [s, 'SWAL'],
        [o, 'Open'],
      ]
        .filter(x => x[0] > 0)
        .map(x => x[1] + ' ' + nf(x[0]))
        .join(' · ') || 'none'
    }</em></span>`;
  const hmix = r =>
    `<span class="ob">${stk(
      [
        [r.Active, 't'],
        [r.Idle, 'a'],
        [r.Breakdown, 'r'],
      ],
      7,
    )}<em>${nf(r.Active)} active · ${nf(r.Idle)} idle · ${nf(r.Breakdown)} down</em></span>`;
  const delta = (p, good) =>
    p == null || !isFinite(p)
      ? '<em>—</em>'
      : `<b class="${p >= 0 === (good !== false) ? 'up' : 'dn'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p) < 10 ? Math.abs(p).toFixed(1) : Math.round(Math.abs(p))}%</b>`;
  /* ranked bars: [[name, value, sub, parts?, at?]]; at = [act, key, on] makes the row a button */
  const ranks = (L, o = {}) => {
    const m = Math.max(1, ...L.map(x => x[1] || 0));
    return `<div class="rks">${L.map((x, i) => {
      const inn = `<span class="rk">${o.nn ? '' : i + 1 + (o.from || 0)}</span><span class="rkn"><b>${x[0]}</b>${x[2] ? `<em>${x[2]}</em>` : ''}</span><span class="rkb">${x[3] ? `<span style="display:block;width:${Math.max(2, (100 * (x[1] || 0)) / (o.max || m)).toFixed(1)}%">${stk(x[3], 9)}</span>` : mt((100 * (x[1] || 0)) / (o.max || m), o.c || 'o')}</span><b class="rkv">${(o.f || af)(x[1])}${o.u ? `<em> ${o.u}</em>` : ''}</b>`;
      return x[4]
        ? `<button type="button" data-${x[4][3] || 'fa'}="${x[4][0]}" ${x[4][4] || 'data-k'}="${esc(x[4][1])}" class="rk1${x[4][2] ? ' on' : ''}" aria-pressed="${!!x[4][2]}">${inn}</button>`
        : `<div class="rk1">${inn}</div>`;
    }).join('')}</div>`;
  };
  /* figures in one row: [[label, value, unit, sub, colour]] */
  const figs0 = (L, cls = '') =>
    `<section class="pn s12 figs ${cls}" style="--n:${L.length}">${L.map(([l, v, u, s, c]) => `<div><em>${c ? sq(c) + ' ' : ''}${l}</em><b>${v}${u ? `<i> ${u}</i>` : ''}</b>${s ? `<span>${s}</span>` : ''}</div>`).join('')}</section>`;
  /* how much of a long list is on screen: all of a short one at a tap, 60 more at a time of a long one */
  const lim = (key, base) => U.lim[key] || base;
  const moreB = (key, n, base, word = '') => {
    const c = lim(key, base);
    if (c >= n) return '';
    const big = n - c > 90,
      to = big ? c + 60 : n;
    return bt('lim', key + '|' + to, `${big ? `Show 60 more of ${nf(n)}` : `Show all ${nf(n)}`}${word ? ' ' + word : ''} ${ic('ch', 15)}`, 'xp');
  };
  const callI = (who, num) => kit.tel(num, ic('ph', 17), 'cb lt ci1', who);
  const call = (who, num, lab = 'Call', c = 'lt') => kit.tel(num, ic('ph', 15) + lab, 'cb ' + c, who);
  const mobC = (who, num) => (U.mob ? callI(who, num) : call(who, num));
  /* ---- maps: one projection for any outline ---- */
  function geo(feats, W, H, pad = 10, bb) {
    let [a, b, c, d] = bb || [180, 90, -180, -90];
    const rings = g => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat());
    if (!bb)
      feats.forEach(f =>
        rings(f.geometry).forEach(r =>
          r.forEach(([x, y]) => {
            a = Math.min(a, x);
            c = Math.max(c, x);
            b = Math.min(b, y);
            d = Math.max(d, y);
          }),
        ),
      );
    const k = Math.cos((((b + d) / 2) * Math.PI) / 180),
      s = Math.min((W - 2 * pad) / ((c - a) * k), (H - 2 * pad) / (d - b)),
      ox = (W - (c - a) * k * s) / 2,
      oy = (H - (d - b) * s) / 2;
    const pr = (x, y) => [ox + (x - a) * k * s, oy + (d - y) * s];
    const path = f =>
      rings(f.geometry)
        .map(r => {
          let q = '',
            lx = 1e9,
            ly = 1e9;
          r.forEach((p, i) => {
            const [X, Y] = pr(p[0], p[1]);
            if (i && Math.abs(X - lx) + Math.abs(Y - ly) < 1.1) return;
            q += (i ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1);
            lx = X;
            ly = Y;
          });
          return q + 'Z';
        })
        .join('');
    const cen = f => {
      let A = 0,
        cx = 0,
        cy = 0;
      const r = rings(f.geometry)
        .slice()
        .sort((p, q) => q.length - p.length)[0]
        .map(p => pr(p[0], p[1]));
      for (let i = 0; i < r.length - 1; i++) {
        const t = r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
        A += t;
        cx += (r[i][0] + r[i + 1][0]) * t;
        cy += (r[i][1] + r[i + 1][1]) * t;
      }
      return A ? [cx / (3 * A), cy / (3 * A)] : r[0];
    };
    return { pr, path, cen };
  }
  const halo = (u = 1) => `paint-order="stroke" stroke="#f1f5f2" stroke-width="${(4 * u).toFixed(1)}" stroke-linejoin="round"`;
  /* labels that do not run into each other: biggest first */
  function place(L, u = 1) {
    const on = [];
    return L.sort((a, b) => b.w - a.w)
      .filter(l => {
        const w = (Math.max(...l.t.map(x => x.length)) * 7.2 + 6) * u,
          h = (l.t.length * 15 + 4) * u,
          x = l.x - w / 2,
          y = l.y - h / 2;
        if (on.some(o => x < o[0] + o[2] && x + w > o[0] && y < o[1] + o[3] && y + h > o[1])) return false;
        on.push([x, y, w, h]);
        return true;
      })
      .map(l =>
        l.t
          .map(
            (t, i) =>
              `<text x="${l.x.toFixed(1)}" y="${(l.y + (-(l.t.length - 1) * 7.5 + i * 15 + 4) * u).toFixed(1)}" text-anchor="middle" font-size="${((i ? 12.5 : 13) * u).toFixed(1)}" style="font-weight:${i ? 400 : 700};pointer-events:none" fill="${l.dk ? '#fff' : '#10231b'}" ${l.dk ? '' : halo(u)}>${esc(t)}</text>`,
          )
          .join(''),
      )
      .join('');
  }
  /* A map that zooms and moves. The land is W × H units; the box on the page is bw × bh pixels. draw(u) is asked for the
     marks with u = units per pixel at the present zoom, so a pin or a label keeps its size on the screen while the land
     grows under it. sig: when it changes the map goes back to `home` ({k,x,y}; all of it when there is none). */
  function zmap({ W, H, bw = W, bh = H, sig = '', home, label = 'Map', draw, lock }) {
    if (U.mapSig !== U.view + sig) {
      U.mapSig = U.view + sig;
      U.zoom = null;
      U.pin = null;
    }
    const all = { k: H / Math.max(H, (W * bh) / bw), x: W / 2, y: H / 2 };
    U.mapH = H;
    U.mapAll = home || all;
    const z = U.zoom || home || all,
      vh = H / z.k,
      vw = (vh * bw) / bh;
    return `<div class="mapw pnb"${lock ? '' : ' data-pan="1"'}${U.zoom && U.mob ? ' style="touch-action:none"' : ''}><svg viewBox="${(z.x - vw / 2).toFixed(1)} ${(z.y - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" width="100%" style="display:block;aspect-ratio:${bw}/${bh}" role="img" aria-label="${esc(label)}">${draw(vh / bh, z)}</svg>${lock ? '' : `<div class="zm">${bt('zoom', 'in', '+', '', 'aria-label="Zoom in"')}${bt('zoom', 'out', '−', '', 'aria-label="Zoom out"')}${bt('zoom', 'all', ic('map', 18), '', 'aria-label="Show all"')}</div>`}</div>`;
  }
  /* the zoom that shows these points ([[x, y]]) in a box of bw × bh */
  const fitPts = (pts, { H, bw, bh, mx = 9, pad = 1.18, mn = 0.5 }) => {
    if (!pts.length) return null;
    const xs = pts.map(p => p[0]),
      ys = pts.map(p => p[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys),
      h = Math.max(y1 - y0, ((x1 - x0) * bh) / bw, 1) * pad;
    return { k: Math.max(mn, Math.min(mx, H / h)), x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  };
  /* machines at nearly the same place on the screen become one pin */
  function clump(pts, r) {
    const g = {};
    pts.forEach(p => {
      const k = Math.round(p.x / r) + '|' + Math.round(p.y / r) + '|' + p.k;
      const q = g[k] || (g[k] = { key: k, x: 0, y: 0, n: 0, k: p.k, ring: true, list: [] });
      q.x += p.x;
      q.y += p.y;
      q.n++;
      q.ring = q.ring && !!p.ring;
      if (p.m) q.list.push(p.m);
    });
    return Object.values(g)
      .map(q => ({ ...q, x: q.x / q.n, y: q.y / q.n }))
      .sort((a, b) => a.n - b.n);
  }
  const arc = (x, y, r, parts, u = 1) => {
    const tot = parts.reduce((a, b) => a + b[0], 0) || 1;
    let a = -Math.PI / 2,
      o = '';
    parts
      .filter(p => p[0] > 0)
      .forEach(([v, c]) => {
        const b = a + ((2 * Math.PI * v) / tot) * 0.9999,
          l = b - a > Math.PI ? 1 : 0;
        o += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 ${l} 1 ${(x + r * Math.cos(b)).toFixed(1)} ${(y + r * Math.sin(b)).toFixed(1)}Z" fill="${c}" opacity=".88"/>`;
        a = b;
      });
    return o + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(2 * u).toFixed(1)}"/>`;
  };
  /* ---- the details panel: a drawer on a computer, a sheet on a phone ---- */
  const fig = (l, v, u, s) =>
    `<div><em>${l}</em><b>${v}${u ? ` <em style="display:inline;font-size:14px;letter-spacing:0">${u}</em>` : ''}</b>${s ? `<em>${s}</em>` : ''}</div>`;
  const sec = (t, s, b) => `<section class="pn"><h3>${t}${s ? ` <em style="font-size:13px;font-weight:400">${s}</em>` : ''}</h3>${b}</section>`;
  const dr = ({ title, org, sub, tags = '', body }) =>
    `<div class="ov" data-fa="close"></div><aside class="dr" role="dialog" aria-modal="true" aria-label="${esc(title)}" data-sheetpanel="close" data-scroll="ddrawer:${esc(title)}"><div class="drh" data-drag="1"><div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:1;min-width:0"><div style="font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.15">${esc(title)}${org ? ` <em style="font-size:15px;letter-spacing:0">${esc(org)}</em>` : ''}</div><em>${sub}</em></div>${bt('close', '', ic('x', 20), 'xb', `aria-label="${esc(C.closeT || 'Close')}"`)}</div>${tags ? `<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;align-items:center">${tags}</div>` : ''}</div><div class="drb">${body}</div></aside>`;
  /* one person to call: role, name, number (the button only where the number is real) */
  const person = (l, n, no) =>
    `<div class="pr"><span><em>${l}</em><b>${n ? esc(n) : '<span style="color:#8a4a00">Not on the sheet</span>'}</b>${n && live.realTel(no) ? `<em>${esc(String(no))}</em>` : ''}</span>${n ? call(l + ' ' + n, no) : ''}</div>`;
  /* ---- the programme's pages ---- */
  const F = {
    U, live, ...kit, P, gr, orgB, hmix, delta, ranks, figs0, lim, moreB, callI, call, mobC, geo, halo, place, zmap, fitPts, clump, arc, fig, sec, dr, person,
    toast: t => toast(t),
    draw: () => live.render(),
  };
  /* ---- filters: {k, l, val, set, opts, cur, multi, day:{lo, hi, cur, yday, lab}, more:true} ---- */
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const isOn = (f, v) => (f.multi ? f.cur.includes(v) : String(v) === String(f.cur));
  function calend(f) {
    const { lo, hi, cur } = f.day;
    U.cal = U.cal || cur.slice(0, 7);
    const y = +U.cal.slice(0, 4),
      m = +U.cal.slice(5),
      p2 = x => String(x).padStart(2, '0'),
      w = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(),
      n = new Date(Date.UTC(y, m, 0)).getUTCDate(),
      pv = m === 1 ? `${y - 1}-12` : `${y}-${p2(m - 1)}`,
      nx = m === 12 ? `${y + 1}-01` : `${y}-${p2(m + 1)}`,
      yd = f.day.yday || hi,
      on = cur === yd;
    return `<div class="cal">${bt('flt', f.k + '|', (on ? ic('ok', 16) : '') + `<span>${f.day.lab || 'Yesterday'}</span><em>` + dt(yd) + '</em>', 'op' + (on ? ' on' : ''))}<div class="calh">${bt('cal', pv, ic('lt', 18), '', `aria-label="Month before"${pv < lo.slice(0, 7) ? ' disabled' : ''}`)}<span>${MON[m - 1]} ${y}</span>${bt('cal', nx, ic('rt', 18), '', `aria-label="Month after"${nx > hi.slice(0, 7) ? ' disabled' : ''}`)}</div><div class="calg">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<em>${d}</em>`).join('')}${'<i></i>'.repeat((w + 6) % 7)}${Array.from(
      { length: n },
      (_, i) => {
        const d = `${y}-${p2(m)}-${p2(i + 1)}`;
        return bt('flt', f.k + '|' + d, i + 1, d === cur ? 'on' : '', d < lo || d > hi ? 'disabled' : '');
      },
    ).join('')}</div></div>`;
  }
  const optB = (f, big) =>
    f.day
      ? calend(f)
      : f.opts
          .map(([v, t]) =>
            bt(
              'flt',
              f.k + '|' + v,
              `<span>${esc(t)}</span>${isOn(f, v) ? ic('ok', big ? 18 : 16) : ''}`,
              (big ? 'op big' : 'op') + (isOn(f, v) ? ' on' : ''),
              `role="option" aria-selected="${isOn(f, v)}"`,
            ),
          )
          .join('');
  const few = f => f.multi || (f.opts && f.opts.length <= 4 && f.opts.every(o => o[1].length < 15));
  const fldS = f =>
    f.day
      ? `<div class="fl"><label>${f.l}</label><div style="display:grid;grid-template-columns:auto 1fr;gap:8px">${bt('flt', f.k + '|', f.day.lab || 'Yesterday', 'cb yb' + (f.day.cur === (f.day.yday || f.day.hi) ? '' : ' lt'))}${kit.dtI(`data-fa="fsel" data-k="${f.k}" min="${f.day.lo}" max="${f.day.hi}" aria-label="Pick a day"`, f.day.cur, '100%')}</div></div>`
      : few(f)
        ? `<div class="fl"><span class="lb">${f.l}</span><span class="seg">${f.opts.map(([v, t]) => bt('flt', f.k + '|' + v, esc(t), isOn(f, v) ? 'on' : '', `aria-pressed="${isOn(f, v)}"`)).join('')}</span></div>`
        : `<div class="fl"><label>${f.l}<select data-fa="fsel" data-k="${f.k}"${f.off ? ' disabled' : ''} style="margin-top:6px">${f.opts.map(([v, t]) => `<option value="${esc(v)}"${isOn(f, v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>${f.off ? `<em style="font-size:12.5px">${f.off}</em>` : ''}</div>`;
  const srch = (s = C.search(U.view)) =>
    !s
      ? ''
      : `<span class="srch">${ic('sr', 16)}<input type="search" data-q="${s.k}" value="${esc(state[s.k] || '')}" placeholder="${esc(s.ph)}" aria-label="${esc(s.ph)}" autocomplete="off">${state[s.k] ? bt('qx', s.k, ic('x', 14), '', 'aria-label="Clear the search"') : ''}</span>`;
  function filterBar(L) {
    const A = L.filter(f => !f.more),
      M = L.filter(f => f.more),
      s = C.search(U.view),
      n = L.filter(f => f.set).length,
      B = (id, l, v, set, icn, pop, rt) =>
        `<div>${bt('menu', id, `<span><em>${l}</em>${esc(v)}</span>${ic(icn, 15)}`, 'fbt' + (set ? ' set' : ''), `aria-expanded="${U.menu === id}" aria-haspopup="true"`)}${U.menu === id ? `<div class="pop${rt ? ' rt' : ''}"${pop[1] || ''}>${pop[0]}</div>` : ''}</div>`;
    if (!L.length) return '';
    const mset = M.filter(f => f.set);
    return `<div class="fb">${A.map((f, i) => B('f' + f.k, f.l, f.val, f.set, f.day ? 'cal' : 'ch', [U.menu === 'f' + f.k ? optB(f) : '', ` role="listbox" aria-label="${f.l}"`], i > 2 && i > A.length - 3)).join('')}${M.length ? B('more', 'More filters', mset.length ? mset.map(f => f.val).join(', ') : M[0].l + (M.length > 1 ? ` and ${M.length - 1} more` : ''), mset.length, 'ch', [`<div class="mfl">${U.menu === 'more' ? M.map(fldS).join('') : ''}</div>`], 1) : ''}${n || (s && state[s.k]) ? bt('clear', '', ic('x', 15) + 'Clear', 'clr') : ''}</div>`;
  }
  /* ---- what the header says about the data: P.stamp() gives [word, detail, colour] ---- */
  const LVC = { live: '#4fe39f', busy: '#ffb066', bad: '#ff8d7a', off: '#b5d1c4' };
  const stamp = () => {
    const [t, d, c] = C.stamp();
    return `<i style="background:${LVC[c] || LVC.live}"></i><span class="lvt${t.length > 5 ? ' lvw' : ''}"><span>${esc(t)}</span>${d ? `<s> · </s><span>${esc(d)}</span>` : ''}</span>`;
  };
  const skel = (what = 'today’s sheet', n) => {
    const s = (h, w = '100%', r = 10) => `<div class="sk" style="height:${h}px;width:${w};border-radius:${r}px"></div>`,
      b = (n, h) => `<section class="pn s${n} gap10" style="align-content:start;min-height:${h}px">${s(16, '38%')}${s(U.mob ? 46 : 58, '52%', 14)}${s(h - 140)}</section>`;
    return `<div class="nt" role="status" style="font-size:15px;padding:0 6px 14px"><b>${C.loadingT ? C.loadingT() : `Loading ${what}.`}</b>${n != null ? ` ${kit.pl(n, 'second')} so far.` : ''}${C.loadingT ? '' : n > 15 ? ' Google can be slow just after the sheet is edited.' : ' The first load can take up to 20 seconds.'}</div><div class="gr">${b(7, 330)}${b(5, 330)}${b(6, 260)}${b(6, 260)}${b(12, 380)}</div>`;
  };
  const failed = (what, act) =>
    `<section class="pn s12"><div class="emp"><b style="font-size:18px;color:var(--tx)">${what} did not load.</b><br>Google can be slow just after the sheet is edited. Try again in a minute.<br>${ba(act, 'Try again', 'btn')}</div></section>`;
  const bnr = (cls, icn, t, d, act) =>
    `<div class="bnr ${cls}" role="status">${ic(icn, 18)}<span><b>${t}</b> ${d}</span>${act ? `<span class="sp"></span>${ba(act, 'Try again', 'btn')}` : ''}</div>`;
  /* the sheet's state in the header and the strip under it. st: live | load | fail | upd | err | off; at: the copy's time */
  const conn = (loaded, error) => {
    const m = live.dataMode;
    return !loaded ? (error ? 'fail' : 'load') : m === 'updating' ? 'upd' : m === 'offline' || m === 'error' ? (navigator.onLine ? 'err' : 'off') : 'live';
  };
  const at0 = () => String(live.lastUpdated || '').replace(/\b0(?=\d:\d\d)/, '');
  const stampOf = (c, at = at0()) =>
    state.refreshing && c === 'live'
      ? ['Checking the sheet', '', 'busy']
      : { live: ['Live', at, 'live'], load: ['Loading', '', 'busy'], fail: ['Sheet not answering', '', 'bad'], upd: ['Updating', 'showing ' + (at || 'an earlier copy'), 'busy'], err: [U.mob ? 'Not answering' : 'Sheet not answering', 'data as of ' + at, 'bad'], off: ['Offline', 'data as of ' + at, 'off'] }[c];
  const bannerOf = (c, act = 'refresh', at = at0()) =>
    c === 'upd'
      ? bnr('up', 'rf', 'Getting fresh data.', `This is the copy from ${esc(at || 'earlier')}. It changes by itself when the sheet answers.`)
      : c === 'err'
        ? bnr('er', 'bd', 'The sheet is not answering.', `You are seeing the copy from ${esc(at)}. Google can be slow just after the sheet is edited.`, act)
        : c === 'off'
          ? bnr('of', 'off', 'You are offline.', `Data as of ${esc(at)}. Filters and pages still work; it updates when you are back online.`)
          : '';
  Object.assign(F, { skel, failed, bnr, srch, conn, stampOf, bannerOf });
  const C = await live.pages(F); // {begin, head, bar, pages, filters, setF, clear, search, csv, stamp, banner, ready, panel, sheets, acts, sig …}
  const foot = () => `<footer class="ftr">${esc(live.FOOTNOTE)}${C.foot ? C.foot() : ''}</footer>`;
  /* ---- the frame ---- */
  function shellD(body, L) {
    const v = U.view,
      N = C.head(v),
      s = C.search(v),
      cs = C.csv(v);
    const tab = t =>
      t.pages
        ? `<span>${bt('menu', 'g' + t.k, t.t + ic('ch', 15), t.on ? 'on' : '', `aria-expanded="${U.menu === 'g' + t.k}"`)}${U.menu === 'g' + t.k ? `<div class="pop">${t.pages.map(p => bt('go', p.k, ic(p.i, 18) + `<span>${p.t}</span>` + (p.k === v ? ic('ok', 16) : ''), 'op' + (p.k === v ? ' on' : ''))).join('')}</div>` : ''}</span>`
        : bt('go', t.k, (t.i ? ic(t.i, 17) : '') + t.t, t.on ? 'on' : '', t.on ? 'aria-current="page"' : '');
    const head = `<header class="hb0"><div class="hb1"><div class="lgo"><i>${N.logo || 'UPL'}</i><span>${N.name || 'Ops Console'}<br><em style="font-size:13px;font-weight:400">${esc(N.prog)}</em></span></div><nav class="g1" aria-label="Pages">${N.tabs.map(tab).join('')}</nav><span class="sp"></span>${N.right || ''}${ba(N.refresh || 'refresh', stamp() + ' ' + ic('rf', 15), 'lv0' + (state.refreshing ? ' spin' : ''), 'title="Check the sheet again"')}<span style="position:relative">${bt('menu', 'acc', ic('fo', 18), 'xb sm', `aria-label="Menu" aria-expanded="${U.menu === 'acc'}"`)}${U.menu === 'acc' ? `<div class="pop rt">${ba('device', ic('all', 18) + '<span>Phone view</span>', 'op')}${ba('logout', ic('out', 18) + '<span>Log out</span>', 'op')}</div>` : ''}</span></div></header>`;
    const tools = `<span class="sp"></span>${N.tools || ''}${srch(s)}${cs ? `<button type="button" data-act="${cs[0]}" class="btn">${ic('dl', 15)}${cs[1] || 'CSV'}</button>` : ''}`;
    const row2 = N.pills
      ? `<nav class="g2" aria-label="Pages in this group">${N.pills.map(p => bt('go', p.k, ic(p.i, 17) + p.t, 'pl' + (p.k === v ? ' on' : ''), p.k === v ? 'aria-current="page"' : '')).join('')}${tools}</nav><h1 class="vh">${N.title}</h1>`
      : `<div class="ttl"><div><h1>${N.title}</h1>${N.lead ? `<em>${N.lead}</em>` : ''}</div>${tools}</div>`;
    return `<div class="x dsk" data-scroll="dmain:${v}">${head}${row2}<main class="mn">${filterBar(L)}${C.banner()}${body}</main>${foot()}</div>${over(L)}`;
  }
  function shellM(body, L) {
    const v = U.view,
      N = C.head(v),
      B = C.bar(v),
      s = C.search(v),
      n = L.filter(f => f.set).length,
      show = s && (U.sr || s.always || state[s.k]);
    return `<div class="x mob" data-scroll="main:${v}"><header class="phd"><span style="flex:1;min-width:0"><h1>${N.title}</h1><span class="lv0" role="status">${N.scope ? `<span class="lvt">${esc(N.scope)}</span>` : ''}<span class="lvs">${stamp()}</span></span></span>${N.right || ''}${s && !s.always ? bt('stog', '', ic('sr', 20), 'ib', `aria-label="${esc(s.ph)}"`) : ''}${ba(N.refresh || 'refresh', ic('rf', 20), 'ib' + (state.refreshing ? ' spin' : ''), 'aria-label="Refresh"')}${B.length < 5 && !B.some(b => b.k === 'more') ? ba('logout', ic('out', 20), 'ib', 'aria-label="Log out"') : ''}</header>${show ? `<div class="phs">${srch(s)}</div>` : ''}${L.length ? `<div class="pfl">${bt('sheet', 'all', ic('fil', 17) + (C.filT || 'Filters') + (n ? ` <span class="cnt">${n}</span>` : ''), 'f1')}${L.filter(f => !f.off).map(f => bt('sheet', 'f' + f.k, (f.set || f.show ? esc(f.val) : f.l) + ic('ch', 14), f.set ? 'set' : '')).join('')}</div>` : ''}<main class="mn">${live.install()}${C.banner()}${body}</main>${foot()}${
      B.length
        ? `<nav class="bnav" aria-label="Pages">${B.map(b => {
            const on = b.k === v || (b.k === 'more' && !B.some(x => x.k === v));
            return bt(
              b.k === 'more' ? 'sheet' : 'go',
              b.k === 'more' ? 'pages' : b.k,
              `<span class="ic">${ic(b.i, 20)}</span>${b.t}`,
              on ? 'on' : '',
              on ? 'aria-current="page"' : '',
            );
          }).join('')}</nav>`
        : ''
    }</div>${over(L)}`;
  }
  const shWrap = (t, b, f) =>
    `<div class="ov" data-fa="close"></div><div class="sh" role="dialog" aria-modal="true" aria-label="${esc(t)}" data-sheetpanel="sheetclose"><div class="shh" data-drag="1"><b>${t}</b>${bt('close', '', ic('x', 20), 'xb', `aria-label="${esc(C.closeT || 'Close')}"`)}</div><div class="shb">${b}</div>${f ? `<div class="shf">${f}</div>` : ''}</div>`;
  function over(L) {
    let o = '';
    const v = U.view,
      q = U.sheet;
    if (q === 'pages')
      o = shWrap(
        'All pages',
        C.groups()
          .map(
            ([t, G]) =>
              `<div><div class="lb" style="font-weight:600;font-size:13.5px;margin-bottom:7px">${t}</div><div class="ap">${G.map(p => bt('go', p.k, ic(p.i, 20) + `<span>${p.t}</span>`, p.k === v ? 'on' : '')).join('')}</div></div>`,
          )
          .join('') + `<div class="ap">${ba('logout', ic('out', 20) + '<span>Log out</span>')}</div>`,
      );
    else if (q === 'all') {
      const s = C.sort && C.sort(v),
        cs = C.csv(v);
      o = shWrap(
        'Filters',
        L.map(fldS).join('') +
          (s ? `<div class="fl"><label>Sort by<select data-fa="set" data-k="${s.k}" style="margin-top:6px">${s.opts.map(([k, t]) => `<option value="${esc(k)}"${String(s.cur) === String(k) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>` : '') +
          (cs ? `<button type="button" data-act="${cs[0]}" class="btn">${ic('dl', 15)}${cs[1] || 'CSV'}</button>` : ''),
        bt('clear', '', 'Clear') + bt('close', '', 'Show ' + C.count(), 'p'),
      );
    } else if (q && C.sheets && C.sheets[q]) {
      const S = C.sheets[q]();
      o = shWrap(S.t, S.b, S.f);
    } else if (q && q[0] === 'f') {
      const f = L.find(x => 'f' + x.k === q);
      if (f)
        o = shWrap(
          f.l,
          f.day ? `<div class="pn" style="display:grid;justify-items:center">${calend(f)}</div>` : `<div class="pn" style="padding:6px">${optB(f, 1)}</div>`,
          f.multi ? bt('close', '', 'Show ' + C.count(), 'p') : '',
        );
    }
    if (U.mc && C.panel) o += C.panel(U.mc);
    return `<div class="x ovr ${U.mob ? 'mob' : 'dsk'}">${o}${U.toast ? `<div class="toast" role="status">${esc(U.toast)}</div>` : ''}<div class="tip" hidden></div></div>`;
  }
  /* ---- actions ---- */
  let _tt = 0;
  function toast(t) {
    U.toast = t;
    clearTimeout(_tt);
    _tt = setTimeout(() => {
      U.toast = '';
      live.render();
    }, 4000);
  }
  const KEEP_MENU = { menu: 1, cal: 1 };
  const ACT = {
    go(k) {
      if (gateExpired()) {
        gateLock();
        return;
      }
      U.sheet = U.mc = null;
      U.sr = false;
      U.toTop = true;
      if (state.view !== k) {
        state.view = k;
        trackView(k);
      }
    },
    menu(k) {
      U.menu = U.menu === k ? null : k;
      U.cal = null;
    },
    sheet(k) {
      U.sheet = k;
      U.cal = null;
    },
    close() {
      if (U.mc) U.mc = null;
      else U.sheet = null;
    },
    cal(k) {
      U.cal = k;
    },
    flt(k) {
      const i = k.indexOf('|'),
        f = k.slice(0, i),
        L = C.filters(U.view).find(x => x.k === f);
      C.setF(f, k.slice(i + 1));
      if (L && L.multi) {
        if (!U.mob) U.menu = 'f' + f;
      } else if (U.sheet && U.sheet !== 'all') U.sheet = null;
    },
    fsel(k, v) {
      C.setF(k, v);
    },
    clear() {
      C.clear();
    },
    stog() {
      U.sr = !U.sr;
      U.focusQ = U.sr;
    },
    qx(k) {
      state[k] = '';
      U.focusQ = true;
    },
    set(k, v) {
      state[k] = v;
    },
    set2(k) {
      const i = k.indexOf('|');
      state[k.slice(0, i)] = k.slice(i + 1);
    },
    lim(k) {
      const i = k.lastIndexOf('|');
      U.lim[k.slice(0, i)] = +k.slice(i + 1);
    },
    allc(k) {
      U.allC[k] = 1;
    },
    pin(k) {
      U.pin = U.pin === k ? null : k;
    },
    zoom(k) {
      if (k === 'all') {
        U.zoom = null;
        return;
      }
      const v = document.querySelector('#app [data-pan] svg').viewBox.baseVal;
      U.zoom = { k: Math.max(0.4, Math.min(14, (U.mapH / v.height) * (k === 'in' ? 1.5 : 1 / 1.5))), x: v.x + v.width / 2, y: v.y + v.height / 2 };
    },
    ...C.acts,
  };
  let sig = null;
  function html() {
    const v = U.view;
    let b,
      L = [];
    if (C.role) C.role(); // the PIN can change without a reload
    const wait = C.ready && C.ready(v);
    if (wait) b = wait;
    else
      try {
        if (C.begin) C.begin(v);
        L = C.filters(v);
        const s = v + '|' + C.sig();
        if (s !== sig) {
          if (sig != null && sig.split('|')[0] === v) U.lim = {};
          sig = s;
        }
        b = C.pages[v] ? C.pages[v]() : failed('This page', 'refresh');
      } catch (e) {
        console.error('[MP-Ops] page', v, e);
        b = failed('This page', 'refresh');
      }
    if (!U.mob) return shellD(b, L);
    return isPhone() ? shellM(b, L) : `<div class="x frame"><div class="phone">${shellM(b, L)}</div>${ba('device', ic('all', 18) + 'Back to desktop view', 'btn')}</div>`;
  }
  const E = createEngine({ U, live, ACT, KEEP_MENU, html, mapH: () => U.mapH || 1, onSearch: (b, run) => !!(C.onSearch && C.onSearch(b, run)) });
  return { mount: E.mount, draw: E.draw, C, F };
}
