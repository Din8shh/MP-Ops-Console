/* Built by tools/bayer-look.py. Do not edit here. */
function createKit({ U, live }) {
  const { fmt, realTel, navHref, isPhone, wpDate } = live;
  const esc = s =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const mi = s => String(s).replace(/^-/, '−');
  const nf = v => (v == null || !isFinite(v) ? '—' : mi(fmt(v)));
  const af = v =>
    v == null || !isFinite(v)
      ? '—'
      : ((v = +v), Math.abs(v) < 100 && Math.round(v * 10) % 10 ? mi((Math.round(v * 10) / 10).toLocaleString('en-IN')) : mi(fmt(v)));
  const d1 = v => (v == null || !isFinite(v) ? '—' : Math.abs(v) >= 99.95 ? af(v) : mi((Math.round(v * 10) / 10).toFixed(1)));
  const dty = d => dt(d) + ' ' + String(d).slice(0, 4);
  const dtI = (at, v, w, no = 'Pick a date') =>
    `<span class="dti" style="width:${w}"><b${v ? '' : ' class="no"'}>${v ? dty(v) : no}</b>${ic('cal', 16)}<input type="date" ${at} value="${v || ''}"></span>`;
  const pf = p => (p == null || !isFinite(p) ? '—' : p > 0 && p < 1 ? p.toFixed(1) + '%' : Math.round(p) + '%');
  const dt = iso => (iso ? wpDate(iso).replace('Sept', 'Sep') : '—');
  const pl = (n, w, p) => nf(n) + ' ' + (n === 1 ? w : p || w + 's');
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
  const bt = (act, k, inner, cls = '', at = '') =>
    `<button type="button" data-fa="${act}"${k != null && k !== '' ? ` data-k="${esc(k)}"` : ''}${cls ? ` class="${cls}"` : ''}${at ? ' ' + at : ''}>${inner}</button>`;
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
  const opName = m => m.opName || (m.opNum ? String(m.opNum) : '');
  const opT = m =>
    opName(m)
      ? `<span class="opn">${esc(opName(m))}</span>${m.opName && realTel(m.opNum) ? tel(m.opNum, esc(m.opNum), 'opt', m.opName) : ''}`
      : '<span class="noop">No operator</span>';
  const opS = m => (opName(m) ? esc(opName(m)) : 'No operator');
  const tel = (num, inner, cls, who) =>
    realTel(num)
      ? `<a href="tel:${esc(String(num).replace(/[^\d+]/g, ''))}" data-stop="1" class="${cls}" aria-label="Call ${esc(who)}" data-tip="${esc(who)} · ${esc(String(num).trim())}">${inner}</a>`
      : '';
  const cbt = (who, num, lab, c = '') => tel(num, ic('ph', 15) + (lab == null ? 'Call' : lab), 'cb ' + c, who);
  const navA = (m, inner, cls, at = '') =>
    m.lat != null && m.lon != null
      ? `<a href="${esc(navHref({ lat: m.lat, lon: m.lon }))}" target="_blank" rel="noopener" data-stop="1" class="${cls}"${at ? ' ' + at : ''}>${inner}</a>`
      : '';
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
  function lines({ W, H, S, n, x0 = 0, lab, f = af, unit = '', fs = 12.5, max, mark, band }) {
    const ax = 22,
      top = 18,
      all = S.flatMap(s => s.v.filter(v => v != null)),
      m = max || nice(Math.max(1, ...all)),
      X = i => ((i - x0) * (W - 8)) / Math.max(1, n - x0) + 2,
      Y = v => top + (H - ax - top) * (1 - v / m);
    let o = '';
    for (const g of [m / 2, m])
      o += `<line x1="0" x2="${W}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}" class="gl"/><text x="0" y="${(Y(g) - 4).toFixed(1)}" class="ax" font-size="${fs}">${f(g)}${g === m && unit ? ' ' + unit : ''}</text>`;
    if (band) o += `<rect x="${X(band[0]).toFixed(1)}" y="${top}" width="${Math.max(3, X(band[1]) - X(band[0])).toFixed(1)}" height="${H - ax - top}" fill="#f5821f" opacity=".18"/>`;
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
  return { esc, mi, nf, af, d1, dty, dtI, pf, dt, pl, ICO, ic, bt, ba, sq, chip, segc, mt, stk, ring, dash, COL, donut, pn, hd, csv, rw, kt, sel, emp, nt, og, mcB, opName, opT, opS, tel, cbt, navA, mw, nice, bars, spark, lines, lgd, list, nameC, mlineOf };
}
function createEngine({ U, live, ACT, KEEP_MENU, html, mapH, onSearch, onChange }) {
  const { state, histSync, _ovDepth } = live;
  let root = null;
  const KEEP = '.dr,.shb,.pfl,.pop,.twrap';
  const keyOf = (e, i) => e.className + (e.className === 'twrap' ? i : '');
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
  function run(fn) {
    const before = { view: state.view, depth: _ovDepth(state) };
    fn();
    histSync(before);
    live.render();
  }
  const zClamp = k => Math.max(0.8, Math.min(14, k));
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
      if (onChange) onChange(b);
    });
    app.addEventListener('input', e => {
      if (!on()) return;
      const b = e.target;
      if (b.dataset.q) {
        state[b.dataset.q] = b.value;
        clearTimeout(typing);
        if (!(onSearch && onSearch(b, run)))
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
          k = zClamp(((mapH() / b.h) * n.d) / m.d) / (mapH() / b.h),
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
        U.zoom = { k: mapH() / b.h, x: b.x + b.w / 2, y: b.y + b.h / 2 };
        dragged = performance.now();
        if (pan) pan.w.classList.remove('gr2');
        setTimeout(() => {
          if (on()) live.render();
        }, 0);
      }
      if (pinch && touches.size < 2) pinch = null;
      if (pan && e.pointerId === pan.id) pan = null;
    };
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
          k = zClamp((mapH() / b.h) * f) / (mapH() / b.h),
          fx = (e.clientX - r.left) / r.width,
          fy = (e.clientY - r.top) / r.height,
          x = b.x + b.w * fx * (1 - 1 / k),
          y = b.y + b.h * fy * (1 - 1 / k);
        setVb(v, x, y, b.w / k, b.h / k);
        U.zoom = { k: mapH() / (b.h / k), x: x + b.w / k / 2, y: y + b.h / k / 2 };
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
        if (innerWidth === wide) return;
        wide = innerWidth;
        if (live.active() && U.mob) live.render();
      }, 200);
    });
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
  return { mount, draw, run };
}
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
  const P = (a, b) => (b > 0 ? (100 * a) / b : 0);
  const gr = b => `<div class="gr">${b}</div>`;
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
  const ranks = (L, o = {}) => {
    const m = Math.max(1, ...L.map(x => x[1] || 0));
    return `<div class="rks">${L.map((x, i) => {
      const inn = `<span class="rk">${o.nn ? '' : i + 1 + (o.from || 0)}</span><span class="rkn"><b>${x[0]}</b>${x[2] ? `<em>${x[2]}</em>` : ''}</span><span class="rkb">${x[3] ? `<span style="display:block;width:${Math.max(2, (100 * (x[1] || 0)) / (o.max || m)).toFixed(1)}%">${stk(x[3], 9)}</span>` : mt((100 * (x[1] || 0)) / (o.max || m), o.c || 'o')}</span><b class="rkv">${(o.f || af)(x[1])}${o.u ? `<em> ${o.u}</em>` : ''}</b>`;
      return x[4]
        ? `<button type="button" data-${x[4][3] || 'fa'}="${x[4][0]}" ${x[4][4] || 'data-k'}="${esc(x[4][1])}" class="rk1${x[4][2] ? ' on' : ''}" aria-pressed="${!!x[4][2]}">${inn}</button>`
        : `<div class="rk1">${inn}</div>`;
    }).join('')}</div>`;
  };
  const figs0 = (L, cls = '') =>
    `<section class="pn s12 figs ${cls}" style="--n:${L.length}">${L.map(([l, v, u, s, c]) => `<div><em>${c ? sq(c) + ' ' : ''}${l}</em><b>${v}${u ? `<i> ${u}</i>` : ''}</b>${s ? `<span>${s}</span>` : ''}</div>`).join('')}</section>`;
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
  const fig = (l, v, u, s) =>
    `<div><em>${l}</em><b>${v}${u ? ` <em style="display:inline;font-size:14px;letter-spacing:0">${u}</em>` : ''}</b>${s ? `<em>${s}</em>` : ''}</div>`;
  const sec = (t, s, b) => `<section class="pn"><h3>${t}${s ? ` <em style="font-size:13px;font-weight:400">${s}</em>` : ''}</h3>${b}</section>`;
  const dr = ({ title, org, sub, tags = '', body }) =>
    `<div class="ov" data-fa="close"></div><aside class="dr" role="dialog" aria-modal="true" aria-label="${esc(title)}" data-sheetpanel="close" data-scroll="ddrawer:${esc(title)}"><div class="drh" data-drag="1"><div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:1;min-width:0"><div style="font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.15">${esc(title)}${org ? ` <em style="font-size:15px;letter-spacing:0">${esc(org)}</em>` : ''}</div><em>${sub}</em></div>${bt('close', '', ic('x', 20), 'xb', `aria-label="${esc(C.closeT || 'Close')}"`)}</div>${tags ? `<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;align-items:center">${tags}</div>` : ''}</div><div class="drb">${body}</div></aside>`;
  const person = (l, n, no) =>
    `<div class="pr"><span><em>${l}</em><b>${n ? esc(n) : '<span style="color:#8a4a00">Not on the sheet</span>'}</b>${n && live.realTel(no) ? `<em>${esc(String(no))}</em>` : ''}</span>${n ? call(l + ' ' + n, no) : ''}</div>`;
  const F = {
    U, live, ...kit, P, gr, orgB, hmix, delta, ranks, figs0, lim, moreB, callI, call, mobC, geo, halo, place, zmap, fitPts, clump, arc, fig, sec, dr, person,
    toast: t => toast(t),
    draw: () => live.render(),
  };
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
  const C = await live.pages(F);
  const foot = () => `<footer class="ftr">${esc(live.FOOTNOTE)}${C.foot ? C.foot() : ''}</footer>`;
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
    if (C.role) C.role();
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
