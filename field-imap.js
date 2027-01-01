/* The India machine map in the Field look: one of the Kharif admin's pages (field-kharif.js asks for pages()), and the whole
   console for PIN 0808, whose programme is this page alone (index.html calls pages() with no second argument).
   imAgg() counts; the word "random" and assigned positions are never mentioned (Dinesh, 2026-12-15). */
export function pages(F, K) {
  const { U, live, P, gr, lim, moreB, place, zmap, fitPts, clump, skel, failed, esc, nf, pf, pl, ic, bt, segc, pn, hd, kt, navA, mw, emp } = F;
  const { state, IM, imAgg, imGeo, imStName, imCost, track } = live;
  const C = { Other: '#e8690b', Planned: '#6a4fc4' },
    INK = { Other: '#1c0f00', Planned: '#fff' },
    TAG = { PS: ['g', 'In PS'], Field: ['t', 'In field'], Sold: ['a', 'Sold'], Unknown: ['a', 'Location not known'] },
    tag = m => `<span class="tag tg-${(TAG[m.status] || TAG.Unknown)[0]}">${(TAG[m.status] || TAG.Unknown)[1]}</span>`,
    tone = m => (m.planned ? 'Planned' : 'Other');
  let A = null;
  const box = () => (U.mob ? [mw(326), 400] : [1290, 900]);
  const show = (pts, mx) => {
    const [bw, bh] = box();
    U.zoom = fitPts(pts, { H: IM.H, bw, bh, mx });
    if (U.mob) requestAnimationFrame(() => document.querySelector('#app .mapw')?.scrollIntoView({ block: 'center' }));
  };
  const line = m =>
    `<div class="pr"><span><b>${esc(m.mc)}</b><em>${m.ps ? esc(m.ps) + ' · ' : ''}${esc(imStName(m.st))}</em>${imCost(m) ? `<em>Cost bucket ${imCost(m)}</em>` : ''}${m.from === 'ping' ? '<em>Position from its last ping</em>' : ''}</span>${tag(m)}</div>`;
  function pinned() {
    if (!U.pin) return '';
    const S = new Set(U.pin.split(',')),
      L = A.mcs.filter(m => S.has(m.mc));
    if (!L.length) return '';
    const ps = L.every(m => m.status === 'PS' && m.ps === L[0].ps) && L[0].ps,
      n = lim('impin', 8);
    return `<div class="imc" role="dialog" aria-label="${L.length > 1 ? pl(L.length, 'machine') : esc(L[0].mc)}"><div style="display:flex;gap:8px;align-items:flex-start"><b style="flex:1;font-size:17px">${L.length > 1 ? pl(L.length, 'machine') + (ps ? ' at ' + esc(ps) : ' here') : 'The pin you picked'}</b>${bt('pin', U.pin, ic('x', 18), 'xb sm', 'aria-label="Close"')}</div><div class="iml">${L.slice(0, n).map(line).join('')}${moreB('impin', L.length, 8, 'machines')}</div>${navA(L[0], ic('nav', 15) + 'Navigate', 'cb or2')}</div>`;
  }
  function map() {
    const mob = U.mob,
      [bw, bh] = box();
    if (!imGeo()) return `<div class="sk" role="status" aria-label="Loading the map" style="height:${bh}px;border-radius:16px"></div>`;
    const has = new Set(A.mcs.map(m => m.st)),
      at = A.mcs.filter(m => m.lat != null);
    return zmap({
      W: IM.W,
      H: IM.H,
      bw,
      bh,
      sig: 'im' + A.mode,
      home: fitPts(at.map(m => IM.proj(m.lon, m.lat)), { H: IM.H, bw, bh, mx: 4, pad: 1.14 }),
      label: `Map of India with ${pl(at.length, 'machine')}`,
      draw: u => {
        const land = IM.base.map(b => `<path d="${b.d}" fill="${has.has(b.code) ? '#d5e3db' : '#e9efeb'}" stroke="#fff" stroke-width="${(1.2 * u).toFixed(2)}"${has.has(b.code) ? ` data-fa="imst" data-k="${b.code}" cursor="pointer"` : ''}/>`).join('');
        const pins = clump(
          at.map(m => {
            const [x, y] = IM.proj(m.lon, m.lat);
            return { x, y, k: tone(m), m };
          }),
          (mob ? 17 : 21) * u,
        )
          .map(q => {
            const key = q.list.map(m => m.mc).join(','),
              on = U.pin === key,
              lab = q.n > 1 && (!mob || q.n > 4),
              r = (q.n < 2 ? 4.5 : Math.min(mob ? 15 : 21, Math.max(lab ? (q.n > 99 ? 13 : q.n > 9 ? 10.5 : 8.5) : 6, (mob ? 6.5 : 8.5) + Math.sqrt(q.n) * (mob ? 0.62 : 0.95)))) * (on ? 1.25 : 1) * u,
              X = q.x.toFixed(1),
              Y = q.y.toFixed(1),
              m = q.list[0];
            return `<g data-fa="pin" data-k="${esc(key)}" cursor="pointer" data-tip="${esc(q.n > 1 ? `${pl(q.n, 'machine')} here\n${imStName(m.st)}` : `${m.mc}\n${(TAG[m.status] || TAG.Unknown)[1]}${m.ps ? ' · ' + m.ps : ''} · ${imStName(m.st)}`)}"><circle cx="${X}" cy="${Y}" r="${Math.max(r, (mob ? 18 : 10) * u).toFixed(1)}" fill="transparent"/><circle cx="${X}" cy="${Y}" r="${r.toFixed(1)}" fill="${C[q.k]}" stroke="${on ? '#10231b' : '#fff'}" stroke-width="${((on ? 2.6 : 1.5) * u).toFixed(1)}"/>${lab ? `<text x="${X}" y="${(q.y + 4.2 * u).toFixed(1)}" text-anchor="middle" font-size="${((q.n > 99 && mob ? 10.5 : 12) * u).toFixed(1)}" style="font-weight:700;pointer-events:none" fill="${INK[q.k]}">${nf(q.n)}</text>` : ''}</g>`;
          })
          .join('');
        const names = place(
          IM.base.filter(b => has.has(b.code)).map(b => ({ x: b.c[0], y: b.c[1], w: A.mcs.filter(m => m.st === b.code).length, t: [mob ? b.code : b.name] })),
          u,
        );
        return land + pins + names;
      },
    });
  }
  const tab = (t, sub, R, kind) => {
    const base = 8,
      name = r => (kind === 'st' ? imStName(r.k) : r.k || 'No PS named');
    return pn(
      12,
      hd(t, sub) +
        R.slice(0, lim('im' + kind, base))
          .map(r => {
            const inn = `<span><b>${esc(name(r))}</b><em>${nf(r.by.PS || 0)} in PS · ${nf(r.by.Field || 0)} in field${r.by.Sold ? ` · ${nf(r.by.Sold)} sold` : ''}</em></span><span class="r"><b style="font-size:17px">${nf(r.n)}</b></span>`;
            return (kind === 'st' ? r.k : r.lat != null) ? bt(kind === 'st' ? 'imst' : 'imps', r.k, inn + ic('rt', 15), 'mlp') : `<div class="mlp">${inn}</div>`;
          })
          .join('') +
        moreB('im' + kind, R.length, base),
    );
  };
  function page() {
    const mob = U.mob,
      seg = segc('implanf', [['all', `${mob ? 'All' : 'All machines'} ${nf(A.all.length)}`], ['other', `${mob ? 'Others' : 'All other machines'} ${nf(A.nOther)}`], ['planned', `${mob ? 'Planned' : 'Planned machines'} ${nf(A.nPlanned)}`]], A.mode, 'dk w'),
      on = A.n - A.noPos.length;
    const lg = `<div class="lgr">${(A.mode === 'all' ? ['Other', 'Planned'] : [A.plan ? 'Planned' : 'Other']).map(k => `<span><i class="sq rd" style="background:${C[k]}"></i>${k === 'Other' ? 'Other machines' : 'Planned machines'}</span>`).join('')}<span>A number is how many machines stand there</span></div>${mob && A.noPos.length ? `<p class="nt" style="padding:8px 0 0">${pl(A.noPos.length, 'machine has', 'machines have')} no location on the sheet and ${A.noPos.length === 1 ? 'is' : 'are'} only in the list below.</p>` : ''}`;
    const m = pn(12, hd(`India · ${pl(A.n, 'machine')}`, mob ? `${nf(on)} on the map; tap a pin for its machines` : 'click a pin for its machines, or a state to zoom to it', mob ? '' : seg) + `<div style="position:relative">${map()}${mob ? '' : pinned()}</div>${mob ? pinned() : ''}${lg}`);
    if (!mob) return gr(m);
    const L = A.mcs.slice().sort((a, b) => imStName(a.st).localeCompare(imStName(b.st)) || String(a.status).localeCompare(String(b.status)) || String(a.ps).localeCompare(String(b.ps)) || a.mc.localeCompare(b.mc, undefined, { numeric: true }));
    const n = lim('iml', 20);
    return gr(
      `<div class="s12 wseg">${seg}</div>` +
        pn(12, `<em>${A.plan ? 'Planned machines' : 'Machines'}</em><div class="hu">${nf(A.n)}</div><em>in ${pl(A.nSt, 'state')}${A.nSold ? ` · ${nf(A.nSold)} sold` : ''}</em>`, 'or') +
        `<div class="k2">${kt('In PS', nf(A.nPs), '', `${pf(P(A.nPs, A.n))} · at ${nf(A.nPsLoc)} PS`, 'dg')}${kt('In field', nf(A.nField), '', pf(P(A.nField, A.n)) + ' of them')}</div>` +
        m +
        tab('By state', 'tap a state to zoom the map to it', A.byState, 'st') +
        tab('By PS', 'in it now, or out in the field', A.byPs, 'ps') +
        pn(12, hd('Machines', 'by state and PS; tap one to find it on the map', F.ba('imcsv', ic('dl', 15) + 'CSV', 'btn')) + (L.length ? L.slice(0, n).map(x => bt('immc', x.mc, `<span><b>${esc(x.mc)}</b><em>${x.ps ? esc(x.ps) + ' · ' : ''}${esc(imStName(x.st))}</em>${imCost(x) ? `<em>Cost bucket ${imCost(x)}</em>` : ''}</span><span class="r">${tag(x)}</span>${ic('rt', 15)}`, 'mlp')).join('') + moreB('iml', L.length, 20, 'machines') : emp('No machine here.'))),
    );
  }
  const M = {
    ready() {
      if (IM.loaded) return '';
      if (!IM.loading && !IM.error) setTimeout(() => live.loadIm(), 0);
      return IM.error ? failed('The machine sheet', 'imretry') : skel('the machines');
    },
    begin() {
      A = imAgg();
    },
    sig: () => state.imPlan,
    head: () => ({ scope: 'India' + (A ? ' · ' + pl(A.n, 'machine') : ''), lead: '' }),
    filters: () => [],
    setF() {},
    clear() {},
    csv: () => null,
    pages: { imap: page },
    sheets: {},
    acts: {
      implanf(k) {
        state.imPlan = k;
        track('india_map_filter', { k });
      },
      imst(k) {
        const b = IM.base && IM.base.find(x => x.code === k);
        U.pin = null;
        if (b) show([[b.bb[0], b.bb[1]], [b.bb[2], b.bb[3]]], 9);
      },
      imps(k) {
        const r = A.byPs.find(x => x.k === k);
        if (r && r.lat != null && IM.proj) show([IM.proj(r.lon, r.lat)], 7);
      },
      immc(k) {
        const m = A.mcs.find(x => x.mc === k);
        if (!m || m.lat == null || !IM.proj) return F.toast('This machine has no location on the sheet.');
        show([IM.proj(m.lon, m.lat)], 7);
        U.pin = m.mc;
      },
    },
  };
  if (K) return M;
  /* PIN 0808: the page on its own */
  const c = () => F.conn(IM.loaded, IM.error);
  return {
    ...M,
    head: () => ({ prog: 'India machine map', title: 'Machine map', scope: M.head().scope, tabs: [{ k: 'imap', t: 'Machine map', i: 'ind', on: true }], lead: 'Every machine, and where it stands', refresh: 'imretry' }),
    bar: () => [],
    groups: () => [],
    search: () => null,
    count: () => 'the map',
    stamp: () => F.stampOf(IM.loaded && !['offline', 'updating', 'error'].includes(live.dataMode) ? 'live' : c(), String(IM.at || '').replace(/\b0(?=\d:\d\d)/, '')),
    banner: () => '',
  };
}
