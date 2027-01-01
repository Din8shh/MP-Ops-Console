/* The Field look for the IoT logins: the technicians and the IoT head (Potential tamper, At risk, Dry run, Team), the North
   CIs (Needs attention, Acres; Hindi, Punjabi, English) and the North AMs (My CIs). Loaded by field-pages.js.
   Every figure comes from index.html: iotPageAgg, iotTeamAgg, ciAgg, ciAcAgg, amAgg. Clicks are index.html's own (ba). */
export async function pages(F) {
  const { U, live, esc, nf, af, pf, ic, bt, ba, sq, segc, mt, stk, pn, hd, kt, pl, emp, tel, lgd, list, nameC, P, gr, lim, moreB, callI, call, skel, failed, srch, ICO } = F;
  const { state, titleCase, roleHidesView, GATE, IOT, IOTW, iotStName, iotShortDay, iotKm, iotMins, iotTsTxt, iotActOn, iotState, iotAddDays, iotMapHref, navHref, ciT, ciDayTxt, ciWeekday, ciClock, ciDur, ciFirstCase, ciActLbl, ciLang, CI_LANGS, IOT_W, IOT_DRY_SUB, acF, realTel } = live;
  ICO.road = ICO.road || 'M6 3v18M18 3v18M12 4v3M12 10.500v3M12 17v3';
  const PG = [
    ['iottamper', 'Potential tamper', 'sig', 'Tamper'],
    ['iotrisk', 'At risk', 'bat'],
    ['iotdry', 'Dry run', 'road'],
    ['iotteam', 'Team', 'fo'],
    ['iotci', 'Needs attention', 'warn'],
    ['iotcia', 'Acres', 'terr'],
    ['iotam', 'My CIs', 'am'],
  ];
  const TECH = { iottamper: 1, iotrisk: 1, iotdry: 1 };
  let K = [],
    A = null,
    me = null; // the CI or AM whose page this is; null = nobody picked yet
  const own = () => GATE.cur && (GATE.cur.role === 'iotci' || GATE.cur.role === 'iotam');
  const cT = (k, v) => esc(String(ciT(k, v)).replace(/ — /g, ', '));
  const lbl = p => (own() ? cT(p[0] === 'iotci' ? 'need' : p[0] === 'iotcia' ? 'acres' : 'amTitle') : p[1]);
  const nm = t => esc(titleCase(t));
  const noDash = t => esc(String(t || '').replace(/ — /g, ': '));
  const span = (a, b) => (a === b ? iotShortDay(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)} to ${iotShortDay(b)}` : `${iotShortDay(a)} to ${iotShortDay(b)}`);
  const hm = s => String(s || '').slice(11, 16);
  const dh = s => `${iotShortDay(String(s).slice(0, 10))}, ${hm(s)}`;
  const go = (href, inner, cls, lab) => `<a href="${esc(href)}" target="_blank" rel="noopener" class="${cls}"${lab ? ` aria-label="${esc(lab)}"` : ''}>${inner}</a>`;
  const people = (r, n, no, none) => `<div class="ppl"><span><em>${r}</em><b>${n ? nm(n) : realTel(no) ? 'Name not on the sheet' : none}</b>${realTel(no) ? `<em>${esc(no)}</em>` : ''}</span>${callI(r + ' ' + (n || ''), no)}</div>`;

  /* ---- technicians ---- */
  const QS = { new: ['To do', 'tg-r'], open: ['Open', 'tg-a'], closed: ['Closed', 'tg-t'] };
  const WORD = { T: ['ping gap', 'ping gaps', 'gaps'], R: ['outage', 'outages', 'outages'], D: ['day', 'days', 'days'] };
  const KEY = { iottamper: 'T', iotrisk: 'R', iotdry: 'D' };
  const gapT = g => (g == null ? 'length not known' : g >= 1 ? g + ' h' : 'under 1 h');
  const dryT = c => (c.sub === 'low' ? `${iotKm(c.km)} km driven for ${acF(c.ac)} acres (${Math.round((c.km / c.ac) * 10) / 10} km an acre)` : `${iotKm(c.km)} km driven, nothing sprayed`);
  function caseRow(c, k) {
    const s = QS[iotState(c.id)],
      at = k === 'T' ? c.loc : k === 'R' ? c.end : null;
    const a = k === 'T' ? `${dh(c.at)} to ${hm(c.back)}` : k === 'R' && c.at ? dh(c.at) : iotShortDay(c.day);
    const b = k === 'T' ? `${gapT(c.gap)}${c.km >= 0.05 ? `, moved ${iotKm(c.km)} km` : ''}${c.sts ? ` · ${esc(iotTsTxt(c.sts))}` : ''}` : k === 'R' ? `${iotKm(c.km)} km · ${iotMins(c.mins)} · ${nf(c.pings || 0)} pings` : `${dryT(c)} · ${esc(IOT_DRY_SUB[c.sub] || '')}`;
    return `<div class="pr" style="font-size:13.5px"><span><b>${a}</b><em>${b}</em></span><span class="tag ${s[1]}">${s[0]}</span>${at ? go(iotMapHref(at), ic('nav', 17), 'cb lt ci1', 'Open in Maps') : ''}</div>`;
  }
  function techCard(x) {
    const t = x.top,
      k = x.kind,
      [ql, qc] = QS[x.status],
      W = WORD[k],
      w = n => W[n === 1 ? 0 : 1],
      xk = `iot:${k}|${x.mc}`,
      open = !!state.expanded[xk];
    let big, sub, tags;
    if (k === 'T') {
      const bd = String(t.back || '');
      big = `${x.n} <em>${w(x.n)}${x.n > 1 ? ` · dark for ${nf(x.dark)} h in all` : ''}</em>`;
      sub = `Latest: ${dh(t.at)}${bd ? ' to ' + (bd.slice(0, 10) === t.day ? hm(bd) : dh(bd)) : ''}, ${gapT(t.gap)}${t.km >= 0.05 ? `, moved ${iotKm(t.km)} km` : ''}`;
      tags = Object.entries(x.tsN)
        .sort(a => (a[0] === 'SUSPICIOUS_MOVEMENT' ? -1 : 1))
        .map(([s, n]) => `<span class="tag ${s === 'SUSPICIOUS_MOVEMENT' ? 'tg-r' : 'tg-g'}">${esc(iotTsTxt(s))}${n > 1 ? ' × ' + n : ''}</span>`);
    } else if (k === 'R') {
      big = `${iotKm(x.km)} <em>km on zero voltage${x.n > 1 ? ` · ${x.n} outages` : ''}</em>`;
      sub = `${t.at ? `Started ${dh(t.at)}, ` : ''}${iotMins(x.dark)} without power, ${nf(x.pings || 0)} pings`;
      tags = [`<span class="tag tg-r">${esc(String(t.status || 'At risk').replace(' · ', ', '))}</span>`];
    } else {
      const c = {};
      x.cases.forEach(q => (c[q.sub] = (c[q.sub] || 0) + 1));
      big = `${iotKm(x.km)} <em>km driven · ${x.ac > 0 ? acF(x.ac) + ' acres' : 'nothing sprayed'}${x.n > 1 ? ` · ${x.n} days` : ''}</em>`;
      sub = `Latest: ${iotShortDay(t.day)}, ${dryT(t)}`;
      tags = Object.entries(c).map(([s, n]) => `<span class="tag ${s === 'low' ? 'tg-a' : 'tg-r'}">${esc(IOT_DRY_SUB[s] || s)}${n > 1 ? ' × ' + n : ''}</span>`);
    }
    const l = x.last,
      said = (a, who) => `<b>${noDash(a.action)}</b> · ${esc(a.status)}${a.remark ? `<br>${esc(a.remark)}` : ''}<br><em>${iotActOn(a) ? `Done ${iotShortDay(iotActOn(a))} · ` : ''}${esc(String(a.by || '').replace(who, ''))}</em>`,
      older = x.nNew - x.nAfter;
    const ciA = x.cases
      .flatMap(c => IOT.actions['CI|' + c.id] || [])
      .sort((a, b) => (iotActOn(a) + a.ts).localeCompare(iotActOn(b) + b.ts))
      .pop();
    return `<article class="card"><div class="ch"><b class="mcb" style="font-size:16px">${esc(x.mc)}</b><em>${esc(iotStName(x.st))}</em><span class="sp"></span><span class="tag ${qc}">${ql}</span></div>${tags.length ? `<div class="ch">${tags.join('')}</div>` : ''}<div class="big">${big}</div><em style="font-size:13.5px">${sub}</em>${
      x.back
        ? `<div class="note r"><b>Back again.</b> ${x.nAfter} new ${w(x.nAfter)} since it was closed on ${iotShortDay(iotActOn(x.lastClosed))}${older > 0 ? `, plus ${older} older one${older === 1 ? '' : 's'} with no action` : ''}.</div>`
        : x.partly
          ? `<div class="note a"><b>Partly done.</b> ${x.nNew} ${w(x.nNew)} here ${x.nNew === 1 ? 'has' : 'have'} no action yet.</div>`
          : ''
    }${l ? `<div class="note n">${x.back || x.partly ? '<em>Last action</em><br>' : ''}${said(l, /^IoT · /)}</div>` : ''}${ciA ? `<div class="note b"><b>CI:</b> ${said(ciA, /^CI · /)}</div>` : ''}${
      x.op || x.opMob || x.ci || x.ciMob ? people('Operator', x.op, x.opMob, 'Operator not on the sheet') + people('CI', x.ci, x.ciMob, 'CI not on the sheet') : '<div class="ppl"><em>No operator or CI on the sheet for this machine</em></div>'
    }<div class="two3"${IOT_W.url ? '' : ' style="grid-template-columns:1fr"'}>${x.loc ? go(iotMapHref(x.loc), ic('nav', 16) + 'Navigate', 'act') : '<span class="act w off">No location</span>'}${IOT_W.url ? ba('iotact', ic('ok', 16) + (l ? 'Update' : 'Record action'), 'act or3', `data-case="${esc(k + '|' + x.mc)}"`) : ''}</div>${
      x.n > 1 ? ba('exp', `${open ? 'Hide' : 'Show'} all ${x.n} ${W[2]} ${ic(open ? 'up' : 'ch', 15)}`, 'xp', `data-key="${esc(xk)}" aria-expanded="${open}"`) + (open ? `<div>${x.cases.map(c => caseRow(c, k)).join('')}</div>` : '') : ''
    }</article>`;
  }
  const HINT = {
    T: 'Machines whose device went silent. A gap is a lead to check, not proof of tampering.',
    R: 'Machines that moved while the device read zero voltage, by the day the outage started.',
    D: () => `Days a machine drove ${live.DRY_MIN_KM} km or more and sprayed nothing, or ${live.DRY_LOW_KM} km or more at ${live.DRY_KM_PER_AC} km an acre or worse (usually about 1). Over ${live.DRY_LONG_KM} km is a long move. The CIs see these too.`,
  };
  function tech() {
    const mob = U.mob,
      k = A.kind,
      W = WORD[k],
      L = A.machines,
      base = mob ? 12 : 18,
      when = A.dated ? span(A.from, A.to) : 'now',
      km = A.all.reduce((a, m) => a + (m.km || 0), 0),
      h = HINT[k],
      cl = ['Closed', nf(A.cnt.closed), A.cnt.closed === 1 ? 'machine' : 'machines'],
      op = ['Open', nf(A.cnt.open), A.cnt.open === 1 ? 'machine' : 'machines'];
    const tiles =
      k === 'T'
        ? [['Ping gaps', nf(A.cases), when], ...A.TS.opts.slice(0, 2).map(o => [esc(o.t), nf(o.n), 'gaps']), cl]
        : k === 'R'
          ? [['Outages', nf(A.cases), when], ['On zero voltage', iotKm(km), 'km in all'], op, cl]
          : [['Cases', nf(A.cases), 'machine-days, ' + when], ['Driven', iotKm(km), 'km in all'], op, cl];
    const none =
      k === 'T' && A.TS.cur && !A.TS.opts.find(o => o.k === A.TS.cur).n
        ? `No ${esc(iotTsTxt(A.TS.cur).toLowerCase())} gaps in this range.`
        : A.queue === 'new' && A.cnt.all
          ? 'Nothing left to do here. Every machine in this range has an action recorded.'
          : A.q
            ? `No machine matches “${esc(A.q)}”.`
            : A.queue === 'all'
              ? `No ${k === 'D' ? 'dry run cases' : W[1]} in this range.`
              : `No ${A.queue === 'open' ? 'open' : 'closed'} machines here.`;
    return gr(
      pn(mob ? 12 : 5, `<em>To do, ${when}</em><div style="display:flex;align-items:flex-end;gap:12px"><div class="hu">${nf(A.cnt.new)}</div><em style="font-size:16px;padding-bottom:6px">${A.cnt.new === 1 ? 'machine' : 'machines'} to check</em></div><p style="margin-top:10px;font-size:14px;line-height:1.45">${typeof h === 'function' ? h() : h}</p>`, 'or') +
        `<div class="s7 tl4">${tiles.map(([l, n, s], i) => kt(l, n, '', s, i ? '' : 'dg')).join('')}</div>` +
        (IOT_W.url ? '' : '<div class="note a s12">Read-only for now. Recording an action switches on once the IoT workbook’s script is deployed.</div>') +
        `<div class="stq s12"><div class="tabs4" role="tablist" aria-label="Queue">${live.IOT_Q.map(([q, t]) => ba('iotq', `${t} <b>${nf(A.cnt[q])}</b>`, A.queue === q ? 'on' : '', `data-q="${q}" role="tab" aria-selected="${A.queue === q}"`)).join('')}</div>` +
        (A.dated
          ? `<div class="strip7" data-keepx="1">${A.chips
              .map(c => {
                const on = c.f === A.from && c.to === A.to;
                return ba('iotrange', `${c.t} <em>${nf(c.n)}</em>`, 'chip' + (on ? ' on' : ''), `data-from="${c.f}" data-to="${c.to}" aria-pressed="${on}"`);
              })
              .join('')}${A.custom ? `<span class="chip on">${when}</span>` : ''}</div>`
          : '') +
        '</div>' +
        `<div class="s12 nt" style="padding:0 6px"><b>${pl(L.length, 'machine')}</b> · ${nf(L.reduce((a, m) => a + m.n, 0))} ${k === 'D' ? 'cases' : W[2]}${k === 'T' ? '' : ` · ${iotKm(L.reduce((a, m) => a + m.km, 0))} km`}</div>` +
        (L.length ? `<div class="cards s12">${L.slice(0, lim('iot', base)).map(techCard).join('')}</div><div class="s12">${moreB('iot', L.length, base, 'machines')}</div>` : pn(12, emp(none))),
    );
  }
  function team() {
    const mob = U.mob,
      s = f => A.techs.reduce((a, t) => a + (t.tot[f] || 0), 0),
      when = span(A.from, A.to);
    const act = (a, c, b) => (b ? `<span style="display:block;min-width:${mob ? 0 : 120}px"><b>${nf(a)}</b><em> of ${nf(b)} · ${pf(P(a, b))}</em><span style="display:block;margin:5px 0 3px">${mt(P(a, b), 't')}</span><em style="font-size:12.5px">${nf(c)} closed</em></span>` : '<em>none</em>');
    const col = (h, f, x = {}) => ({ h, n: 1, c: h, ...x, f: { t: r => f(r.tot), s: f } });
    const cols = [
      { h: 'Technician and state', f: { t: r => nameC(esc(r.name), r.states.map(x => esc(iotStName(x.st))).join(' · ')) + (realTel(r.mob) ? `<span class="tm">${esc(r.mob)}</span>` : ''), s: r => esc(iotStName(r.st)) } },
      col('Tamper gaps', t => `<b>${nf(t.t)}</b>`),
      col('On machines', t => nf(t.tMc)),
      col('Gaps actioned', t => act(t.tAct, t.tClosed, t.t), { w: 1 }),
      col('At risk', t => `<b>${nf(t.k)}</b>`),
      col('At risk machines', t => nf(t.kMc)),
      col('At risk actioned', t => act(t.kAct, t.kClosed, t.k), { w: 1 }),
      { h: '', c: 'call', top: 1, f: { t: r => (mob ? callI(r.name, r.mob) : call(r.name, r.mob)), s: () => '' } },
    ];
    const hero = (l, n, u, a, c, cls, on, off) =>
      pn(mob ? 12 : 6, `<em>${l}, ${when}</em><div class="hu">${nf(n)}<em style="font-size:18px;letter-spacing:0"> ${u}</em></div><div style="height:12px"></div><div class="stk" style="height:14px;background:${off}"><i style="flex:${a} 0 0px;background:${on}"></i><i style="flex:${Math.max(0, n - a) || (n ? 0 : 1)} 0 0px;background:transparent"></i></div><em style="display:block;margin-top:8px"><b>${nf(a)}</b> actioned, ${nf(c)} closed</em>`, cls);
    return gr(
      hero(A.TS.cur ? 'Potential tamper (' + esc(iotTsTxt(A.TS.cur).toLowerCase()) + ')' : 'Potential tamper', s('t'), 'gaps', s('tAct'), s('tClosed'), 'or', '#10231b', '#ffb066') +
        hero('At risk', s('k'), 'outages', s('kAct'), s('kClosed'), 'dg', '#4fe39f', '#1f5a45') +
        pn(
          12,
          hd('Technicians and their states', 'each case is counted under the technician its row names') +
            (A.techs.length ? list({ min: 1080, nocut: 1, cols, nodes: A.techs.map(r => ({ l: 't', r, key: r.name, open: true, kids: () => r.states.map(x => ({ l: 's', r: x })) })) }) : emp('No technicians or cases in this scope.')) +
            `<div class="nt" style="padding:12px 0 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:200px">${IOT.head ? `IoT head: <b>${esc(IOT.head.name)}</b>${realTel(IOT.head.mob) ? ' ' + esc(IOT.head.mob) : ''}. All technicians report here. ` : ''}Actioned means any action was recorded.</span>${IOT.head ? call(IOT.head.name, IOT.head.mob) : ''}</div>`,
        ),
    );
  }

  /* ---- CIs and AMs ---- */
  const lang = () => `<span class="seg dk w" role="group" aria-label="Language">${CI_LANGS.map(([k, t]) => ba('cilang', t, ciLang() === k ? 'on' : '', `data-l="${k}" lang="${k}" aria-pressed="${ciLang() === k}"`)).join('')}</span>`;
  const hello = (act, sub = '', extra = '') =>
    `<div class="s12 hlo"><div style="flex:1;min-width:180px"><b style="font-size:20px">${cT('hello', { name: titleCase(me.name) })}</b> ${ba(act, cT('change'), 'lnk')}${sub ? `<em style="display:block;font-size:13.5px">${sub}</em>` : ''}</div>${extra}${lang()}</div>`;
  const dayBar = (act, sub) => {
    const b = (d, l, i) => ba(act, ic(i, 20), 'ib2', `aria-label="${cT(l)}" ${d ? `data-d="${d}"` : 'disabled'}`);
    return `<div class="s12 dayb">${b(A.prev, 'prev', 'lt')}<span><b>${esc(ciDayTxt(A.D))}</b><em>${sub || esc(ciWeekday(A.D)) + (A.latest ? ' · ' + cT('latest') : '')}</em></span>${b(A.next, 'next', 'rt')}</div>`;
  };
  const notes = (age, dev) =>
    (A.latest && age > 0 ? `<div class="note a s12">${cT('stale', { n: age + 1 })}</div>` : '') + (dev && A.D > dev ? `<div class="note n s12 wh">${cT('devStops', { day: ciDayTxt(dev) })}</div>` : '');
  function ciCard(x, ro) {
    const L = [];
    (x.Dr || []).forEach(c => L.push(['r', c.sub === 'low' ? cT('dLow', { km: iotKm(c.km), ac: acF(c.ac), r: (Math.round((c.km / c.ac) * 10) / 10).toLocaleString('en-IN') }) : cT(c.sub === 'long' ? 'dLong' : 'dTrip', { km: iotKm(c.km) }), 1]));
    x.T.forEach(c => {
      const t0 = ciClock(c.at),
        t1 = c.back && c.back.slice(0, 10) !== c.day ? ciDayTxt(c.back.slice(0, 10)) + ', ' + ciClock(c.back) : ciClock(c.back);
      L.push([ciFirstCase(c) ? 'r' : 'a', ((c.gap || 0) >= 1 ? cT('off', { h: nf(c.gap), t0, t1 }) : cT('offS', { t0, t1 })) + ((c.km || 0) >= 0.1 ? ' ' + cT('moved', { km: iotKm(c.km) }) : '')]);
    });
    x.R.forEach(c => L.push([ciFirstCase(c) ? 'r' : 'a', cT('cut', { km: iotKm(c.km), dur: ciDur(c.mins) })]));
    const ask = (x.Dr || []).length ? (x.Dr.some(c => c.sub !== 'low') ? 'askD' : 'askL') : x.T.length ? 'askT' : 'askR',
      ph = tel(x.opMob, ic('ph', 16) + cT('call'), 'act', x.op),
      nav = x.loc ? go(navHref(x.loc), ic('nav', 16) + cT('nav'), ph ? 'act w' : 'act') : '',
      l = x.lastAct;
    return `<article class="card"><div class="ch"><b class="mcb" style="font-size:16px">${esc(x.mc)}</b><em>${esc(x.terr || '')}</em><span class="sp"></span><span class="tag ${x.done ? 'tg-t' : x.started ? 'tg-a' : 'tg-r'}">${x.done ? '✓ ' + cT('done') : cT(x.started ? 'started' : 'todo')}</span></div>${x.high ? `<div><span class="tag" style="background:#d6402a;color:#fff">${cT('high')}</span></div>` : ''}<div style="display:grid;gap:7px">${L.map(([c, t, b]) => `<div style="display:flex;gap:9px;font-size:15px;line-height:1.45"><span style="padding-top:1px">${sq(c)}</span><span${b ? ' style="font-weight:600"' : ''}>${t}</span></div>`).join('')}</div><div class="note n">${x.ac == null ? cT('noAc') : x.ac > 0 ? cT('sprayed', { ac: acF(x.ac) }) : cT('notSprayed')}</div>${x.otherDays ? `<div class="note a">${x.otherDays === 1 ? cT('week1') : cT('weekN', { n: x.otherDays })}</div>` : ''}<p style="font-size:14px;color:var(--mu);line-height:1.45">${cT(ask)}</p>${l ? `<div class="note ${x.done ? 't' : 'n'}"><em>${cT('yours')} · ${esc(ciDayTxt(iotActOn(l)))}</em><br><b>${noDash(ciActLbl(l.action))}</b>${l.remark ? '<br>' + esc(l.remark) : ''}</div>` : ''}<div class="ppl"><span><em>${cT('op')}</em><b>${x.op ? nm(x.op) : cT('noOp')}</b></span></div>${ph || nav ? `<div class="two3"${ph && nav ? '' : ' style="grid-template-columns:1fr"'}>${ph}${nav}</div>` : ''}${IOT_W.url && !ro ? ba('ciact', ic('ok', 16) + cT(l ? 'remarkU' : 'remark'), 'act or3', `data-mc="${esc(x.mc)}"`) : ''}</article>`;
  }
  const box = t => pn(12, `<div class="emp" style="font-size:16px">${t}</div>`);
  function need() {
    const mob = U.mob;
    const sect = (t, L) => (L.length ? `<div class="s12" style="display:flex;align-items:center;gap:8px;margin-top:4px"><b style="font-size:18px">${t}</b><em>${nf(L.length)}</em></div><div class="cards s12">${L.map(x => ciCard(x)).join('')}</div>` : '');
    return gr(
      hello('cipick') +
        dayBar('ciday') +
        notes(A.age, A.devLast) +
        (!A.D ? box('—') : !A.list.length
          ? box(cT('none', { day: ciDayTxt(A.D) }))
          : pn(mob ? 12 : 5, `<em>${cT('tToCheck')}</em><div class="hu">${nf(A.list.length)}</div><em>${cT('sub', { day: ciDayTxt(A.D) })}</em>`, 'or') +
            `<div class="s7 tl3">${kt(cT('high'), nf(A.high.length), '', '', 'dg')}${kt(cT('tFirst'), nf(A.first.length), '', '')}${kt(cT('tDone'), nf(A.nDone), '', '')}</div>` +
            sect(cT('high'), A.high) +
            sect(cT('first'), A.first) +
            sect(cT('also'), A.also)),
    );
  }
  function acres() {
    const mob = U.mob,
      L = A.list,
      old = A.latest && A.D < live.istDay(Date.now() - 864e5);
    if (!L.length) return gr(hello('cipick') + box(cT('acNone')));
    const u = cT('acres1');
    return gr(
      hello('cipick') +
        dayBar('ciacday') +
        (old ? `<div class="note a s12">${cT('staleAc')}</div>` : '') +
        pn(mob ? 12 : 5, `<em>${cT('acDay', { day: ciDayTxt(A.D) })}</em><div class="hu">${af(A.ac)}<em style="font-size:18px;letter-spacing:0"> ${u}</em></div>`, 'or') +
        `<div class="s7 tl3" style="--n:2">${kt(cT('ran'), cT('ranOf', { a: nf(A.ran), b: nf(L.length) }), '', '', 'dg')}${kt(cT('season'), nf(A.season), u, cT('toDay', { day: ciDayTxt(A.D) }))}</div>` +
        pn(
          12,
          `<div class="${mob ? '' : 'two'}" style="column-gap:40px">${L.map(x => `<div class="pr" style="min-height:60px"><span style="flex:1;min-width:0"><b class="mcb">${esc(x.mc)}</b>${x.issue ? ` <span class="tag tg-r">${cT('issue')}</span>` : ''}<em>${x.m.opName ? nm(x.m.opName) : cT('noOp')}${x.m.territory ? ' · ' + esc(x.m.territory) : ''}</em></span><span style="text-align:right;flex:none">${x.ac > 0 ? `<b style="font-size:17px">${af(x.ac)} ${u}</b>` : `<em style="color:#8a4a00">${cT('notRan')}</em>`}<em>${cT('seasonW')} ${af(x.season)}</em></span>${callI(x.m.opName || '', x.m.opNum)}</div>`).join('')}</div>`,
        ),
    );
  }
  function pick(am) {
    const q = String(state.ciQ || '').trim().toLowerCase(),
      dg = q.replace(/\D/g, ''),
      H = (am ? live.amRoster() : live.ciRoster()).filter(o => !q || o.name.toLowerCase().includes(q) || (dg && o.mob.includes(dg)));
    const g = st => {
      const L = H.filter(o => o.st === st);
      return L.length
        ? pn(
            12,
            hd(esc(iotStName(st) || '—')) +
              `<div class="${U.mob ? '' : 'two'}" style="column-gap:40px">${L.map(o => ba(am ? 'amme' : 'cime', `<span style="flex:1;min-width:0"><b>${nm(o.name)}</b><em>${esc(o.mob)}</em></span><em>${am ? cT('cisN', { n: nf(o.nCi) }) : cT('mcs', { n: nf(o.n) })}</em>${ic('rt', 16)}`, 'pr prb', `data-mob="${esc(o.mob)}" style="min-height:56px"`)).join('')}</div>`,
          )
        : '';
    };
    return gr(pn(12, `<b style="font-size:26px;letter-spacing:-.02em">${cT('pickT')}</b><p style="margin-top:6px">${cT('pickS')}</p>`, 'or') + `<div class="s12">${lang()}</div><div class="s12 pks">${srch({ k: 'ciQ', ph: String(ciT('pickQ')) })}</div>` + (['HR', 'PB', ''].map(g).join('') || box(cT('pickNone'))));
  }
  function amCard(c) {
    const key = c.mob || '~',
      open = !!(state.amOpen || {})[key],
      todo = c.prob - c.done;
    let body = '';
    if (open && !c.prob) body = `<div class="note n" style="text-align:center">${cT('noProb')}</div>`;
    else if (open && A.wk) {
      const by = {};
      c.items.forEach(x => {
        const o = by[x.mc] || (by[x.mc] = { mc: x.mc, d: 0, f: 0, h: 0, hi: 0 });
        o.d++;
        if (x.first) o.f++;
        if (x.high) o.hi++;
        if (x.done) o.h++;
      });
      body = `<div class="${U.mob ? '' : 'two'}" style="column-gap:40px">${Object.values(by)
        .sort((a, b) => b.hi - a.hi || b.d - a.d || b.f - a.f)
        .map(o => {
          const m = IOTW.byMc[o.mc] || {};
          return `<div class="pr" style="min-height:60px">${sq(o.hi ? 'r' : o.f ? 'a' : 'g')}<span style="flex:1;min-width:0"><b class="mcb">${esc(o.mc)}</b> <em style="display:inline">${m.opName ? nm(m.opName) : cT('noOp')}${m.territory ? ' · ' + esc(m.territory) : ''}</em><em>${o.d === 1 ? cT('probDay1') : cT('probDays', { n: o.d })} · ${cT('handledN', { n: o.h })}</em></span>${callI(m.opName || '', m.opNum)}</div>`;
        })
        .join('')}</div>`;
    } else if (open) body = `<div class="cards in">${live.ciAgg(c.mob, A.D).list.map(x => ciCard(x, 1)).join('')}</div>`;
    return `<article class="card${open ? ' wide' : ''}"><div class="ch"><span style="flex:1;min-width:0"><b style="font-size:17px">${c.mob ? nm(c.name || c.mob) : cT('noCi')}</b><em style="display:block;font-size:13.5px">${c.mob ? esc(c.mob) + ' · ' : ''}${cT('mcs', { n: nf(c.mcs.length) })}</em></span>${todo > 0 ? `<span class="tag tg-r">${nf(todo)} ${cT('todo')}</span>` : c.prob ? `<span class="tag tg-t">✓ ${cT('done')}</span>` : ''}${U.mob ? callI(c.name, c.mob) : tel(c.mob, ic('ph', 15) + cT('callCi'), 'cb lt', c.name)}</div><div class="big">${nf(c.prob)} <em>${cT(A.wk ? 'tProb7' : 'tProb')}${A.wk && c.prob ? ', ' + cT('onMcs', { n: nf(c.mcsProb) }) : ''}</em></div>${c.prob ? stk([[c.high, 'r'], [c.first, 'a'], [Math.max(0, c.prob - c.high - c.first), 'g']], 10) : ''}<div class="lgr" style="margin:0"><span>${sq('r')}${cT('high')} <b>${nf(c.high)}</b></span><span>${sq('a')}${cT('tFirst')} <b>${nf(c.first)}</b></span></div><div class="two3"><div class="note n"><em>${cT('tHandled')}</em><br><b style="font-size:18px">${nf(c.done)} / ${nf(c.prob)}</b></div><div class="note n"><em>${cT('tRan', { day: ciDayTxt(A.A) })}</em><br><b style="font-size:18px">${nf(c.ran)} / ${nf(c.mcs.length)}</b> <em>· ${cT('acOn', { ac: acF(c.ac) })}</em></div></div>${ba('amexp', cT(open ? 'hideCards' : 'openCards') + ' ' + ic(open ? 'up' : 'ch', 15), 'xp', `data-k="${esc(key)}" aria-expanded="${open}"`)}${body}</article>`;
  }
  function am() {
    const mob = U.mob;
    if (!A.list.length) return gr(hello('ampick') + box(cT('amNone')));
    const per = `<span class="seg dk w" role="group">${[['day', 'perDay'], ['7', 'per7']].map(([k, t]) => ba('amper', cT(t), (k === '7') === A.wk ? 'on' : '', `data-p="${k}" aria-pressed="${(k === '7') === A.wk}"`)).join('')}</span>`,
      wk = cT('wk', { a: ciDayTxt(A.from), b: ciDayTxt(A.D) });
    return gr(
      hello('ampick', cT('team', { c: nf(A.list.filter(c => c.mob).length), m: nf(A.mcs) }), per) +
        dayBar('amday', A.wk ? wk : '') +
        notes(A.age, A.devLast) +
        pn(mob ? 12 : 5, `<em>${cT(A.wk ? 'tProb7' : 'tProb')}</em><div class="hu">${nf(A.prob)}</div><em>${A.wk ? cT('onMcs', { n: nf(A.mcsProb) }) + ' · ' + wk : esc(ciDayTxt(A.D))}</em>`, 'or') +
        `<div class="s7 tl4">${kt(cT('high'), nf(A.high), '', '', 'dg')}${kt(cT('tFirst'), nf(A.first), '', '')}${kt(cT('tHandled'), `${nf(A.done)} / ${nf(A.prob)}`, '', A.prob ? pf(P(A.done, A.prob)) : '')}${kt(cT('tRan', { day: ciDayTxt(A.A) }), `${nf(A.ran)} / ${nf(A.mcs)}`, '', cT('acOn', { ac: acF(A.ac) }))}</div>` +
        `<div class="cards s12">${A.list.map(amCard).join('')}</div><div class="nt s12" style="padding:0 6px">${cT('amNote')}</div>`,
    );
  }

  /* ---- filters: the technicians' pages and the team page ---- */
  const d7 = () => (iotAddDays(A.maxD, -6) < A.minD ? A.minD : iotAddDays(A.maxD, -6));
  function filters(v) {
    if (!A || !(TECH[v] || v === 'iotteam')) return [];
    const o = [];
    if (A.maxD) {
      const q = [[A.maxD + '~' + A.maxD, 'Latest day, ' + iotShortDay(A.maxD)], [d7() + '~' + A.maxD, 'Last 7 days'], [A.minD + '~' + A.maxD, 'All dates']],
        cur = A.from + '~' + A.to,
        std = cur === q[1][0];
      o.push({ k: 'dates', l: 'Dates', show: 1, val: span(A.from, A.to), set: !std, opts: q, cur });
      const day = (k, l, d) => o.push({ k, l, more: 1, show: 0, set: false, val: iotShortDay(d), day: { lo: A.minD, hi: A.maxD, cur: d, yday: k === 'from' ? A.minD : A.maxD, lab: k === 'from' ? 'First day' : 'Latest day' } });
      day('from', 'From', A.from);
      day('to', 'To', A.to);
    }
    if (!A.lockSt && A.stOpts.length > 1) {
      const all = live.isAdmin() ? 'All states' : 'All my states';
      o.splice(1, 0, { k: 'st', l: 'State', show: 1, val: A.st ? iotStName(A.st) : all, set: !!A.st, opts: [['', all], ...A.stOpts.map(c => [c, iotStName(c)])], cur: A.st });
    }
    if (A.TS && A.TS.opts.length) o.splice(o.length > 2 ? o.length - 2 : o.length, 0, { k: 'ts', l: 'Status', show: 1, val: A.TS.cur ? iotTsTxt(A.TS.cur) : 'All ' + nf(A.TS.all), set: !!A.TS.cur, opts: [['', `All (${nf(A.TS.all)})`], ...A.TS.opts.map(x => [x.k, `${x.t} (${nf(x.n)})`])], cur: A.TS.cur });
    return o;
  }
  function setF(k, v) {
    if (k === 'dates') [state.itFrom, state.itTo] = v.split('~');
    if (k === 'from') {
      state.itFrom = v || A.minD;
      if (state.itTo && state.itTo < state.itFrom) state.itTo = state.itFrom;
    }
    if (k === 'to') {
      state.itTo = v || A.maxD;
      if (!state.itFrom) state.itFrom = A.from;
      if (state.itFrom > state.itTo) state.itFrom = state.itTo;
    }
    if (k === 'st' && (!v || live.gateAllowsState(v))) state.iotSt = v;
    if (k === 'ts') {
      state.iotTs = v;
      live.track('iot_status_filter', { ts: v || 'all' });
    }
  }
  const late = (w, a) => (w.error ? '' : (!w.loading && setTimeout(() => live.loadIotWheat(), 0), a));
  return {
    role() {
      K = PG.filter(p => !roleHidesView(p[0]));
    },
    ready(v) {
      A = me = null;
      if (!IOT.loaded) {
        if (!IOT.loading && !IOT.error) setTimeout(() => live.loadIoT(), 0);
        return IOT.error ? failed('The IoT sheet', 'iotretry') : skel('the IoT sheet');
      }
      return !IOTW.loaded && v !== 'iottamper' && v !== 'iotrisk' && v !== 'iotteam' ? late(IOTW, skel('the machine sheet')) : '';
    },
    begin(v) {
      if (TECH[v]) A = live.iotPageAgg(v);
      else if (v === 'iotteam') A = live.iotTeamAgg();
      else if (v === 'iotam') (me = state.amPick ? null : live.amMe()) && (A = live.amAgg());
      else (me = state.ciPick ? null : live.ciMe()) && (A = v === 'iotcia' ? live.ciAcAgg() : live.ciAgg());
    },
    sig: () => [state.iotQueue, state.iotQ, state.iotTs, A && A.st, A && A.from, A && A.to, A && A.D, me && me.mob].join('|'),
    head(v) {
      const p = PG.find(x => x[0] === v) || PG[0],
        r = GATE.cur || {},
        north = v === 'iotci' || v === 'iotcia' || v === 'iotam',
        stT = A && !north ? (A.st ? iotStName(A.st) : live.isAdmin() ? 'All states' : A.stOpts.length < 4 ? A.stOpts.map(iotStName).join(' + ') : pl(A.stOpts.length, 'state')) : 'All states';
      return {
        prog: r.role === 'iotam' ? 'Area manager · North' : r.role === 'iotci' ? 'Cluster incharge · North' : r.tech ? `IoT devices · ${titleCase(r.tech)}` : 'IoT devices · All states',
        scope: north ? (me ? titleCase(me.name) : 'Haryana + Punjab') : stT,
        title: north ? cT(v === 'iotci' ? 'need' : v === 'iotcia' ? 'acres' : 'amTitle') : p[1],
        lead: '',
        tabs: K.length > 1 ? K.map(x => ({ k: x[0], t: lbl(x), i: own() ? x[2] : '', on: x[0] === v })) : [],
      };
    },
    bar() {
      const b = x => ({ k: x[0], t: (!own() && x[3]) || lbl(x), i: x[2] });
      return K.length < 2 ? [] : K.length < 6 ? K.map(b) : [...K.slice(0, 4).map(b), { k: 'more', t: 'All pages', i: 'all' }];
    },
    groups: () => [
      ['Device cases', K.slice(0, 4).map(x => ({ k: x[0], t: x[1], i: x[2] }))],
      ['North: CIs and AMs', K.slice(4).map(x => ({ k: x[0], t: x[1], i: x[2] }))],
    ],
    filters,
    setF,
    clear() {
      state.iotQ = state.itFrom = state.itTo = state.iotTs = '';
      if (live.gateCanSwitchStates()) state.iotSt = '';
    },
    search: v => (TECH[v] && A ? { k: 'iotQ', ph: 'Machine, operator or CI', always: 1 } : null),
    csv: v => (TECH[v] && A ? ['iotcsv', 'CSV'] : null),
    count: () => (A && A.machines ? pl(A.machines.length, 'machine') : 'the team'),
    stamp: () => F.stampOf(F.conn(IOT.loaded, IOT.error)),
    banner: () => F.bannerOf(F.conn(IOT.loaded, IOT.error)),
    pages: { iottamper: tech, iotrisk: tech, iotdry: tech, iotteam: team, iotci: () => (me ? need() : pick()), iotcia: () => (me ? acres() : pick()), iotam: () => (me ? am() : pick(1)) },
    sheets: {},
    acts: {},
    get loadingT() {
      return own() ? () => cT('loading') : null;
    },
  };
}
