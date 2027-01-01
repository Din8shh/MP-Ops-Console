# MP · AF Machine Deployment — Ops Console

Self-contained static site (no build step, no framework) implementing Phase 2 of the
PRD. Recreated from the Claude Design handoff `MP Ops Console.dc.html` as plain
HTML/CSS/JS + inline-SVG maps. Same deploy shape as `din8shh.github.io/MP-map-view`.

## Files
- `index.html` — the whole app: state machine, the views (Insights / Map / Territory tables /
  Machine locations / Weather / Area Managers, …), global filter bar, KPI strip,
  machine-detail drawer, mobile layout, plus the SVG map/pin/choropleth engines and
  the **data layer** (CSV fetch → parse → derive → demo fallback).
- `machines.js` — 401 **mock** rows (`export const MACHINES`) in the exact object shape
  every view consumes. Used as the demo/fallback dataset.
- `mapdata.js` — `export const BASE` (MP district GeoJSON) + `COORDS` (territory
  centroids). Reused directly for map geometry.
- `states/india-full/mapdata.js` — every Indian state / UT as one outline (districts dissolved), for the India machine map.
  Built by `tools/india-full-build.py` from the same udit-001 source as `states/india/` (which holds only the seven programme states).
- `wheat-field.js` + `wheat-field.css` — the **Wheat admin's pages in the Field look** (see **Wheat admin, the Field look**), loaded
  by `index.html` for that login only.
- `field-*.js` + `field-pages.css` — the **Field look for every other login** (see that section).
- `bayer/index.html` — the **Bayer partner page**: self-contained, reads Bayer's own workbook (see **Partner pages**).
- `manifest.webmanifest`, `sw.js`, `icons/` — the PWA (see **PWA** below). `icons/icon.svg` is the source; the PNGs
  were rasterised from it with macOS `qlmanage -t` + `sips` (no ImageMagick here).

## Layout / responsive
`state.device` picks `desktopHTML` vs `mobileHTML`; it is seeded from — and re-synced on every
crossing of — the `(max-width:820px)` media query (`isPhone()`, `onBreakpoint`). `mobileHTML`
renders two ways off the same markup: on a real phone it is **full-bleed** (no bezel/notch/desktop
toggle, `100dvh`, `env(safe-area-inset-*)` padding, viewport-relative map heights, touch-sized
controls); above the breakpoint it keeps the 392×840 handset frame so the layout stays previewable
from the desktop rail's phone button. The map SVG carries `touch-action:auto` while locked (a finger
scrolls the page over it) and `none` once unlocked, where two-pointer pinch zooms.

**The phone carries the whole dashboard** — every view the role allows, plus the full filter set.
Both paths consume the *same* `vals()` output; only presentation differs. Desktop tables are
fixed-px grids (~940px+) that cannot reflow, so on mobile each hierarchy row (territory / AM / BM /
pending) renders through one shared card builder, `mHierCardHTML`, with `r.indent` becoming a left
rule + inset. Drill-down still runs on `state.expanded` and the shared `data-act="exp"` handler, so
Territory→Cluster→Machine behaves identically on both.

- **Nav** — `M_VIEWS` (role-filtered by `mViews()`) fills a bottom bar: first `M_PRIMARY` (4) inline,
  the rest behind "More". `state.sheet` (`null|'filters'|'more'`) drives the overlays via `mSheetHTML`.
- **Filters** — `mFiltersHTML` reuses the desktop element IDs (`stSelect`, `terrSelect`, …,
  `searchInput`), so the existing `change`/`input` handlers cover it with no extra wiring. Keep those
  IDs in sync if the desktop bar changes. The header button badges `activeFilterCount()`.
- **Paging** — the mobile machine list is capped at `state.listLimit` (`MLIST_PAGE`, 60) with a
  Load-more button. `render()` resets it whenever the filter signature changes, so a stale offset is
  never applied to a freshly-filtered (shorter) set.

### Phone standards (the mobile audit, 2026-10-13 — `docs/mobile-plan.md`)
The phone layout was audited against Apple HIG / Material 3 / WCAG 2.2 and brought up to these rules. Each is
the non-obvious one a later edit would otherwise quietly break:

- **Scroll position survives a re-render (`data-scroll`).** `render()` swaps `app.innerHTML`, which rebuilt every
  scroller at 0 — so expanding a card, "Load more" or a filter select threw the reader to the top. Each scroll
  container carries `data-scroll="<key>"` (`main:<view>`, `dmain:<view>`, `drawer:<mc>`, `ddrawer:<mc>`,
  `sheet:<title>`); `render()` reads them before the swap and writes them back before `paint()`. **A changed
  filter signature (`fsig`) is the one deliberate reset, and only for the page scrollers** — the filter sheet's
  own scroller keeps its place while you pick. A new scroll container needs a key or it will snap to the top.
  Tapping the tab you are already on scrolls it to the top and does not re-render.
- **Back is a close, not an exit (`histSync` / `popstate`).** An installed PWA has no chrome; the hardware back
  button used to quit the app from inside a drawer. Opening an overlay or changing view pushes one history
  entry (`_hist`, phone only); Back undoes one step. A step closed by a TAP removes its own entry with
  `history.go(-n)` + `_popIgnore`. **A tab picked from the More sheet closes the sheet AND changes the view in
  one setState, so it `replaceState`s the sheet's entry into a view entry** — go() is async and a push straight
  after it would land first. Anything that closes an overlay must go through `setState`, or history drifts.
- **Landscape phones are phones.** `PHONE_MQ` is `(max-width:820px), (max-height:500px) and (pointer:coarse)`;
  the same string is copied into the stylesheet's first `@media`. At 932×430 the width test alone gave the
  desktop layout, whose filter bar and KPI strip filled the screen. Landscape then hides the weather banner
  (`.mWx`), turns the bottom bar icon-beside-label (44px) and pads the shell by the left/right safe-area insets.
- **Minimums on a phone: 44px targets, 16px fields, 11px text.** `ctlSel(mob)`, `seg(active, touch)`,
  `zoomOverlayFor`, `refreshLink` and the sheet / drawer / call buttons carry them explicitly. **The shared
  chromeless builders (Insights, Leaders, Products, Cumulative, Recap, MP products) are corrected by an
  attribute-selector backstop in the phone `@media`** (`[style*="font-size:9px"]` → 11px, `min-height:44px` on
  buttons / selects) rather than forked six ways — which also means a *new* inline `font-size` under 11px
  there is quietly raised, and a new control needs no per-site work. `input,select,textarea{font-size:16px
  !important}` is the one `!important` justified by every control sizing itself inline; it stops iOS zooming the
  page on focus, and it reaches the concern form and PIN field because it is not scoped to `#app`.
- **ink2 for small text.** `#9C988F` (ink3) is 2.9:1 on white; the phone `@media` lifts any inline
  `color:#9C988F` (and SVG text with that fill) to `#6E6A62`. **The `C` token values are untouched** — only
  which ink a piece of text wears changes. Use ink3 for disabled / decorative text only. The repeated label
  patterns are the classes `.mLbl` / `.mCap`.
- **Maps are drawn for a 1000-unit viewBox, so marks are sized in px × k.** `mapK(svg)` is map units per screen
  pixel (≈1.1 on the desktop panel, ≈3 on a phone). Under `mapTouch()` labels, pins and bubbles are sized
  `px*k`, a 44px hit area is added (an invisible disc per pin; the tap goes to the **nearest** pin, not the
  last-painted disc), and labels carry `data-fs` so `applyTransform` divides them by the zoom. A bubble's
  figure is shown only if it FITS. The phone map box takes the map's own aspect (`aspect-ratio: W/H`,
  `max-height:60vh`); zoom controls overlay its corner.
  **Touch is decided by the INPUT, never by k.** `mapTouch()` is the phone layout or a `(hover:none)` device. The
  first build keyed it on `k>1.5`, which a ~1024px desktop window also crosses: hit discs then covered the pins
  and the mouse lost its hover labels and pin↔table highlight. A mouse always keeps the original marks.
  **Weather labels are decluttered (`wxDeclutter`).** At a readable size the clustered western-MP districts
  printed over each other. Biggest fleet first, a label is drawn whole, as its ran/total figure alone, or not at
  all; it re-runs on every zoom (positions × zoom, sizes fixed), so pinching into a crowded patch brings its
  labels back. A hidden label's district stays tappable and is listed under the map.
- **Charts:** the phone's 400-unit charts are raised ×1.25 in `scaleChartText()` (once per SVG, `data-ts`),
  and a tap places the crosshair (`touchstart`) and leaves it there.
- **Animate only on open (`_ovFresh`).** `render()` rebuilds the whole tree on every state change, so an
  animation on a sheet would replay each time a select inside it changed. `_ovKey` records the overlay of the
  previous render; `.mSheetIn` / `.mScrimIn` are emitted only on the render in which it OPENS, and the same
  flag is what moves focus to the dialog's close button. All animation sits inside
  `prefers-reduced-motion:no-preference`.
- **Sheets are dialogs.** `role="dialog" aria-modal`, a sticky footer (the filter sheet's "Show N machines"),
  swipe-down dismissal on the grab handle / header only (`data-drag`, delegated on `app`, `touch-action:none`
  there so it never fights the body's scroll), Escape closes drawer then sheet.
- **A chromeless page's header names its OWN scope** (`mPageScope`), not the fleet filter's state — "Insights ·
  All India", not "GJ Operations". The status stamp in the header is the refresh button. The PWA install offer
  shows on the Map only; the offline strip stays on every view.
- **Not testable in the preview browser:** the landscape `pointer:coarse` clause (the emulator does not set a
  coarse pointer at ≥768px). The `max-width:820px` form of the same rules is, and is what was exercised.
- **Local testing trap:** the app registers `sw.js` on `127.0.0.1`/`localhost`, and inside the desktop app's
  preview pane the worker's own fetches fail, after which it serves its stale precache — you will be reading
  yesterday's `index.html`. `navigator.serviceWorker.getRegistrations()` → `unregister()` right after load.

### Phone structure and the information hierarchy (`docs/mobile-ia-plan.md`, 2026-10-22)
Reviewed against *Mobile First* and the NN/g IA guide; M1–M11 and I1–I6 are built. The rules a later edit would break:
- **One structure, desktop and phone.** `RAIL_GROUPS` + `RAIL_GROUP_NAMES` (Today · People · Season) drive the desktop
  rail AND the phone's **"All pages"** sheet (`mMoreHTML`: every page the role has, grouped, two per row, fitting
  320 × 560). A new view goes into `RAIL_GROUPS`, or it appears in neither.
- **One name table.** `NAV_TITLE` = full name (headings, browser title, All pages sheet); `RAIL_LBL` = the short
  form for the rail, the phone bar and the phone header, and `M_VIEWS` labels come from it. The Yesterday page is
  **Daily recap** (`#/daily-recap`); "Yesterday" now means only the day.
- **A bar per role** (`ROLE_BAR`, Kharif only): `mViews()` puts the role's tabs first, the rest in rail order. Five
  pages show as five tabs (`nPrim`); more than five show four + All pages. **`homeView()` is the landing page**:
  `norun` for field logins, else the project's home (Map). Leadership's bar opens with Cumulative but lands on the Map.
- **Didn't run (`norun`)** is a field-only fleet view (`roleHidesView`): `v.norun` groups the scope's non-Active
  machines (no reason · breakdown · no operator · never sprayed), so its total equals Idle + Breakdown. Desktop and
  phone share `norunBodyHTML`; it pages with `listLimit`.
- **Content before navigation on the phone.** The status card + four `ph:1` number cards render only on
  `homeView()`; the weather banner only on Weather. Every page ends with `mNextHTML` (`M_NEXT`).
- **The phone header names the page** (`nav.label`), with `mPageScope(view) · mSub` under it; `mPageScope`'s
  default branch reads `state.st` for the fleet pages.
- **No Call button without a real number** (`realTel`: ≥10 digits), in the hierarchy rows, the escalation list and
  the operator line. The sheet's "0" and a date in a number column both fail it.
- **Insights folds on the phone** (Season mode): `fold()` + `state.insOpen`, opened with `data-act="insfold"`.
- A **different PIN** resets scope, filters and page (`_bootRole` in `bootApp`); a re-lock with the same PIN keeps them.

**The desktop rail sizes itself off viewport HEIGHT, and that is load-bearing.** An admin carries twelve
buttons — **thirteen under MP**, where the MP products view joins them; measured after that addition, all
thirteen still fit unscrolled at a 620px viewport (clamped to 27px each) and the list starts scrolling around
440px rather than clipping, which is the designed degradation. At a fixed 46×42 the aside wants ~850px once the logo, phone button and vertical "Confidential" label
are counted, and the shell is a fixed `100vh` with `overflow:hidden`. The old fixed sizing degraded *silently*:
the buttons (default `flex-shrink:1`) squeezed to a ~23px floor, then overlapped the phone button, then fell off
the bottom below ~460px of viewport height — and the ones lost are the LAST in the list, Products and
Cumulative, which is exactly what got reported missing. A 1366×768 laptop at 150% Windows scaling, or a browser
zoomed past ~125%, sits in that range. So `.navbtn` height and `.railNav` gap are `clamp()`ed against `vh`
(42px → 26px, continuous — no tier cliffs), the logo and the Confidential label give up their space first, and
the list scrolls with a slim dark scrollbar below ~450px rather than clipping. Two rules follow: **rail geometry
belongs in the stylesheet, not in an inline `style=`** (an inline style silently beats the media query — the
logo shrink was written twice before that was spotted), and any new view added to the rail costs ~30px at the
small end, so re-check the short-viewport case when you add one.

`activeFilterCount()` is the single source of truth for "is this view narrowed?" — it feeds both
`anyFilter` (the "(filtered)" label + Clear button, desktop and mobile) and the mobile Filters badge.
It measures against the **role's** baseline via `gateDefaultOrg()`, not the global one: a UPL/SWAL
login has its org forced by the gate, so the old `org !== 'Both'` test marked every scoped user as
permanently filtered. **`st` is deliberately excluded** — state is a scope, not a filter: it has its
own labelled control on desktop, `clear` doesn't reset it, and the active state is always in the
header. Counting it would render a Clear button that leaves it behind.

**The footnote is one string in one place.** `FOOTNOTE` + `footnoteHTML(mob)` (just above `desktopHTML`)
render it three ways off the same constant: a fixed strip under the desktop `<main>` — a sibling of the
scroller, not content, so it is on *every* view including the chromeless ones and nothing has to opt in —
the foot of the phone's scroller, and a line on the PIN-gate card (which is built outside `#app`, hence
the third call site). Reword it in `FOOTNOTE` only. The desktop `<main>` carries `min-height:0` so it
yields to the strip inside the fixed-`100vh` shell instead of pushing it off; the rail is a sibling of
that whole column, so its height clamp is untouched.

## Motion (2026-11-25, Dinesh: "a lively vibe, subtle")
One block in `<style>` (MOTION) and one in the script (`motionAfterRender`, called last in `render()`). The rules a later
edit would break:
- **Never put an animation class straight into a builder.** `render()` swaps the whole tree on every state change, so it
  would replay on every tap. Classes are added to the FRESH DOM by `motionAfterRender`, and only when the page ARRIVES:
  its key (project · view · device · PIN entered · fleet rows present) changes, or the previous render was a loading
  card (`[data-loading]`) and this one is not.
- **A re-render within 800 ms of arriving CONTINUES the entrance** (`_mxT`, the `--mo` offset in every delay), because
  the page nearly always renders again right after it arrives (a side tab lands, weather fails); without this the
  entrance was cut off and snapped into place.
- What arrives: the scroller's sections rise in, staggered (`mxStagger`, it descends through single-child wrappers);
  figures at 19px+ in `tabular-nums` / Plex Mono count up (`mxCount`, keeps the original string's grouping and
  decimals, ends on the exact original text); `.mxBar` fills grow (wpBits `meter`, the Retailer hero bar); chart lines
  draw and narrow bars rise (`mxCharts`; maps in a `*Host` container, icons and dashed lines are left alone); the phone
  bar's active pill pops. The Kharif KPI strip is outside the scroller and opts in with `data-motion`.
- Opening a row (any `[aria-expanded]` toggle) lets what follows it drop in (`_mxExp`, recorded in the click handler).
- Loading cards show a shimmer skeleton (`skelHTML`, which also sets `data-loading`); its phase comes from the clock
  because the Wheat loading card re-renders every second.
- Hover / press feedback is CSS only: buttons give under the finger (scale .97, .99 for full-width ones), clickable
  rows and cards tint (hover devices only). Transform and opacity only, so nothing shifts layout. Everything sits
  inside `prefers-reduced-motion:no-preference` and `mxReduce()` checks the same query.

## India machine map (`imap`, `#/india-map`, Dinesh 2026-12-15)
Every machine on one map of the whole country, with where it stands: **in a PS** (parking space) or **in the field**.
Kharif admin (`GATED_VIEWS`) and PIN 0808. Chromeless, its own page: KPI tiles, the map, a By state and a By PS table (a row
ZOOMS the map to that state / PS, it does not filter), and the machine list (60 at a time, CSV; a row zooms to the machine).
- **Source: the sheet "Bifurcation of 3090 machine based on cost 2026 - Copy - Summary Clean"** (`IMAP_SRC`, id
  `1qopDPF44JU4smfiyOH5PwS6rLk12gXmn-sdy_Zdiu9c`, first tab — `gid` blank exports the first tab). Columns by header NAME
  (`imBuild`): Machine Number · Bucket(Total cost) · Bucket (essential) · Current State · **Parking Space (E)** · Latitude ·
  Longitude · **Lat/Long Source (H)**. 3,090 rows, all UPL. It must stay "anyone with the link can view" or the export
  fails. Every load logs `[MP-Ops] india machine map → {…}` — read it first if a count looks wrong. The demo data is gone.
- **ONE filter (Dinesh 2026-12-15): All other machines (default) · Planned machines** (`state.imPlan`). Planned = the
  bucket reads "Planned Machine" (1,318); the rest are 1,772. No company / state / district / PS / search / status filter.
- **PS name: column E where it names one, else column H's** ("Random state PS: Abohar" → Abohar). **The word "random" is
  never shown, and no note says a position was assigned (by request).** Names are standardised: `imPsKey` drops PS / P.S /
  -ps / Parking / "- Telangana" / "Di. Amravati" and folds case; `IM_PS_ALIAS` joins two spellings of one PS (Kapurthla,
  Bathida, Nathea, Ina Khera / Ina Keda → Ena Kheda, Kolayat 2, Halwad (Ghanshyampur) [2], Zira PS - Valtoha / Valthoa,
  Chincholi (Kale) → Chincholi BK, Dholi → Dhori …) — **every pair was checked to share coordinates on the sheet**, or
  one side has none; a group shows under its most-used spelling (`IM_PS_NAME` overrides: SGNR WH → Sri Ganganagar WH).
  E and H name DIFFERENT PSes on 215 rows; E wins. 161 PS names in all.
- **Status from E**: Field → in field; Machine sold / Sold out / bucket "Sold Machine" → Sold (grey); a PS name (E or H)
  → in PS; E blank with a last-ping point (planned machines) → in field; no point at all → "Location not known" (list only).
  Live: others = 1,653 in PS · 45 field · 64 sold · 10 not known; planned = 54 in PS · 1,262 field.
- **Position**: a "Last ping" row keeps its own point; any other row goes to its PS's point (H's PS rows and "Parking
  space" rows give it), so a machine whose E names another PS than H moves to E's PS. Repaired, not shown: **72 Telangana
  rows carry the latitude in BOTH cells** (longitude recovered from another row at that latitude), and **27 points more
  than 6° from their state's machines** (Gujarat PSes with Telangana coordinates) are dropped for the PS's point.
  66 E-only names (148 machines, mostly Gujarat / Maharashtra villages and a few PSes such as Ishadra, Patra, Talegaon)
  have no point of their own on the sheet and stay at the point their row gives (`log.psNoPoint`); `IM_PS_AT` lends one
  where it is known (SGNR WH → Sri Ganganagar). Bhogpur carries Abohar's coordinates on the sheet — a sheet fix.
- **Map**: `states/india-full` outlines, loaded on first visit. Pins hold one screen size under zoom through a new
  `data-fix` rule in `applyTransform` (translate + 1/scale on a whole `<g>`). **Shape carries the status as well as the
  colour**: PS = rounded blue square, field = green circle; machines at one spot are one pin with a count (a PS is
  always one). Small groups paint first, so counts stay on top; state labels paint over the pins with a halo.
  A click on a state (desktop) or a By state / By PS row zooms the map (`IM.zoom`); switching the filter resets to India.
- **PIN 0808 sees this page and nothing else** (Dinesh 2026-12-15). It is its own project, `fleet` (`PROJECTS.fleet`,
  `views:['imap']`, role `fleet`), so no Kharif page, machine sheet, weather or side tab loads for it, and every other
  address bounces to `#/india-map`. `imap` is deliberately NOT in that project's `only`, so the Kharif admin keeps it.
  A project with its own view list names its rail group after itself (`w2RailHTML`), so the rail reads "Machine map".
- **It borrows the shared pan/zoom engine and so sets the global `W` / `H` / `_g`.** `imRestore()`, the first thing
  `render()` does, re-derives the Kharif map's `W` / `H` / `proj` from `BASE` (`setupProj`) once the reader leaves —
  without it the Kharif Map came back drawn into the India viewBox.

## Dashboard plan (`docs/dashboard-plan.md`, 2026-10-22)
A review against the DataCamp / Pencil & Paper dashboard rules: problems D1–D14, decisions, phases 1–7. Phases 1–5
and 7 are built; phase 6 (season-phase mode, D7) was left out by decision. The rules it set, which a later edit
would quietly break:
- **Placeholder names are never ranked** (`isPlaceholder` / `phName` / `phLast` / `phOpts`, next to
  `distinctNames`). "0", "-", blank, "Unassigned" and "Not in plan" sort last in every fleet list and dropdown, and
  "0" displays as "Not named on sheet". Top territories and Wettest leave them out, and Top territories states the
  count (`v.noTerr`). **Display only**: keys, `data-terr` and filter values keep the raw string, so filtering to
  them still works. Insights has its own, stricter `insJunkTerr`.
- **The fleet header names the DATA's day, not the fetch time** (`dataDayTxt`, `fleetDated` in `vals()`):
  "Data for Wed 21 Oct · checked 10:42 pm". Only Kharif with a live fetch; offline/demo/Wheat/IoT keep their wording.
- **Season figures read THROUGH YESTERDAY everywhere** — the Cumulative badge and legend (`closedPts`), the KPI
  strip (`seasonVsLast`) and Insights (`insAnchor`) — so one quantity prints one number.
- **The KPI strip opens with "did the fleet work"** (`v.status`), then season vs last season (`v.season`), then
  Breakdown / Idle / acres, then the inventory as ONE card (`{kind:'fleet'}` in `kpis` → `fleetTileInner`: deployed
  of plan, with the org split as a stacked bar). The phone lifts status + season into a full-width card above its
  scroller. **`v.season` is withdrawn whenever the view is narrower than one state with every company** (`narrowed`
  in `vals()`): the cumulative tab is all-company and state-grain, so a field login (org forced) never sees it.
  It fetches the cumulative tab on first need.
- **`target` is shown NOWHERE.** It is a flat 1,000 ac per machine (Field availability). "Achieved %", the
  achieved/target bar, the drawer's Target row and the CSV Target column are gone; the tables read "Season acres ·
  per machine". Do not bring a target back without a real one from the programme.
- **Every view has a tab title and an address** (`addrSync`, `VIEW_SLUG`): `#/cumulative`, `#/territory`, …
  `replaceState` keeps `history.state`, so the phone's `histSync` entries are untouched; `bootApp` opens a
  bookmarked address, `hashchange` follows a typed one, and the role guard still bounces a forbidden view. `_booted`
  is a `var` because `render()` can run before its line is evaluated.
- **The rail is labelled and grouped** (`RAIL_GROUPS`, `RAIL_LBL`, `.navlbl`, `.railSep`): project pages · Today
  (Map, Machines, Weather, Yesterday) · People · Season (Insights first). Labels show at ≥760px of viewport height,
  where all thirteen admin buttons fit unscrolled (measured at 768); below that the old icon-only clamp applies.
  A new view costs ~43px with labels — re-check 768.
- **Desktop filter bar: Company · Day · State · Health up front, the rest behind "More filters"** (`state.moreF`).
  While closed, each hidden filter that is set shows as a removable chip (`data-act="unf"`, clearing a parent
  clears its child). A child dropdown reads as its own name and is disabled until its parent is picked.
- **One acres glossary** (`ACRE_GLOSS`, `glossBtnHTML`, `glossHTML`, `state.gloss`): opens on tap from the KPI
  strip, the phone status card and the Products head. Reword the four definitions there only.
- Desktop page heads (`pageHeadHTML`) on Cumulative, Products, MP products; jump links (`jumpBarHTML`) on Weather
  and the Leaders operator board.

## Data
One row = one machine. Live source is a published-CSV Google Sheet (see `CONFIG` in
index.html). To go live, set `CONFIG.csvUrl` (Publish-to-web CSV link) or `CONFIG.sheetId`.
Blank → runs on `machines.js` demo data. The parser matches columns by header **keyword**
(tolerant of wording/order), keeps phones as text, parses the free-text `Scanned acres`,
and handles missing location / unparseable tokens / empty fetch gracefully. Derived
client-side: health (Breakdown>Idle>Active), achieved %, ran-yesterday, operator coverage.

**Org** (`org`) is `UPL` / `SWAL` / `Open` — anything not UPL/SWAL is Open, EXCEPT MP
`Unimart` rows, which stay UPL (business rule). **Deployed vs Plan:** the sheet carries a
`Deployed status` (Yes/No) column and now includes not-yet-deployed rows. `ALL_ROWS` holds
every parsed row; `ROWS` is the deployed subset (`deployed===1`) and drives every map/table/
KPI view. **Full-deployment states** (`FULL_DEPLOY` = MP/PB/HR/RJ) count **all** their sheet
rows as deployed regardless of status — their sheets list every machine as deployed, so the
`Deployed status` column is ignored for them. MP additionally has a fixed programme-constant
plan (`MP_PLAN` = UPL 270 / SWAL 230), not sheet-derived; PB/HR/RJ still derive plan from the
sheet, so their Plan and Deployed now coincide (~100% deployed, empty Pending view).
Other states derive plan from `ALL_ROWS` (deployed + pending, incl. Open) and use the Yes flag. `planTotals()` +
`planScope()` compute the per-org Plan; the **Plan KPI and the Pending Deployment view are
admin-only**. Global filter dropdowns (territory/AM/CO/BM/TM) scope to the selected state.

**RECORDED ACRES OVERRIDE A "No" — the flag is a claim, the acres are the evidence** (added 2026-08-25,
`worked` in `rowsToMachines`). Outside `FULL_DEPLOY`, a row counts as deployed when `Deployed status`
says Yes *or* when it carries acres on any of the four acre columns (`achieved`/`mtd`/`acresY`/`acresT`)
or IoT acres. A machine that sprayed IS deployed; the flag is simply stale on it — nobody goes back to
flip a Yes once the acres start arriving. Live on 2026-08-25 that was **21 rows in GJ/MH/TG**, and the
cost of dropping them was that **every acres KPI read under the sheet's own column sum with nothing on
screen saying so**: MTD 1,32,624 against a Sheet1 column of 1,33,395, i.e. the reported "1.32 lakh vs
1.33 lakh" — a difference small enough to look like rounding and large enough to be wrong. All four acre
columns now reconcile row-for-row with Sheet1, which is the property to re-check after any change here.

**The override is gated on a KNOWN state (`STATE_NAMES`), and that gate is load-bearing.** The State
dropdown is built from `ROWS` (`allStates` in `vals()`), so flipping a row whose State cell is not one of
the seven would invent a state in the filter bar off a single machine. Live there is exactly one such row
— `UPL_2309`, State cell "ANDHRA PRADESH", **coordinates 23.894285/77.7798684 which are in Madhya
Pradesh** — so it is a mislabelled MP machine, not an AP programme. It stays out, and its 43.7 season
acres are the only acreage on the sheet the console does not count. That is a **sheet fix**, not a code
one: absorbing it would either add a phantom state or hide acres in an all-India total that no scoped
view could ever reach.

Every load logs `[MP-Ops] deployed reconcile → {flips, flipSeasonAc, orphanRows, orphanSeasonAc,
orphanStates}`. **Read that line first if a total disagrees with the sheet.** `orphanRows` above zero
means somebody typed a state the console does not know.

Object shape: `{ mc, org, deployed(1/0), st, territory, cluster, co, coMob, am, amNum, target,
achieved, mtd, acresY, acresT, iotAcresY, scanned:[{product,acres}], breakdown(1/0), opMapped(1/0),
pinged(1/0), lastPing, daysSincePing, opName, opNum, bmName/bmMob, tmName/tmMob, foName/foMob,
retailerName/retailerMob/retailerLoc, lat, lon }`.

**Field availability, measured on the live sheet 2026-08-03 (1,518 rows / 1,193 deployed).** Check this before
designing anything on a column — several look usable and are not:

| Field | Fill | Usable? |
|---|---|---|
| `pinged` | 874/1,193 deployed | Populated and discriminating (226/874 pinged machines sprayed, vs 17/319 dark), but **deliberately not used by Insights** — see the ping note under Insights |
| `co`/`coMob`, `am`/`amNum` | ~100% | **Yes** — the reason peer detectors are cluster/AM grain |
| BM / TM / FO / retailer | 85–92% | Yes, unused by Insights so far |
| `mtd` | 343 of 938 season-active | Yes, but thin early in a month |
| `iotAcresY` | **now populated** — 4,304 ac across the sheet on 2026-08-25, where the 2026-08-03 audit found 0/1,518 | **Re-audit before designing on it.** The IoT-vs-reported divergence detector this table has been asking for is now possible in principle. It already counts for one thing: IoT acres satisfy the deployed-override `worked` test, since a sensor reporting sprayed area is the same evidence a reported acre is (3 GJ rows live, 55 ac, all with zero reported acres) |
| `lastPing` / `daysSincePing` | 100% | **No** — the two columns are **swapped** (`daysSincePing` holds an Excel serial date, `lastPing` holds the day count) *and* stale: median last ping 76 days old, only 17 machines in the last day |
| `target` | 100% | **No** — flat 1000 for every row, so any %-of-target measure is just `achieved` rescaled. **Shown nowhere since 2026-10-22** |
| `acresT` (today) | 18/1,518 | **No** — the page runs on yesterday anyway |
| `scanned` per machine | 149/1,518 | **No** — too sparse for per-machine product mix |

## Workbook tabs (one sheet, `CONFIG.sheetId`)
The app reads nine tabs. Mapped by inspection — do not re-derive this. (Tabs added since and not wired: `Sheet17`
— a UPL → SWAL territory pairing — `Snake chart raw`, `User queries`, the Concerns write target.)

| gid | What it is | Grain | History? | Used by |
|---|---|---|---|---|
| `0` | Machine master (`Sheet1`) | 1 row/machine | **No** — overwritten daily | everything |
| `603091795` | Cumulative "snake" | fiscal-day × state × 3 FY | **Yes**, 3 seasons | Cumulative view, Insights |
| `962685797` | **Acres per mcn** — the snake tab's acres DECOMPOSED | **date** × state × 3 FY, each carrying machines-that-have-run + acres-each | **Yes**, 3 seasons — the third source with history | Cumulative view (the split + the two per-machine charts) |
| `1039187695` | Product data (summary) | region × crop × brand | No (YTD + yesterday only) | Products view, Insights, segment join |
| `123586424` | **Product Data MP** — the only product tab with a TERRITORY | territory × product × company, **MP only** | No (yesterday + MTD + YTD on the row) | MP products view |
| `718502150` | Product day-level (`TX`) | **date** × region × crop × brand | Yes, but a ROLLING window — re-cut to 21 Aug – 6 Sep on 2026-09-06, where it used to run from 1 Jun | Week + Month → products, segments, focus-product trend; **and it is what dates the pasted tab** |
| `1973671649` | Pasted product detail (`WKP`), tab named **"Aug 31-Sep 4"** | region × crop × product, ONE period — **31 Aug – 5 Sep 2026, six days**, established from the acres, not from that name | n/a — the tab IS the period | **Week** → products + segments, ALWAYS (Month only when the paste is a month, which this one is not) |
| `395473267` | **Monthly product detail** (`MON`), tab named **"Aug Product data"** | region × crop × product, ONE calendar month — **1–31 Aug 2026**, 121 products / 100,696 ac in the seven states | n/a — the tab IS the month; **overwritten** with the next month when it closes | **Month** → products + segments, for whichever month it holds |
| `1562411178` | **Operator leaderboard** — the 15–31 Aug contest ledger | **date** × operator, keyed on MOBILE | **Yes**, day by day inside the window | Leaders view, the India-rank badge everywhere |
| `1199323704` | Richer machine feed (per-machine branded acres, lat/lon, ping) | 1 row/machine | No | **not wired** |
| `1433754421` | Org roster (AM/CI/BM/TM/FO/retailer) | 1 row/machine | No | not wired |
| `266726831` | The Athena SQL behind the machine feed | — | — | reference only |
| `1999606625` | Scratch, misaligned columns | — | — | unusable |

The operator-leaderboard tab is the only source carrying history *below* state level — which is what lets the
Leaders page rebuild yesterday's standings and show movement. `Acres per mcn` is the third with real history, but
like the snake tab it stops at state.

**Apart from those three, no tab has history.** That single fact drives most of the Insights design: anything asking "what changed over time" below state level is not computable today.

## Products view
A self-contained page over the summary tab: a UPL-vs-SWAL head-to-head, three tiles, a brand leaderboard and a
state split, under its own Company / State / Measure controls. Two rules govern what it counts:

- **Soil & seed health is excluded (`PROD_EXCLUDE`), and the page says so.** Seed treatment is a different job
  from spraying a standing crop — applied once, to seed — so counting it beside foliar spray inflates a
  comparison of ground covered. Live: 7 brands, 3,790 ac, 3.1% (UPL 1,828 / SWAL 1,962, so it barely moves the
  split — it was noise, not signal). The filter reads the RESOLVED `portfolio`, so blanks backfilled by
  `buildBrandPort` are excluded too. **Applied once, at the top of `productAgg`**, so hero, tiles, leaderboard
  and states all sit on one base — the repo's standing rule that two totals on one screen must reconcile. Scope
  is this page only: Insights and the Yesterday recap still count every category. To exclude another category,
  add it to the set and nothing else.
- **Crop is not a dimension here** (removed 2026-08-11 by request). No crop filter, no crop mix card, no
  crops-covered tile, no crop under a brand. `PROD.rows` still carries `crop` because Insights and the recap use
  it; only this page stopped showing it. With the crop card gone, the leaderboard pairs with the state card, and
  takes the full width when a state is picked and that card retires.

## MP products view (territory grain)
A self-contained page over the **Product Data MP** tab (gid `123586424`): a flat ranked product table under a
TERRITORY FILTER. It is the only place in the app that can say *which product, in whose territory* — the
summary tab is region × crop × brand and the day-level tab has no territory column either, so neither can go
below state. 753 rows, 20 territories, 88 raw products (79 after the exclusions below), all Madhya Pradesh.

- **Territory is a FILTER, not a cascade** (changed by request 2026-08-14; the first build nested products
  inside expandable territory rows). The dropdown scopes the WHOLE page — stat band, company split and product
  table together — and the by-territory card stays as the ranked view while doubling as the picker
  (`data-act="mpterr"`), retiring once a territory is chosen because it would be one row restating the hero.
  The cascade was wrong for the two questions actually asked of this page: comparing two territories' use of
  one product meant opening both and reading across a gap, and no single screen ever answered "where did this
  product go". Territory names are the SAME canonical MP district names the machine filter bar uses — both
  sides go through `canonTerr`/`COORDS` — but `mpTerr` is page-local and never touches `state.terr`.
- **A stale territory pick can never empty the page**: `terrPick` is honoured only if some row still carries it,
  so a territory vanishing from the sheet falls back to All rather than showing a blank scope.
- **Two scopes are built, in order, and the order is load-bearing.** `scoped` is the territory scope across
  BOTH companies and feeds the stat band and the head-to-head; `rows` adds the company filter and feeds the
  product table. So picking a company drills the table without hiding the comparison — the same rule the
  Products page applies to its state scope.
- **The fourth stat tile switches under a territory pick.** "Territories active N / 20" is an MP-wide figure and
  would read as a scoped one beside three scoped totals, so it becomes that territory's product count instead.

- **Read column K (`Final territory`), never column A (`territory`).** A row's product can belong to the OTHER
  company's territory — a UPL organisation selling a SWAL product sits in the SWAL territory — and the sheet
  already resolves that in K. The rule, verified on all 753 rows with zero violations: `K = A` where
  `organisation` === `product_company_name`, else `K = J` (`Alternate Organisation`). **93 rows are re-routed
  this way**, so reading A files them under the wrong territory. Columns A / C / J are K's working and the
  parser ignores all three.
- **K still needs canonicalising, and this is not cosmetic.** Raw K splits on casing alone — `Khargone`
  (1,066 ac) and `khargone` (9,277 ac) arrive as two separate territories, as do `khandwa` and `Mandsor`.
  `canonTerr(aliasTerr('MP', …))` folds them; after that **all 20 territories are real MP districts present in
  `COORDS`**, so unlike the machine sheet there are no junk-territory rows to filter here.
- **Three horizons on one page, and the stat band always shows all three.** The measure toggle (Season · YTD /
  This month · MTD / Yesterday) decides which figure ranks and fills the territory list, but Yesterday, MTD and
  YTD are printed side by side regardless, with an inset rule marking the active one. A territory that is quiet
  this month but large for the season only reads correctly when both numbers are on screen.
- **Three exclusions, and they are applied at two different layers on purpose.** Live YTD lands at
  **75,456 ac** from a raw 77,146.
  · *Soil & seed health* — the shared `PROD_EXCLUDE`, same rule and reason as the Products page, applied once
    at the top of `mppAgg` so stat band, company split, territory ranking and product table share one base.
    6 brands, 1,539 ac YTD / 214 MTD / 6 yesterday.
  · *`MPP_BRAND_DROP`* — `STARTUP SAAF` and `NEO ROOT`, seed/root-application products named by the programme
    2026-08-14 (152 ac YTD). Dropped **by brand at parse time, not by category**, because the sheet classifies
    them Fungicide and Bio Solution; re-labelling either category to catch these two would silently take the
    rest of that category with them.
  · *`MPP_BRAND_MERGE`* — `CANORA` folds into `CANORA EZ` (88 + 10,646 = **10,734 ac**), one product listed
    under two names. **Both sides of a merge must be the same company** or the merged row could not be
    coloured or chipped; this pair is SWAL/Herbicide on both sides. The surviving key's spelling is what
    displays, since `brand` is derived from the RESOLVED key rather than the raw cell.
  All three are named on the page's own footnote — a reader adding the sheet up by hand has to be able to see
  why their total differs.
- **Territories with nothing on the selected measure are NAMED, not dropped.** Nine of twenty recorded nothing
  yesterday; a list that simply ended there would read as though twenty territories were on it. Same
  silent-floor rule as the Insights league table stating its cut-off.
- **Visibility is a STATE-SCOPE test, not a role test** (`roleHidesView`, ahead of the role check, so it binds
  admin and leadership too): the tab appears only while `state.st === 'MP'` — not at All India, not under
  another state. An all-India reader gets it by picking Madhya Pradesh in the State control, and `render()`'s
  standing guard bounces anyone sitting on the view when the state moves off MP. Rendering one state's numbers
  under an all-India header is exactly the misreading this prevents.
- **It is the one gated view safe to grant a state-locked login**, which is why the MP UPL / SWAL field PINs
  carry `views:['mpprod']` where they hold nothing else. The constraint on `snake`/`product` is that they render
  their own all-India state pickers; this page renders **no state picker at all** and its tab is MP-only, so it
  cannot read out of anybody's lock.
- **Field logins are locked to their own company** (`mppOrgLock`): the gate's org becomes the scope, and the
  company toggle is **absent rather than disabled** — a control with one reachable value is furniture. Those
  logins get a single-company summary card in place of the UPL-vs-SWAL head-to-head, since the head-to-head
  would compare their company against a column they may not read. Admin and leadership carry org `Both`, so
  they keep the toggle and the comparison. Live: UPL 44,087 / SWAL 31,521 ac YTD.
- Drill-down runs on `state.expanded` through the shared `data-act="exp"` handler, exactly as the Territory
  tables do; keys are namespaced `mpp:` so they cannot collide with those.

**Adding a view means editing BOTH view chains.** `contentHTML`'s switch has a `default` of map, but
`mobileHTML`'s if/else chain ends in an `else` that is **WEATHER** — so a view registered in `M_VIEWS` but
missing its `mobileHTML` branch renders the weather page under its own name instead of failing. That is
precisely what the phone did for `mpprod` until the branch was added, and it is silent: the button is there,
the page loads, the content is simply the wrong view.

## Leaders — the operator contest
`leader` is a self-contained page over the operator-leaderboard tab, and it REPLACED the old cluster-officer /
operator ranking that was derived from the machine sheet. The two could not have coexisted honestly: the old
board ranked by season achieved-acres off a tab with no history, this one ranks by acres inside a dated 17-day
window, and both under one "Leaderboard" heading would have put two different answers to "who is winning" on
one screen. `state.lbScope` and its Total/Yesterday toggle went with it.

**The contest.** `CONTEST = { start:'2026-08-15', end:'2026-08-31', bar:300, topPerState:3 }` — one constant
driving three prizes: an incentive for every operator past 300 acres, the top three in each state, and one
national topper. Rows outside the window are read and then dropped, so moving the contest is a one-line edit.

**It has already moved once, and that is the case to keep in mind.** The contest opened on 14 Aug and was
re-dated to **15 Aug** (2026-08-19); the source tab was regenerated to match and its 354 rows of 14 Aug —
6,866 ac — went with it. Everything on the page follows the constant, so the edit was `start` plus prose,
but note the failure mode it exposed: for the hours between the tab being re-cut and the constant being
moved, the page summed a 15 Aug tab against a 14 Aug window and reported a total 7,461 ac short **with no
indication anything was missing**. Placings moved for 611 of 667 operators; one man fell from 2nd to 22nd.
Nothing was wrong with the code — the window and the ledger simply disagreed, and only one of them said so.
If the tab's earliest date is ever later than `CONTEST.start` again, that is the same disagreement, and the
page still cannot see it. Dates are formatted through the shared `oplbPretty` for the same reason: the rank
badge's tooltip used to spell 'Aug' itself, which survives a change of day and not a change of month.

**Its seven columns, and what is NOT among them** (verified on the live tab 2026-08-19, 1,795 rows /
667 operators / 72 CIs): `operator_mobile, operator_name, transaction_date, region_name,
operator_manager_contact, operator_manager_name, acres`.

- **There is no territory column, and that is why the page shows STATE.** Territory used to be printed
  beside every operator, and it could only ever come from joining the machine sheet on the mobile — which
  reaches 500 of the 667 operators (75%). A column invented by a join for a quarter of a prize table is not
  a column, so it is gone. `region_name` IS the state and is 100% filled; the state matcher looks for
  `region` explicitly, because the old pattern (`state`/`district`) matched nothing here and quietly sent
  state through the same 75% join. Standings and the hero read `mobile · State · CI`; the state podium
  cards name their state in the card header and so carry the **CI** on each row instead of repeating it.
- **`operator_manager_*` is the CI** (Cluster Incharge) — the same role the machine sheet calls Cluster
  Officer, confirmed by 1,583 of 1,795 rows carrying a manager number that is a known `Cluster officer Mob`
  there. It is keyed on the NUMBER exactly as operators are, with the machine sheet's `co`/`coMob` as the
  fallback for an operator the tab names without a manager.
- **Every operator column excludes `manager` explicitly** (`notMgr`). The manager pair matches the operator
  patterns word for word — `operator_manager_name` satisfies the operator-name test — and today only column
  ORDER keeps them apart. A reordered sheet would key the whole contest on the CI's number and silently
  merge twenty operators into one row.

**The base is the MOBILE NUMBER, never the name.** `oplbMob` collapses every variant — `+91`, a leading `0`,
spaces, a numeric cell's trailing `.0`, and scientific notation — to the last ten digits. Name, state and
territory are DISPLAY fields: read from the tab where it carries them, joined from the machine sheet on the
same normalised number where it does not. Splitting one operator's acres across two keys is the one error a
prize table must not make, so a cell that cannot yield ten digits is dropped rather than guessed at.

**The tab is read defensively, because it is new and hand-kept.** Three things are detected, not assumed:
columns resolve by header NAME (`resolveCols`'s pattern); a LONG layout (a `Date` column) and a WIDE one (a
column per date) are both accepted, chosen on how many headers parse as dates; and DAILY vs CUMULATIVE acres
is decided by whether any operator's series ever falls — a running total never does. Every one of those
decisions, plus each matched column index, is logged on load as `[MP-Ops] operator leaderboard → {…}`.
**Read that console line first if a figure looks wrong.** `OPLB_LAYOUT` / `OPLB_MODE` force either decision
if a sheet change ever fools the detector.

**The state podium rows carry the national placing too, and the asymmetry in how the two are labelled is
the point.** The medal chip is the placing WITHIN that state — the card header already names the state, so
it inherits its scope from the card it sits in. The grey `#5 India` badge beside the name is the national
one and says so. A number that carries its own scope can sit next to one that inherits it; two bare numbers
cannot, which is exactly the failure recorded in the paragraph below. The badge is `opRankChip`, the same
one the drawer and the machine tables use, so an operator reads identically wherever he appears. The rows
also carry the standings table's 7-day sparkline, scaled to the operator's own best day: the podium says
who is ahead, the sparkline says whether he is pulling away, and it stacks under the acres rather than
competing for width because these cards go three to a row.

**Placing and movement are always read on the board in front of the reader** — the national one at All India,
the state's own once scoped. Each operator therefore carries two placings (`rank`/`stRank`) and two movements
(`delta`/`stDelta`), and the view picks the pair. Mixing them is what made an early build unreadable: the same
operator showed as 1st on the podium and 3rd in the table below it, both correct, neither explained. Ties share
a placing on both boards, and "yesterday" means **the last day the tab carries**, not the calendar's.

**The standings answer three questions per operator, and the acres column used to answer none of them.**
The desktop table printed a progress bar labelled "N ac to go" and no total anywhere — the operator's own
figure, the first thing he looks for, was the one number the standings did not carry, while the bar already
drew the gap the label restated. It now reads **acres run** under the bar, with the pace he still needs
beside it:
- **`Needs / day`** = `toBar / daysLeft`, the acres a day that clear 300 by the close. `daysLeft` counts the
  days **after the last day the tab carries**, because that day's acres are already in his total — 18 Aug
  against a 31 Aug close is 13 days, not 14. It moves with the LEDGER, not the calendar, the same rule
  "yesterday" follows everywhere on this page: a sheet two days stale would otherwise silently shorten every
  operator's runway and overstate what he has left to do. The standings subtitle names the figure it used
  ("pace needed over the 13 days left to 31 Aug") so the arithmetic is checkable from the screen.
- An operator **past the bar shows a dash, not a zero** — no pace is required of him, and 0 would read as a
  target. The phone card keeps the same pair: the total large, `needs 9.3 ac/day` beneath it.
- The **state podium rows deliberately still read "N to go"**. They already print the total above it, so the
  complaint that drove this change does not apply there, and a compact prize card is the one place a plain
  distance beats a rate.

**Tone is part of the spec.** The page never reports an absence. Below the bar an operator is a *distance from
it* ("53 ac to go"), never a failure to reach it; a board with nobody past 300 still names its leader and how
far ahead of the field he is. People read this page about themselves.

**Scope.** Chromeless — it renders its own state picker and drops the machine filter bar, because none of
those filters reach this tab. `state.lbSt` is page-local and gate-clamped exactly like `insSt`; a state-locked
login gets **no picker at all** and is pinned to its own state, which is why this page does not breach the
`snake`/`product` constraint below. The national topper is the one deliberate exception and is shown to
everyone — it is a single named prize the whole programme is competing for.

**The CI board is the same contest re-grouped, on a toggle rather than a second rail view** (`state.lbBoard`
= `ops`|`ci`). Same tab, same window, same fetch, same state scope — two rail entries would invite the two
to be read as two contests. It is built from whichever operator list the reader is looking at
(`oplbCiBoard(inScope, …)`), so a scoped board ranks that state's CIs on that state's acres and "in the top
ten" is measured on THAT board — the page's standing rule about placings, applied to the second board.

**It ranks on TOTAL CONTEST ACRES, with the counts as columns, and that was a deliberate rejection of the
literal ask.** "How many of a CI's operators are on top" is the obvious reading and it makes a bad board:
72 CIs hold the 667 operators and only about fifteen have anyone in the national top ten, so fifty-odd rows
would read 0 and sort alphabetically — saying nothing about a CI with twenty operators all working steadily.
Acres rank; ops, acres-per-operator, the top-ten count and the past-300 count sit beside them. The literal
question is answered once, in a stat tile ("Most in the top 10"), rather than left to a column scan. Live at
2026-08-19: manish kumar Bishnoi 22 ops / 2,294 ac / 2 in the top ten, ahead of Rajesh Kumar FO on 18 / 1,522
with none — which is exactly the pair that shows why the count could not be the ranking.

**A CI with no number is grouped under his name, never merged with other blanks** — one shared "not named"
bucket would invent a CI out of unrelated operators. Nine of the 72 span more than one state, so a CI row
names every state it covers rather than picking one.

**The India rank now travels with the operator across the whole console.** `opRank(number)` /
`opRankChip(number)` print `#33 India` beside the operator EVERYWHERE an operator is named: the desktop
drawer, the phone sheet, the machine-wise metrics table, the phone machine list, and the machine leaf rows
of all three hierarchy trees (Territory → Cluster → Machine, Area managers, Business managers) on desktop
and phone alike. The tree rows carry it in their own `rank` field rather than appended to `sub`, because
every render site escapes `sub` with `E()` — it holds sheet data — and HTML pushed through it would be
printed as text. Three things follow:
- **The contest tab is fetched at BOOT** (`bootApp`) and refreshed on the machine sheet's own clock, not
  lazily on first sight of the Leaders page — the badge has to exist before any of those views render.
- **Standings are MEMOISED** (`oplbA()`, keyed on the two load stamps + `ROWS.length`). The badge is read
  once per rendered row; an unmemoised `oplbStandings()` would rebuild 667 operators per row.
- **An operator the tab does not carry gets NO badge** — not a zero, not a last place. A machine's operator
  may simply not be in the contest, and an invented placing is worse than none. 493 of 1,315 machine rows
  carry one. The badge sits on the operator's NUMBER line in the dense table, because putting it beside the
  name squeezed that `1fr` column until names truncated at about nine characters.
- **It is NOT admin-gated, unlike the Leaders view itself.** The badge is one operator's own standing shown
  next to his own name, it leaks nothing across companies or states, and the page's tone argues for field
  logins seeing it. If that is ever unwanted, gate `opRankChip` and nothing else changes.

**Who can see it:** admin only, as the old leaderboard was. Granting it to leadership or a field login is one
token in that role's `views` — and unlike `snake`/`product`, safe for a state-locked role.

## The share card — the contest as one image (Leaders → Share)

A **Share** control on the Leaders header downloads the standings as **one 1080×1920 PNG** (rasterised at 2×,
~500 KB) built for the WhatsApp groups the operators sit in. It is themed as the incentive programme itself —
**AZADI SE PRAGATI TAK** — with a tricolour rule top and bottom, the Ashoka chakra drawn behind the header, and
saffron as the accent; the contest window opens on 15 August, so the theme is the programme's, not decoration.

**It is not a screenshot of the page and does not try to be.** The page answers "where does everyone stand";
the card answers "the prize is being taken and you are not on it yet". Four mechanics carry that, and each is
a figure the ledger already holds, so any of 800 men can check it:

- **Every cut-off is printed with what it was three ledger days ago.** "Three days ago, 311 acres put you in
  the national top 3. Today it takes 464." Same for a state's 3rd place (MP: 299 → 422) and the tiles.
- **The gap to the man directly above** sits under every acres figure — always about one good day's work.
- **One operator's single day is shown as proof**: nationally the biggest CLIMB, in a state the hardest day's
  work. The national climber is read only among operators who were RANKED yesterday — a man arriving on the
  tab for the first time has no placing to have climbed from, and printing him would be an artefact of the
  join rather than a day's work.
- **The clock is in the header**, counted off the LEDGER's last day exactly as the standings are.

**Nothing on it reports an absence** — the page's tone rule, which matters more in a broadcast than on an
admin-only screen. The state headline has three forms and picks itself from the data: most-past-300 in the
country ("6 of us are already past 300 — more than any other state"), some ("…the rest of the prize list is
still open"), or none ("Nobody in Gujarat has crossed 300 yet. The first prize here is unclaimed").

### Languages
Copy lives in `SC_T`, keyed by string id, in **six languages**; `SC_M.byState` decides which a scope offers —
English everywhere because the CIs read it, plus the state's own: **Hindi** (MP/HR/RJ), **Punjabi** (PB),
**Telugu** (TG), **Marathi** (MH), **Gujarati** (GJ). They are COPY, not translation: "standing still now means
going backwards" lands in Hindi as "रुकने का मतलब है पीछे खिसकना", which a literal rendering would not. Adding a
language is one block in `SC_T` plus its `script`, `month`, `prog` and state names in `SC_M`; adding it to a
state is one entry in `byState`. **Operator names stay in the sheet's own Latin spelling in every language** —
transliterating 795 hand-entered names would misspell people, and a man's own name misspelled on a prize card
is worse than a name in the wrong script.

### Two constraints that shape the code
- **Webfonts do not exist inside a rasterised SVG.** The card follows the same export route as the chart and
  week-card exports (SVG string → `<img>` → canvas → `toBlob`), and that route cannot load the page's Noto Sans
  or IBM Plex Mono. So the card names **system stacks only** (`SC_FF`, `SC_MONO`) — Nirmala UI on Windows, the
  Sangam/Kohinoor faces on Apple, Noto on Android — and measures with those SAME strings through a canvas 2D
  context. Naming a webfont anywhere here would mean measuring in one face and drawing in another; because
  every `tspan` carries its own `x`, the drift does not push words along, it **overlaps them**, and the symptom
  is words running together with their spaces eaten. That bug was hit and fixed during the build.
- **Line breaking is done here, not by the renderer.** `scWrap` measures and wraps runs (`<b>` for the figures,
  `<u>` for a FOMO line's accent colour); `scClip` truncates the one-line fields.

### Layout
Laid out top-down with a cursor; the LEFTOVER height is then split around the single-fact strip so **every
language lands on exactly 1920 with the footer flush** — Telugu and Gujarati run 4–8% taller than English at
the same point size, and a card that ends short shows a pale band under the footer in every group it is
forwarded to. How many chasing-pack rows are drawn is decided from the space left (4–13), and **the section
label names the range it actually drew**. Two Latin-only devices are switched off for Indic scripts: uppercase
and letter-spacing on the small labels. On the podium the `#N India` badge sits on the CI line, not beside the
name — inline it cost ~120px of the one field that must never be shortened.

### Two data rules worth keeping
- **A gap under one acre is a TIE, not a distance.** "0 ac behind #6" reads as a rounding bug to the man it is
  about; it prints "level with #6" instead.
- **The mover's distance is to the PRIZE LINE**, not to whoever is one row above him. A #39 operator described
  as "0 acres off a prize position" — which the first build did say — is simply wrong.

### Scope and access
Chromeless like the page itself: the card takes its scope from `gst`, so what downloads is always what the
reader is looking at, and a state-locked login can only ever produce its own state's card. The control appears
on the **operators board only** — the card is the operator contest, and a download button under the CI board
would read as exporting the board on screen. Admin-only, because the Leaders view is. Filename:
`Azadi-se-Pragati-tak_<Scope>_<LANG>_<ledger date>.png`. Downloads are tracked as `share_card_download`
with `{scope, lang}` — no operator identity leaves the page, same rule as every other event.


## The promo poster — what you are chasing (Leaders → Poster)

A **second** image off the same tab, sitting beside Share, and a **different argument**. The card is the
STANDINGS — sixteen rows, the rising cut-off, the movement — and answers "where does everyone stand". The
poster answers the question an operator asks before he reads any of that: **"what am I chasing, and how long
have I got"**. It carries exactly three acre figures and makes them large.

**1200×900 (4:3), rasterised at 2×**, not the card's 1080×1920, and the ratio is the whole point: a 4:3 frame
shows **uncropped in a WhatsApp conversation preview**, so the numbers land without anyone tapping. Filename
`Spray-and-Win_<Scope>_<LANG>_<ledger date>.png`; tracked as `poster_download` with `{scope, lang}`.

### The chase band — the reason it exists
Three cells, and cell two changes with the scope, which is the design:

| | All-India card | State card |
|---|---|---|
| 1 | **INDIA TOPPER** — name + acres | same |
| 2 | national **#2** — name + acres | **that state's topper** — name + acres |
| 3 | the **top-3 bar** — acres only | **that state's own** bar |

A Punjab operator must see Punjab's leader, not a national one he will never catch, and the bar he is actually
being measured against. `pcStats` reads `bar` as the Nth total where **N is `CONTEST.topPerState`**, so
re-sizing the state podium moves the poster with it. Cell three is the one cell with **no person in it**: a
blank name promotes the acres into the name's slot rather than leaving a hole where a man would be.

**Fewer than three operators in scope means there is no cut-off yet**, and the cell says the prizes are
unclaimed rather than printing a bar of zero — which would read as "zero acres is enough". Same tone rule as
everywhere else on this page: never report an absence.

### Nothing is written into the copy
The days-left count, the day the calendar marks green, the month header, the number of calendar tiles, the date
footer and all three acre figures derive from `CONTEST` + the ledger's last day. **Days are LEDGER days, not
calendar days** — the same rule the standings and the card follow, so a sheet two days stale cannot claim a
runway it can't see. A poster whose "5 days left" had been typed in would still say five on the last morning of
the contest, in eight hundred phones, with the sheet on screen saying one. Live at 25 Aug it reads
"6 दिन बाकी" and greens the 25th, matching the standings exactly.

`daysLeft <= 0` swaps the pill and the ✅ block for their last-day forms (`cnt0`, `leftA0`/`leftB0`) rather
than printing "0 days left".

**The green tile is the LEDGER's last day, and it must never be labelled "today".** It was, in the first
build, and the contradiction is exactly what a reader spots first: on the morning of 26 Aug the tab ends at
25 Aug, so the card greened the 25th and called it आज. The tile was right — the console runs a day behind and
today's acres are not in the sheet yet — and the counts around it were right too, since `daysLeft` counts the
days AFTER the last ledger day (26–31 = 6, which is why there are exactly six gold tiles beside a pill reading
6). Only the word was wrong. It now reads `अब तक` / `LATEST` / `ਹੁਣ ਤੱਕ` / `आजवर` / `తాజా` / `છેલ્લે`, chosen
short because the tile is ~35px wide and `scClip` would truncate anything longer.

**The card also prints its own as-of date** (`asOf`, top-right of the chase band: "आँकड़े 25 अगस्त तक"). This
matters more than the label: an image forwarded into a group outlives the screen it came from, so somebody
opening it on the 28th has nothing else on the card telling them the standings are three days old.

### Same rasterising discipline as the card, plus one addition
Same route (SVG string → `<img>` → canvas → `toBlob`), so the same constraint: **system fonts only, measured in
the stack they are drawn in, wrapped here rather than by the renderer**. `PC_FF` appends the platform emoji
faces (`Apple Color Emoji` / `Segoe UI Emoji` / `Noto Color Emoji`) to each of the card's stacks — the copy is
written with emoji and they must be MEASURED, not just drawn. **Colour emoji do survive this path** (verified
before the design relied on them); webfonts still do not. `PC_FF` is appended to rather than edited into
`SC_FF`, because the card measures against `SC_FF` and a shared edit would move every tspan on it.

`pcLines` / `pcCT` are the **centred** equivalents of `scText` / `scWrap` — the card is a left-aligned column,
the poster is centred in its hero and CTA, and centring has to happen in the builder for the same reason
wrapping does: every tspan carries its own absolute `x`.

### Layout
**Fixed bands** (`PC_B`), not a flowed cursor like the card. The frame is a fixed 4:3 and every band has a job,
so a language whose copy runs long shortens its own text (`scClip` / `scWrap`) instead of pushing the calendar
off the bottom in Telugu only. Adding a band means re-checking the sum against 900.

### Languages
`PC_T`, keyed by string id exactly as `SC_T` is, **six languages**, routed by the same `SC_M.byState`. They
reuse `SC_M.prog` / `SC_M.month` / `scStName` / `scDate`, so the programme's name and the month never disagree
between the two images. COPY, not translation — the Hindi CTA is "अब नहीं तो फिर कभी नहीं", which is what the
line is in a group, not a literal rendering of "now or never". Operator names stay in the sheet's own Latin
spelling, same rule and same reason as the card.

### Scope and access
Chromeless, scope from `gst`, operators board only, admin-only — identical to the card, for identical reasons.
**The card was NOT replaced.** The two answer different questions and both are offered; if the Share group is
ever dropped, that is a product call, not a cleanup.

## Acres per machine — the snake chart's other half (Cumulative view)
Three cards under the cumulative and day-wise charts, off the `Acres per mcn` tab (gid `962685797`), sharing that
page's State picker and From/To range. They exist because of one property, which is not an assumption:

    cumulative acres  =  machines that have run  ×  acres each

**Verified on every populated cell of the live tab** — 3,193 of them, 7 states × 3 fiscal years × 173 days
(1 Apr → 20 Sep 2026) — against the snake tab, matching to the decimal on all of them. That identity is the whole
point: the snake chart can say a season is behind, and only this can say whether that is because fewer machines are
working or because each is covering less ground. The two call for opposite responses, and nothing else in the
console separates them. Live at 20 Sep the national gap is −29,985 ac of which **−28,082 is per-machine output and
only −1,903 is fleet size** — the fleet is the same size as last season (1,323 vs 1,329) and each machine is
covering 21 fewer acres. MP is the mirror image: +48,306 ac bought with 216 extra machines while acres each fell
430 → 316.

- **A BLANK CARRIES THE PREVIOUS DATE'S VALUE, and that rule is exact rather than a convenience.** On all 315 blank
  days that have a previous value, the snake tab's cumulative had not moved either — the sheet simply does not
  rewrite a row on a day a state logged nothing. A blank BEFORE a season's first datum is a different claim (that
  season had not started) and stays null, exactly as the snake chart leaves its lines null before they begin.
- **The carry STOPS at the last day the tab carries** (`lastSeen`), and this was a real bug caught by the node
  harness, never on screen. Carrying to 31 March drew every season flat across months the sheet has no opinion
  about AND — because the split reads the right-hand edge — dated the card "as of 31 Mar" on a tab ending in
  September. It also broke the reconcile check against the snake tab into 1,959 false alarms. Same failure
  `snakeTrim` prevents on the cumulative chart, reached from the other direction: there a tail is trimmed, here it
  is never grown. **A blank is "nothing changed"; no row at all is "the tab does not reach this day."**
- **ALL-INDIA IS A RATIO OF SUMS, NEVER A MEAN OF RATIOS.** Averaging seven states' acres-per-machine weights
  Telangana's 72 machines the same as MP's 391 — measured live, that reads 277.5 against the true 295.9, **6.2%
  wrong**. The national figure is Σ(machines × acres each) ÷ Σmachines, which by the identity above is exactly the
  snake tab's All-India cumulative over the national fleet.
- **Acres per machine LEGITIMATELY FALLS** whenever machines join the denominator faster than acres arrive, so the
  series is drawn plain — never trimmed, never monotonicity-checked. Only `mcn` is monotonic (it counts machines
  that have EVER run this season). A dip is data, not a sheet error.
- **The split has no residual, and the ordering is why.** `fleet = (machines now − machines then) × acres each THEN`
  and `per-mcn = machines now × (acres each now − acres each then)` sum to the acre difference exactly. A symmetric
  decomposition would leave an interaction term nobody can name. It reads at the right edge of the selected range,
  on the last day BOTH seasons carry — the same convention the cumulative card's ahead/behind badge follows.
- **Sign words flip with the sign**, per the standing rule: a scope that is ahead reads "what the season's **lead**
  is made of" and its tiles tint green; behind reads "gap" and tints red. MP shows one of each, which is the point.
- Every load logs `[MP-Ops] acres per machine → {…}` with the range it covers, blanks carried, and the reconcile
  against the snake tab (`over10pct` should be 0; live worst is 0.34%, a snapshot-timing artefact on the current
  season, since the two tabs are exported moments apart). **Read that line first if a per-machine figure looks
  wrong** — a break there means one tab was regenerated and the other was not.
- Columns resolve **by header name**, keyed on the two year digits plus which measure the header names, so a
  reordered or renamed tab cannot silently file one year's numbers under another's. A season whose columns are
  missing is absent and logged, never guessed.
- **Both cards live in `snakeBodyHTML(mob)`, which desktop and mobile already share** — so the phone gets them with
  no second branch, and the "adding a view means editing BOTH view chains" trap does not apply here. PNG export
  follows the existing chart route (`apmper` / `apmmcn` kinds in `chartFilename` / `buildChartExportSVG`).
- **It is NOT wired into Insights**, whose `Util %` and `Ac/run` are *daily rates over a 7-day mean* with no
  last-season counterpart (the snake tab carries one machine column, current season only — cols 11–19 are empty).
  This tab is the only thing that could make that split year-comparable, but its denominator is different
  (machines that have run at any point this season, not that day), so putting both on one league table would give
  it three machine counts and two adjacent columns both reading as "acres each". Deferred deliberately, not
  overlooked.

## Access roles (the PIN gate)
**Log out** is one `data-act="logout"` → `gateLock()` (the same path as the 30-minute re-lock), on the desktop rail beside the phone button and in the phone header after the filter button. It is in the header rather than the More sheet because a field login has four views and so no More button.

`GATE.ROLES` in index.html maps sha256(PIN) → a scope on **three axes**: org (`org` default + `allow` list),
state (`states`, `switchStates`) and views (`views`). It is a soft client-side gate — the file says so, and the
plaintext PIN sits in a trailing comment on each row by convention. Three shapes exist:

| Role | Org | States | Views beyond the fleet four |
|---|---|---|---|
| `admin` | All / UPL / SWAL / Open | all, switchable | all of them |
| `lead` (leadership) | All / UPL / SWAL | all, switchable | Products, Cumulative, MP products |
| `upl` / `swal` × 7 states | one, forced | one, locked | MP products (the two **MP** logins only) |
| **Wheat** `admin` (`wh-admin`, 4040) | All / UPL / SWAL / Open | HR + PB, switchable | all 13 Wheat pages + Where to focus + How to improve, in the Field look; opens on Territories (`home:'wterr'`) |
| **Wheat** `wstate` × HR / PB (4811 / 4711) | UPL + SWAL / UPL / SWAL | one, locked | the **team view** (Retailers, Territories, FOs, Map) for both companies — see Wheat team view |
| **Wheat** `wsales` × HR / PB (4822 / 4722) | UPL + SWAL / UPL / SWAL | one, locked | same as `wstate` |
| **Wheat** `wteam` (company teams): HR UPL 4831 · HR SWAL 4832 · PB UPL 4731 · PB SWAL 4732 | one, forced | one, locked | Retailers, Territories, FOs in the **team form** (see Wheat team view), + Map (territory acres map only, 2026-11-04) |
| **Wheat** `wteam` leaders: UPL 4050 · SWAL 4060 | one, forced | HR + PB, switchable | same three pages, team form |
| **IoT** `admin` (`iot-admin`, 7314 — Amit Kumar, IoT head; 2601 retired 2026-10-16) | n/a | all, switchable | Potential tamper, At risk, **Team overview** |
| **IoT** `iottech` × Rohit (2611) / Manish (2621) / Vishal (2631) | n/a | **the cases whose row names him** (states follow; PIN row = fallback) | Potential tamper, At risk |
| **IoT** `iotci` — every North CI (2751) | n/a | HR + PB; each CI picks his NAME once (kept on the phone) | **only** Needs attention + Acres (the CI page) |
| **IoT** `iotam` — every North AM (2752) | n/a | HR + PB; each AM picks his NAME once (kept on the phone) | **only** My CIs (the AM page) |
| **India machine map** `fleet` (0808) | n/a | all | **only** the India machine map |
| **Partner** `bayer` (3906) | n/a | n/a | **none in the console** — a handoff to `bayer/` (see Partner pages) |

The Wheat rows carry `project:'wheat'`; see **Projects** below. The Kharif admin (0088) does NOT see Wheat, and
the Wheat admin does not see Kharif — "separated by PIN" is the requirement.

Map, Machine locations, Weather and Business managers are the **baseline every login gets**; `GATED_VIEWS` lists
the rest, and `roleHidesView` grants one only if the role is admin or names it in `views`. Putting the grant on
the role is what made "give leadership the Products and Cumulative tabs" a one-token edit rather than another
role-name string compared inside a boolean — do not reintroduce `role==='x'` tests there.

**Org and view scope are SEPARATE axes, and `isAdmin()` still governs the data.** Everything downstream of it —
the Plan KPI, the IoT/ping columns and drawer block, the admin CSV columns, the role-conditional breakdown rule
in `bdEff` — keys off admin alone, so granting a view never leaks an admin column into it. Leadership is
deliberately not admin: it is an all-India, both-companies *reading* of the programme, not the ops-hygiene
screens (Pending, Insights, the people tables).

**CONSTRAINT on `snake` and `product`:** both render their own all-India state pickers, and neither consults
`gateAllowsState`. Grant them only to a role with `states:['*']`. (`mpprod` is the exception that proves the
rule — no state picker, MP-only tab — which is why the state-locked MP logins can hold it. See the MP products
note above.) A state-locked role handed either one would
read its way straight out of its scope — if that is ever wanted, gate those two pickers first (Insights already
shows the pattern: filter the options by `gateAllowsState` and render the picker only when
`gateCanSwitchStates()`).

## Projects — Kharif and Wheat North (picked by PIN)
One console, two programmes. `PROJECTS` (next to `CONFIG`) holds one entry per programme, and each
`GATE.ROLES` row names its `project` (absent = `kharif`). `curProject()` is read at RUNTIME only, because the
gate is what sets it. **Wheat Spray Operations — North** is Haryana + Punjab, on the programme's own workbook
(see **Wheat REBUILD** below — its pages are being rebuilt one at a time from 2026-10-28).

- **Data is per project.** `liveUrl()` reads the project's `gid`; Kharif keeps `CONFIG.sheetName` byte-for-byte.
  A blank `gid` runs on the project's `demo` rows (Wheat and IoT have none and never reach ROWS). `states` is the outer scope: `loadData()` drops
  any row outside it, whatever the tab holds. `fullDeploy` replaced the global `FULL_DEPLOY`. Wheat has none,
  because not every machine is in that programme, so the `Deployed status` flag counts there. The acres override
  still applies. `MP_PLAN` is added only under Kharif. **The first build leaked it: the Wheat Plan KPI read
  735 instead of 235.**
- **View gating has three layers, in order.** First, `projectHidesView` runs at the top of `roleHidesView`, so
  it binds admin too. A project with a `views` list sees only those. Kharif, with no list, sees everything
  except a view another project claims in `only` (Wheat's `fo` / `retailer`). Then come the existing scope test
  and role test. Every Kharif-tab view (Insights, Cumulative, Products, MP products, Leaders, Yesterday) is
  therefore unreachable under Wheat, by the rail, the phone bar and `render()`'s bounce guard alike.
- **Kharif's side tabs stay Kharif's (`kharifTabs`).** Wheat never fetches the operator contest, and
  `opRank` returns null outside Kharif. Without that, a Wheat operator who also drove in Kharif would wear his
  Kharif `#N India` badge on a Wheat screen.
- **Switching project RELOADS the page** (`gateSave`). This covers a Wheat PIN typed at a Kharif re-prompt and the
  reverse. `ROWS`, weather, the contest and the side-tab caches are all module state holding the old project's
  data. A reload is the one reset that cannot miss one of them, and `gateRestore` then boots straight into the
  new project.
- Header, title, the State control's all-scope label (`allLabel`: "North · HR + PB") and the GA `page_title` /
  `project` property come from the project. The PIN card stays generic because the project is unknown until
  the PIN is entered. The concern button stays Kharif-only: it keys on `upl`/`swal`, and its tab is Kharif's.
- **Wheat REBUILD (2026-10-28): every earlier Wheat view was RETIRED** (Map, Machines, Weather, Territories, AMs, FOs,
  Retailers, Pending, the old Retailer plan) and the pages are rebuilt one by one, each agreed with the programme
  before it is built. **Page 1 is the Retailer summary** (view key `wplan`, `#/retailer-summary`, rail "Retailers").
  Wheat runs `applyRows([])` and fetches no weather; nothing on its pages reads ROWS. The old machine-tab parser
  (`wheatRows`), the plan-workbook loader and `wheat-demo.js` are gone; `NORTH_GEO` stays (state placement).
- **Source: the programme's machine-DAY workbook** (`PROJECTS.wheat.ret` — sheet `1Tz3OAhykHa144JAufDRwK_G2_LuG0QXxwOsQqhR9mfc`,
  tab **"Main sheet"**, gid `486286189`; tab "Raw sheet", gid 0, = Main + Bayer's machines, not read). Parsed by
  `wretBuild` (by column NAME) into `WRET`. Every load logs `[MP-Ops] wheat retailer sheet → {…}` — read it first.
  · **ONE ROW PER MACHINE PER DAY** (`selected_date`). The grid is pre-built to 1 Jan 2027 with future days as zero
    rows, so `loadWRet` finds the date column BY NAME from a header-only gviz query and asks only for rows dated up to
    today (0.74 MB vs 7.6 MB, ~4 s vs ~10 s); any failure there falls back to the whole tab. The last day with data
    is DETECTED (`WRET.lastDate`), never assumed.
  · **Acres are per DAY** (`Rabi_achieved_acres`, `scanned_acres`, `IOT_acres`): overall = sum of all dates,
    yesterday = the row dated the calendar's yesterday (IST). Everything else on a row is today's value copied onto
    every date — no history of handover, people or position.
  · **Plan figures are the RETAILER's** (`placement_in_acres`, `planned_mcn`), repeated on each of his machines —
    summing per row triples them. Read once per retailer; **a machine's plan = retailer plan ÷ machines mapped to
    him** (agreed 2026-10-28), so retailer rows always equal the sum of their machines, under any filter.
    `planned_mcn` is NOT shown (by request: the machine count is the machines actually mapped).
  · **State from the territory** (`NORTH_GEO` via `aliasTerr`), never the `state` column, which names the ops TEAM
    (Amritsar / Gurdaspur / Khanna / Kapurthala read RAJASTHAN). HR + PB only. A territory that is no district goes
    by last ping, then the state column. The page shows the SHEET's territory name (Khanna, Malout …), cased, with
    Hissar → Hisar folded (`WRET_TERR`). "Shimla" is a sheet fault (2 machines at Chamkaur Sahib, Ropar → Punjab).
  · Retailer = party name, case/space-insensitive. Look-alike names are different shops and stay apart
    (Dashmesh Khad / Dashmesh Seed Store, Phillaur → two, by request). UPL_2894 appears twice a day → read once.
  · **`Latest_Longitude` is date-formatted on the sheet** ("1900-03-15") — a position is shown only when both halves
    parse as north-India coordinates, so the Navigate link appears by itself once the sheet's format is fixed.
  · Live 28 Oct: 349 machines / 188 retailers (HR 157 / 68, PB 192 / 120), plan 2,89,225 ac, 498 ac sprayed
    22–27 Oct, 203 ac yesterday, 292 scanned.
- **The Retailer summary page** (`wplanAgg` / `wplanBodyHTML` / `wpMachineHTML`). **Wheat admin (4040) only**; the other
  Wheat PINs get a "being rebuilt" message and fetch nothing (`wplan` is in `GATED_VIEWS`; the loader, the header and
  the filter sheet all check `isAdmin()`). Page-local scope `wp*` in `state`.
  · KPI strip: Acres sprayed vs plan (with % and bar) · Acres yesterday (names the sheet's last data day; **amber when
    it is older than yesterday**, so a stale sheet never reads as a day nobody sprayed) · Scanned · Retailers ·
    Machines. On the phone the strip comes FIRST, then search / Filters sheet / sort, then the cards.
  · Filters: State · Company · Territory → TM → FO (retailer level; a parent clears its children) and AM → CI
    (machine level: only matching machines stay, and the retailer's totals follow them). Search hits retailer
    fields (keeps all his machines) or machine fields (keeps only those, and opens the retailer). Default sort plan
    acres; sortable headers on desktop, a Sort select on the phone; every filter re-sorts.
  · Retailer row → his machines (`wpOpen`). FO / TM are retailer fields; **CI / AM are machine fields** — the
    retailer row lists each distinct one, the machine row its own.
  · Machine details reuse `state.selected` (so Back / Escape / scroll keys work): the machine objects carry
    `wret:true` and `drawerHTML` / the phone sheet branch to `wpDrawerHTML` / `wpPhoneSheetHTML`. Shows acres,
    plan share, days sprayed, village, operator / CI / AM / FO / TM / SH with Call, and the position or why not.
  · CSV = one line per machine shown, with its retailer's columns.
- **Page 2, the Territory summary** (`wterr`, `#/territory-summary`, rail "Territories"; `wterrAgg` / `wterrBodyHTML`,
  built 2026-10-28). **Wheat admin only** until every Wheat page is finalised; sales logins come after. Same `WRET` parse.
  · One row per territory, NAMED WITH ITS TM(S) (TM is a retailer field: the distinct TMs of the retailers whose machines
    sit there). It opens straight to its MACHINES, grouped under each TM where there is more than one; a machine opens
    the shared details panel, which now lists the retailer first among the people.
  · Columns: machines · plan · acres sprayed (with % of plan) · yesterday · scanned · **operator mapped** (n of N) · a
    14-day mini trend. A page-level "Acres sprayed by day" bar chart runs from the sheet's first date to YESTERDAY.
    Handover, `breakdown_id` and the Spruce / Feego split are deliberately NOT shown (by request); no map.
  · **KPI strip = two labelled pieces, Machines and Acres** (`wtStripHTML`, Territory / AM / Map; regrouped 2026-10-30 by request,
    replacing the Kharif-order strip of 2026-10-28). **Machines** = tiles (Worked n of N with bar · Idle · Territories sprayed ·
    Operators mapped · Pinged since <yesterday>). **Acres** = two cards (`acresCards`, `.wtAcres`), each with the day
    on the left and the total on the right:
    **Acres sprayed** (Of the <n> ac: bar + IoT tagged acres + % of sprayed, day and total · Compared with: IoT acres, day and
    total · Against plan % with bar · Per machine · Per machine per day; `.wtAcSplit` lays these in two columns on desktop) ·
    **Scanned acres** (Scan % day and total · Split: bar + Spruce / Feego / Feego Edge rows, day and total).
    **A figure that is PART of another stays INSIDE that card** (Dinesh, over several rounds: separate tiles or groups read as
    unrelated numbers; he reads sprayed against scanned, Scan % and IoT, the products as the split of scanned).
    **IoT tagged is a part of ACRES SPRAYED, not of IoT acres** (Dinesh 2026-10-30: "acres sprayed is 100, how many of these 100
    are IoT tagged"), so its bar and % are against sprayed: 16% on 29 Oct (69.3 of 421), 15% total (176 of 1,154). IoT acres is
    only a comparison, because it can exceed sprayed (496 against 421 that day). Checked on the sheet 30 Oct: all 22 machine-days
    with tagged acres also carry sprayed acres; 3 read slightly over (5.22 on 5, 11.35 on 11, 15.95 on 15.2; 1.3 ac in all),
    so the bar is capped at 100%. The split bar's segments are shares of the whole, in the same colours as the rows' swatches.
    **Scan % is shown for the DAY and the total** (scanned ÷ sprayed each); on 25 Oct that is 48% (32 of 67) and 37% (49 of 134).
    The date always reads "29 Oct", never "y'day". Geometry: `.wtGroups` / `.wtGrid` / `.wtAcres` / `.wtAcSplit` in the stylesheet
    (the two cards stack below 1180px; tiles wrap at 140px). Phone: tiles in two columns, the two cards stacked and open; there
    is no fold, so the chart and list start lower (Acres is about 750px tall at 390px wide).
    The phone MAP keeps its one "Worked yesterday" card (`cardOnly`), which still holds Season too. **The Retailer, FO and team
    strips are separate and were not changed.** Definitions: the fleet is EVERY machine
    on the sheet; there is NO Breakdown tile (breakdown_id unconfirmed — 7 machines carrying one sprayed), so Idle = did not
    run. Pinged = last ping on/after yesterday (the sheet keeps only the latest), hidden on a past day. **This page's acres
    read THROUGH YESTERDAY** (`wtAc`), so the strip, the day chart and the rows agree. Scan % = scanned ÷ ACRES SPRAYED (not
    plan; agreed). Totals read through the day like `wtAc`; `wtScan` reads `m.sdays` (per-day scanned / Spruce / Feego /
    Feego Edge / IoT). Spruce + Feego + Feego Edge = scanned_acres on every row (checked 2026-10-29).
- **Changes asked by Dinesh on 2026-10-29 (Retailer / Territory / AM pages and the strip)**. Definitions he chose:
  · **IoT acres** = `IOT_acres` (every acre the device measured); **IoT tagged acres** = `IOT_tagged_Acres` (a new column:
    the part of the acres sprayed that carries an IoT tag, 106 of 733 ac sprayed through 28 Oct; see the KPI strip note). Both kept per day in `m.sdays` ([4] and [5]).
  · **Acres per machine** = season acres ÷ machines that ran at least once (to the Day filter's day). **Acres / machine /
    day** = season acres ÷ MACHINE-DAYS that ran (a machine counts on a day only if it sprayed that day; first sheet date →
    the day). Changed 2026-11-12 by Dinesh: it used to divide by the season's calendar days with idle days counted.
  · **Live** = last ping on/after the calendar's yesterday (`wtLive`; the sheet keeps only the latest ping, so always today's
    status). **Breakdown** = that day's row carries a `breakdown_id` (`m.brkDays`, per day; 75 machines on 29 Oct, and some
    of them still spray — Dinesh accepted that).
  · Retailer table: + "Last 7 days" (`m.ac7`, the 7 days ending the picked day) and "IoT ac" (overall); phone cards too.
  · Territory and AM tables: "Sprayed ac" renamed **Overall ac**; + "Machines ran" (that day / overall) and "Live ·
    breakdown" (`wtCounts`, `wtRanCell`, `wtLiveCell`; machine rows `wtMcRanCell` / `wtMcLiveCell`); AM also gets the
    operator-mapped bar (always n of n under an AM, by how the sheet links the chain). Phone cards: a 6-figure grid plus an
    operator-mapped bar (`mOpBar`). CSVs add last ping, live and breakdown ID (Territory / AM) and last 7 days / IoT (Retailer).
  · Strip: MTD and "Machines on the sheet" removed; Scanned shows the DAY on top with the total under it (also on the
    Retailer strip). Tile labels may wrap. Layout since 2026-10-30: the four groups above.
  · **(Superseded 2026-11-11: breakdowns now come from the maintenance tab's tickets — see Page 7. The flag below is the fallback.)**
  · **Breakdown is now the word `Open_breakdown`, not an ID (2026-11-10).** `breakdown_id` keeps its name but holds
    `Open_breakdown` or `0`, the same on every date (a status, no history). gviz types the column by its majority and
    returned every breakdown BLANK, so all breakdown counts read 0. **`wretFetch` now reads the raw CSV export FIRST**
    (3.5 MB, ~3.3 s, about the same as the filtered gviz query); gviz is the fallback and warns that text breakdowns will
    read blank. Parsed as "Open breakdown" (`wBrkLbl` / `wBrkShort`: a numeric ID still reads "ID n"); the columns are
    headed Breakdown. Future-dated rows are dropped in `wretBuild`, since the export is unfiltered. Live 9 Nov: HR SWAL
    33 of 106 deployed, matching the sheet territory by territory. The Bayer page already read the export; only its labels changed.
  · **gviz can answer SHORT with no error (2026-11-04):** the Main sheet held 374 rows a day, but every gviz query on it
    (filtered or not, `headers=1` or not) returned ONE row per date — 14 rows — and every Wheat page read 14 machines.
    `loadWRet` now treats fewer than 20 rows a date as truncated and reads the plain CSV export (`/export?format=csv&gid=`,
    3 MB, redirects to googleusercontent, CORS allowed) instead. Read the load log: a `gviz returned N rows over N dates`
    warning means the fallback ran. The 29 Oct "35 rows" sighting below was probably the same fault.
  · Seen on 29 Oct ~1:40 pm: the Main sheet briefly held only 35 rows (28 Oct only) while being rebuilt — the page shows
    whatever the sheet holds, so a sudden drop to ~34 machines is the sheet, not the console.
- **The Day filter (added 2026-10-29, by request)** — `state.wDay` ('' = yesterday), ONE value shared by all four Wheat
  pages: a Yesterday button + a date field (first sheet date → yesterday) first in both filter bars and both phone Filters
  sheets (`wDayFieldHTML`). `wDaySync()` runs at the top of `render()` and re-points `WRET.yday` and every machine's
  `acY / scY / iotY` (that day) and `acAll / scAll / iotAll` (TOTALS UP TO that day), so every existing figure follows
  with no per-page code; the Retailer page's "overall" therefore now stops at yesterday too, where it used to include
  today's part-row. `WRET.ydayCal` is the calendar's yesterday. Wording goes through `wDayWord()` ("yesterday" /
  "on 25 Oct") and `wDayHead()`. **No-history fields stay today's**: "Operators mapped today", "Machines on the sheet
  today", "Pinged since y'day" hidden, and a line on the map says pin colours are that day's but positions today's. A
  past day counts as one on the phone Filters badge, and Clear / Reset return to yesterday.
  · **Territory clean-up lives in `wretBuild`** and so applies to BOTH pages: sheet names kept, one spelling each
    (titleCase folds ABOHAR; `WRET_TERR` folds Hissar → Hisar). "0", "-", blank and `WRET_TERR_BAD` (Shimla) become ONE
    `WRET_NO_TERR` row ("Territory not on sheet"), always last, never ranked, raw cell kept as `terrRaw` and named in
    the details panel and CSV. Live 28 Oct: 28 machines. A retailer cell of "0" is no shop: those machines group per
    territory as "No retailer named" instead of one phantom retailer spanning the programme.
- **Page 3, the Machine map** (`wmap`, `#/machine-map`, rail "Map"; `wmapBodyHTML` / `drawWheatMap`, built 2026-10-28).
  Wheat admin only. Every machine at its LAST PING position on the HR + PB district outlines (`states/HR|PB/mapdata.js`
  via `ensureGeo`; no tile service).
  · **It shares the Territory page's filters** — one `wt*` scope, `wterrAgg` feeds both, and `wtControlsHTML` draws
    both pages' controls (the map without a sort). Picking Kaithal on one page is Kaithal on the other. The same KPI
    strip sits above it; the phone shows only its "worked yesterday" card (`wtStripHTML(…, cardOnly)`).
  · Pin colour: green sprayed yesterday · blue sprayed earlier · amber not yet (the two greys were hard to see; changed
    2026-11-05); RED RING = no operator mapped;
    faded = last ping 3+ days ago (`wmStale`); one pin with a count for machines at the SAME position (`wmGroups`).
  · Card: machine, operator (with number), season acres to yesterday, retailer · territory · last seen, **Details**
    (the shared machine panel) and **Navigate** (`navHref`: Google Maps DIRECTIONS; the machine panel's Navigate now
    uses it too). Desktop: hover shows it, click keeps it. Phone: tap → docked at the map's foot; the tap goes to the
    NEAREST pin within 22px, as on the Kharif pin map.
  · **Pins keep one screen size under zoom**: `applyTransform` now divides `data-r` / `data-sw` by the zoom, as it
    already did `data-fs`, so zooming in SEPARATES neighbours. Sizes are px × `mapK` — HR + PB is a tall map, so a
    desktop unit is ~0.5px and fixed unit sizes came out as 2px dots.
  · A filter change re-fits the map to the machines in view (`WM.sig`); leaving the page resets it. It reuses the
    shared pan/zoom engine and sets the shared `W`/`H` — safe only because Kharif and Wheat never share a page load.
  · **The heat map LEADS the page, the pin map follows (Dinesh 2026-11-06)**, and the heat map now carries machines and
    machines ran beside acres: a four-figure band (IoT acres · machines in territories · machines ran n of N with % and
    meter · territories with acres, red count of those without), district labels on desktop in three lines (name · acres ·
    "ran/machines", decluttered: a crowded district drops to its name, then to nothing; the table and tooltip still carry
    it), and a territory table (Machines · Ran · IoT ac + acres bar; on the phone a card with three equal columns, first 8
    then "Show all", `state.wcAll`). **Ran = IoT acres > 0** on the day (Yesterday) or on any day (Season) — the pin colour
    test. A table row, or a district holding ONE territory, sets the shared Territory filter (`data-act="wcterr"`, again to
    clear), so the pin map below fits to it. Machines with no territory are left out and counted in the note, which is why
    "ran" reads one under the strip's figure on 5 Nov (175 vs 176).
  · **Heat-map labels are MOVED, not dropped, and the map downloads as a PNG (Dinesh 2026-11-13).** The old placer dropped any
    label that hit a bigger neighbour's, so Karnal / Kurukshetra lost their figures beside Kaithal and Gurdaspur / Barnala vanished.
    `wcPlace` now tries the district centre, then rings of twelve angles outward (nearest free spot wins, leader line + dot back to
    the district), then fewer lines; widths are MEASURED in the drawn face (`wcMeasure`), every label has a white halo, and a
    district's label names its TERRITORIES ("Sangrur + Malerkotla"). The **Image** button (`wcdl` → `wchoroDownload` /
    `wchoroExportSVG`) redraws the card for a slide: ~2140 × 2260 units at 2× (≈4300 px wide, ~2 MB), a stronger palette
    (`WCX_*`), the figure band, every district labelled with acres + ran / machines, the full territory table (machines · ran · acres
    + total), legend and source line. Same `wchoroData` as the page; system fonts only (`WCX_FF`), as for every rasterised export.
  · **"IoT" is never NAMED to a UPL / SWAL team login or on the Bayer page (Dinesh 2026-11-06).** Their acres ARE the
    device's (`IOT_acres`), so they read "Acres sprayed"; only the Wheat admin sees the words "IoT acres". The heat map
    switches its labels on `wTeam()` (`AC` / `ACs` / `ACl`); the figures are the same for both. Checked on HR SWAL (4832):
    no "IoT" in the HTML of Retailers, Territories, FOs, Map or the machine panel. Keep it so on any new team-visible text.
  · **IoT acres by territory** (`wchoroHTML` / `wchoroData`, Dinesh 2026-11-04): each DISTRICT filled by
    the IoT acres of the sheet territories in it (aliasTerr: Khanna → Ludhiana, Malerkotla → Sangrur, Abohar → Fazilka,
    Malout → Muktsar, Dabwali → Sirsa), shared districts ADDED. Five equal green steps 0 → largest district, no acres = no
    colour, red = a territory with no acres, plain = no territory. Season / that-day toggle (`state.wcPer`). **Team logins get the
    Map page too** (their company only, no CSV, no admin KPI strip), the pin map above the territory map for every team login
    (`wmPins`: SWAL first, UPL the same day, 2026-11-05). On a team login the Breakdown button counts DEPLOYED machines only and No operator / the red ring ALL machines, as the team pages do, and neither "Sprayed, no IoT acres" nor
    "Last ping 3+ days ago" is offered as a Show button (2026-11-05; faded pins and their legend key stay). Static SVG on WM.base's paths (not the pan/zoom engine); desktop labels
    sized off the box height and decluttered; a list of territories beside (desktop) / below (phone).
  · **Pan / zoom (shared engine, `attachPanZoom`, reworked 2026-11-04 for "too sensitive")**: zoom pivots on the cursor, the
    pinch midpoint or the map centre (`zoomAround`, it used to pivot on the top-left corner); the wheel scales by the scroll's
    SIZE (`exp(-deltaY·0.0015)`, ctrl-pinch 0.01, capped 0.8–1.25 per event) instead of 12% per event; pan is 1:1 through
    `getScreenCTM` (W/clientWidth under-read a height-limited map by a third). Zoom range 0.6–8; buttons step 1.4×.
  · `drawWheatMap` clears only the host's DIRECT svg children: the first build removed every svg in the box, which
    took the zoom-reset button's icon with it.
  · Positions are approximate (longitude has 2 decimals, ~1 km) and the page says so; machines with no usable position
    (5 on 28 Oct) are named under the map and open their details.
- **Page 4, the Area manager summary** (`wam`, `#/area-managers`, rail "AMs"; `wamAgg` / `wamBodyHTML` / `wamCSV`, built
  2026-10-28). Wheat admin only. One row per AM → his CIs → their machines (the shared details panel).
  · **The ops chain arrives WITH the operator mapping**: a machine with no operator has no CI, AM or SH either (118 of
    371 on 28 Oct). They are ONE last row, "No AM — operator not mapped", never ranked, opening by TERRITORY. The chain
    is a strict tree (no CI under two AMs), but AM does NOT follow territory or TM, so this page nests under neither.
  · **CIs are keyed on the NUMBER**: two different "Bhupinder Singh"s sit under Sampat; when names collide the number is
    printed under the name. SH is not shown (by request). "Operator mapped" was added to the rows on
    2026-10-29 (by request), though under an AM it is always n of n.
  · **It reads the Territory / Map scope (`wt*`), and that scope now has an AM filter** (`wtAm`, after TM, shown on all
    three pages; a parent change clears it). So the KPI strip is the same strip with the same numbers. Own sort
    (`wamSort`) and open rows (`wamOpen`); a search opens every row.
  · `#/area-managers` is also Kharif's `am` address: `viewOfHash` now picks the slug's view the PROJECT can show.
  · Columns: CIs · machines · plan · overall (% of plan) · yesterday · machines ran · live · breakdown · operator mapped ·
    scanned · last 14 days (2026-10-29). The desktop table is min-width 1230, so it scrolls sideways below ~1500px.
- **Page 5, the TM · FO summary** (`wfo`, `#/field-officers`, rail "FOs"; `wfoAgg` / `wfoBodyHTML` / `wfoCSV`, built
  2026-10-29). Wheat admin only. One row per TM → his FOs → their machines (the shared details panel).
  · **Onboarded = the sheet's `FO onboarded` column** (Onboarded / Yet to Onboard; one value per FO on every row and day).
    Live 29 Oct: 81 of 101 FOs. The "FO details" tab (gid `616818231`, the booking app's user list) is NOT read.
  · FOs create bookings in the **Nurture Partner** app (`WFO_APP`, Play Store link on the page, with the yet-to-onboard count).
  · **Bookings on the sheet are COMPLETED ones only**: `number_of_bookings` is non-zero on exactly the machine-days with
    acres (86 of 86). Parsed per day into `m.bdays`; `wDaySync` sets `bkAll` / `bkY`. **"Bookings given" and "Booked acres"
    are PLACEHOLDER columns (a dash, "coming soon") by request** until that data exists — fill `given` / `bookedAc` in
    `wfoAgg`'s `figs` and the CSV's two blank columns.
  · FO keyed on his NUMBER (FO and TM are retailer fields; no retailer carries two). FO "0" / blank / "Vacent" = one
    "FO not named" row under its TM, never counted as onboarded (the sheet marks those rows Onboarded anyway). An FO whose
    number is the TM's own is tagged "TM himself". One FO under two TMs shows under both, counted once in the strip.
  · Reads the wt* scope (Day · State · Company · Territory · TM · AM, shared with Territory / AM / Map) plus a page-local
    onboarded filter (`wfoOn`, a segmented control with counts; Clear resets it). Own sort (`wfoSort`) and open rows.
  · Reconciles with the sheet except UPL_2826, listed twice on 28 Oct (read once): 89 bookings / 727 ac through 28 Oct.
  · Desktop table fits unscrolled at 1280 (min-width 940); KPI strip is `.wfoKpi` (6 across, 3 below 1240px).
- **Bayer machines in the Wheat admin (Dinesh 2026-11-05)** — `PROJECTS.wheat.bayer`: Bayer's own workbook
  (`14dpDPQtB8GyQFMrjJa28LeTtgz5x5wr2dVv-WmoSH3M`, tab Sheet1, gid 0), the Main sheet's layout with organisation "Bayer"
  (75 machines, HR 31 / PB 44). `loadWRet` fetches it beside the Main sheet through the same `wretFetch`, **for the Wheat
  admin (4040) only**, and a failure there never blocks the Main sheet. Read **from 1 Nov** (`from`; Bayer's programme
  start) — earlier rows are dropped at parse. Logs `[MP-Ops] wheat bayer sheet → {…}`; the merge is in `WRET.log.bayer`.
  · **Company control on Territory / AM / FO / Map / Top 10** (`W_ORGS`, `wOrgOk`): UPL + SWAL (default, = the old
    "Both", figures unchanged) · UPL · SWAL · Bayer · All 3. The header's machine count follows it. Team logins are
    locked to their company and never see Bayer. **The Retailer page never shows Bayer** (no retailer, no plan on its sheet).
  · **Bayer has no plan.** `wPlanAc` gives its machines 0 planned acres, so "% of plan" under All 3 is UPL + SWAL acres ÷
    their plan and says so; Bayer alone reads "Bayer has no plan", plan cells show "—" (`wPlanF`), and a plan sort
    becomes an acres sort.
  · Acres sprayed = `Rabi_achieved_acres`; IoT acres = `IOT_acres` (both shown, as for UPL). **Scanned = MOMIJI +
    MATENOMORE** (Sheet4's "Tot Scan Data"; its `scanned_acres` column is near-empty), split by those two products in
    the Scanned card (`sdays[6]`/`[7]`, `wtScan` keys `mo`/`mt`). Bayer alone: the day axis, per-day average and Top 10
    "Season" start on 1 Nov (`wtDays(from)`).
  · A machine on both sheets counts as **Bayer's only** (`skip` in `wretBuild`), except those in `WRET_UPL_KEEP`, which stay
    on the Main sheet's side. **The list is empty since 2026-11-17**: UPL_2782 was kept UPL on 2026-11-05 (his UPL Punjab list
    of 91), then moved to Bayer by Dinesh on 2026-11-17, so Bayer reads 75 = PB 45 / HR 30, as its sheet does. Bayer's sheet
    writes territories with a suffix ("Mansa Territory", "Jind District"); `wretBuild` drops it for the district lookup, or
    the machine falls back to its last ping (Mansa's lands nearer Haryana, which read HR 31 / PB 44). On 5 Nov the
    overlap was UPL_2782 (UPL PB), UPL_2681 (UPL HR, Jind) and UPL_2729 (SWAL HR, Jind); UPL_2657 had left the Main sheet. Duplicate
    machine-days (UPL_2698, UPL_3048) are read once, so totals sit a few acres under Sheet4's (1,525 vs 1,532 ac to 4 Nov).
  · FO page: Bayer's sheet has no "FO onboarded", so FOs whose machines are all Bayer's are left out of the onboarding
    counts (and named as such). Retailer and FO on Bayer rows are mostly "0" → "No retailer named".
  · Not read: "Product Bayer" (per-scan rows, agrees with the two columns) and Sheet4 (a summary).
- **Page 6, Top 10 machines** (`wtop`, `#/top-machines`, rail "Top 10"; `wtopBodyHTML` / `wtopList` / `wtopCSV`, Dinesh
  2026-11-04). Wheat admin only. The ten machines with the most season acres through the Day filter's day, on the shared wt*
  scope. A toggle ranks by acres sprayed (`wtAc`) or IoT acres (`iotAll`); days / per day follow the chosen measure. Admin's
  phone bar now has six pages, so it shows four + All pages.
- **Page 6b, Acre target** (`w250`, `#/250-acres` kept for bookmarks, rail "Acre target"; `w250Info` / `w250Cause` / `w250Agg` /
  `w250BodyHTML` / `w250CSV`; built 2026-11-16 as "250-acre machines", made configurable the same day by Dinesh). Wheat admin only.
  · **The target is an input** (`state.w250Tgt`, default 250, presets 150–400, kept on the DEVICE under `mpoc_w250_tgt` — a
    per-reader convenience, never shared). Everything follows it: bands are SHARES of it (≥T · 80–99% · 40–79% · 1–39% · none, so
    250 keeps its 200 / 100 cut-offs), reached-on dates, the day chart, the CSV. An optional **By date** (`w250Dl`, also per device)
    adds on track / at risk / off track (season acres + acres a possible day × days left after the data day; ≥T / ≥80% / below).
  · **Main cause per machine behind** (`w250Cause`, mutually exclusive, adds to "behind"): Never ran (→ its Didn't run reason) ·
    Breakdown days · Idle days, no ticket (with no operator / no ping 2+ days) · Started late · Few acres a running day · Running
    well, needs time. Each idle day is valued at the BENCHMARK (median acres a running day of machines in view that ran 3+ days)
    and filed as breakdown (ticket open) / late start / idle; a running day under the benchmark loses the difference; the largest
    loss is the cause. **Late start is measured against the fleet's median first running day**, not the season's first sheet
    date — the first build used the sheet date and filed 59% of machines behind as "started late" (most began 1–2 weeks in);
    measured against the median it is 13% (16 Nov). "Where the acres went" sums the four losses; estimates, and the page says so.
  · **Simplified 2026-11-16 (Dinesh: "easy to understand").** Cards: target bar → 4 tiles (Reached · Almost there · Behind ·
    Didn't run <day> of those behind) → by-date card (only with a date: Already there / Will make it / Close call / Won't make it)
    → Why behind (reason rows, tap = filter) → "What the machines that made it do differently" (4 rows: ran on % of days, acres on
    a day it ran, days in breakdown, days idle no ticket) → Where they are (Territory / AM, ticks, Most reached / Furthest behind,
    main reason) → **Machines card with every filter in one place**: Target (All · **Not reached T** one tap · each band), Reason
    (multi), and **Yesterday** = the Machines page's own filter (All · Ran · Didn't run · Never ran → its Didn't run reasons,
    multi-select → maintenance age), on the SAME key and helpers (`state.w250Run`, `wmcKeyOk` / `wmcTestK` / `wmcShowLbl`; the
    `wmcshow` / `wmcsub` / `wmcage` handlers now write the field named in `data-f`, default `wmcShow`), so the two pages count
    alike and keep separate picks. Yesterday counts are over what Target + Reason leave. Removed by the simplification: the
    benchmark and days-to-reach tiles, "Where the acres went", the day-by-day chart, acres-lost column / sort / CSV columns; the
    CSV gained IoT acres + status on the day. Checked 16 Nov: Not reached 277 → didn't run yesterday 136 = maintenance 29 · no
    operator 24 · no ping 21 · other 62; maintenance 8+ days 4. Desktop 1440, phone 375 (no sideways scroll).
- **Page 6c, 500 Drive** (`w500`, `#/500-drive`, rail "500 Drive", second in the rail and the phone bar; `w500Agg` / `w500BodyHTML` /
  `w500CSV`, Dinesh 2026-11-17). Wheat admin only. The goal **500 IoT acres a machine by 5 Dec** (`W500`, fixed constants, not a
  per-device setting), built as a page to DRIVE the CIs by, kept deliberately simple:
  · ONE number: machines that will make 500 (reached + on pace), with its change since the day before. Pace = IoT acres ÷ days
    since the season's first sheet date, kept up over the days after the data day to 5 Dec (the Acre target by-date rule);
    80–99% projected = close call. "Can still make it" = would reach 500 running EVERY day from here at its own pace (3+ running
    days) or the benchmark (median IoT acres a running day, machines that ran 3+ days), whichever is higher.
  · THREE to-do lists of machines not at 500 that did not run on the day, one each, from `wNrDay`: **Fix it** (ticket open →
    technician + CI call), **Staff it** (no operator → CI), **Use it** (operator, no ticket → operator + CI; no ping 2+ days is
    tagged there). Close calls first, then on pace, then by acres a day needed. Each list states acres lost a day (n × benchmark).
  · A proof line (machines off the day before that ran on the day, and their acres) and a CI scoreboard (keyed on the CI's
    number; will make it n of N, change, ran, on the lists; sort Most on track / Most improved).
  Checked 17 Nov (data to 16 Nov): 62 of 350 will make it (8 + 54), 26 close, 262 behind; lists 31 / 24 / 105; matches the Acre
  target page set to 500 by 5 Dec. Desktop 1280, phone 375 / 320 with no sideways scroll.
- **Page 6d, Dry run** (`wdr`, `#/dry-run`, rail "Dry run", between Machines and Cumulative; `wdrBuild` / `loadWdr` / `wdrAgg` /
  `wdrBodyHTML` / `wdrCSV`; **rebuilt 2026-11-25 by Dinesh** as this season against last). Wheat admin only. Reads the
  **"IOT acres FY 25-26"** tab (`PROJECTS.wheat.dry`, still the temporary sheet `1DSy4Umd…`, gid `1048970885`; the old "dry run kms"
  tab is no longer read). Columns by NAME: `machine_number, dat_, state, total_area_in_acres, FY, Dry run on spray date, Territory,
  Last year state, Last year organisation` (the hand-kept summary block to their right is ignored — its 1.46 km/ac for both years
  does not match the rows). **One row per machine per SPRAY day, per season**; the newest FY is this season, the one before is last.
  On this season's rows `Last year organisation` is who the machine is assigned to now (UPL / SWAL / Bayer); on last season's rows it
  is the programme it ran under (UPL/Swal, PI, Bayer, Buffer …). `state` is where it sprayed that day (last season reaches MP / RJ).
  · **Five figures** (Dinesh): dry run km · **km per running machine** (km ÷ machines that sprayed at least one day; added
    2026-11-25) · **acres per running machine** (acres ÷ the same machines; Dinesh's "running machine average", added beside it
    the same day) · km per acre sprayed (km ÷ acres) · km per running day (km ÷ spray days). Trips
    and transport tiles went (the tab only has spray days). A day over `WDR_TRANSPORT` (150 km) is a move, left out of all three
    (32 last-season days, 16,877 km; none this season) and counted in the note.
  · **No global filter applies** (comparison page). Own controls, page-local: State · Company (assigned to; UPL and SWAL are ONE choice, "UPL/SWAL", beside Bayer — Dinesh 2026-11-25) · **Last year counts** (a multi-select of last season's programmes: UPL/SWAL · PI · Bayer · Not named, all ticked by default; `lyKey`, `state.wdrLyEx`, Dinesh 2026-11-25). Unticking a programme drops those machines from EVERY last-year figure (tiles, the territories' grey lines, a machine's own last year) and never touches this season: "we want to see performance of the programme, not the machines" — a territory that did well for PI / Bayer last year has no such work this year. "Last year only" territories stay listed under it, so last year's totals stay complete · search · sort ·
    Last year = same dates (default: last season's days up to this season's last date − 1 year) or whole season (`wdrLy`).
  · **Last year is read by TERRITORY** (Dinesh chose it over same-machines, 2026-11-25): a territory's LY = every machine whose
    last-season rows name it. Territories that ran only last year are listed last ("Last year only", not shown under a company
    filter or search, which only this season can answer). The strip's LY = the sum of the territories listed. Tags per territory:
    the companies assigned now; where its LY machines sprayed (state) and their programme; where THIS year's machines were last
    year and how many stayed. Inside a territory each machine shows its own last year ("Its LY") + tags (territory · state ·
    programme, or "New this year"). Territory names are folded (`wdrTerr`: " Territory" / " District" dropped, case,
    Yamuna Nager / Sonepat / Tarntaran / Hosiyarpur). Fewer than 5 running days: no km per acre, sorts last.
  · **The territory table is a plain this-year / last-year grid** (rebuilt 2026-11-25, Dinesh: "easy to read"): Territory ·
    Machines ran · Dry run km · Km per machine · Acres per machine · Km per acre · Km per running day; every cell is this year on top, last year
    (same territory) grey under it, and only km per acre carries an arrow (▼ green = fewer km per acre). Under the name, two
    grey lines: who the machines are assigned to now, and "Last year: N machines · ran in <states> · <programmes>". No
    coloured tags. On the phone each territory is a card with a mini table (measure · This year · Last year); a machine
    row shows its own last year the same way ("Its last year").
  · Checked 2026-11-25 on the live tab: this season 438 machines, 28 Oct – 24 Nov, 93,977 ac / 96,151 km = 1.02 km/ac, 17.6 km a
    running day; last year same dates 569 machines in those territories, 0.91 km/ac, 20.5 km a day (whole season 638, 0.94, 18.5);
    43 territories, 9 last-year only. Logs `[MP-Ops] wheat dry run (IoT acres tab) → {…}`. Desktop 1280, phone 375 / 320.
- **Days ran filter + sort on Acre target and Machines (Dinesh 2026-11-16).** Days ran = days with IoT acres, season to the Day
  filter's day (`wmcIotDays` / `w250Info().ran`, the same count). A multi-select row of bands `W_RUND` (0 · 1–5 · 6–10 · 11–15 ·
  16+ days, `wRunDBand`) with counts over what the page's other filters leave; separate picks per page (`state.wmcRunD` /
  `w250RunD`, act `wrund` + `data-f`), cleared by Clear filters. Sort "Days ran (high to low)" on both (`days` / `ran`); the
  Machines table shows the count under Season IoT ac (desktop) and "Ran N days" on the phone card. Checked 16 Nov: 28 / 98 / 103 /
  98 / 24 = 351 deployed, and 0 days = 351 − the 323 that have run.
- **Page 7, Breakdowns** (`wbd`, `#/breakdowns`, rail "Breakdowns"; `wbdAgg` / `wbdBodyHTML` / `wbdCSV`, Dinesh 2026-11-11).
  Wheat admin only. Off the **breakdown TICKETS** in the same workbook's **"maintenance data"** tab (gid `965231799`,
  `PROJECTS.wheat.maint`; parsed by `wtkBuild` into `WTK`, logged as `[MP-Ops] wheat breakdown tickets → {…}`).
  · **The tab**: the Main sheet's machine-day grid (+ Bayer's machines) with the ticket on that day: `breakdown_id`,
    `tech_name` / `tech_contact`, `breakdown_date`, `breakdown_closed_date` (blank = open), `current_BD_status`
    (`Open_BD` / `Closed_BD`) and `Mcn_status_on_selected_date`. Measured 2026-11-11: 724 tickets from 22 Oct, one machine
    per ticket, a ticket on exactly the days open → close. The three machines on both sheets (UPL_2681 / 2729 / 2782) are
    listed twice a day; tickets are keyed on their ID, so they count once. 14 machines carry two open tickets at once — counted
    as two (agreed) and flagged "! 2 open tickets" for the sheet to clean. No fault / reason column exists.
  · **THESE TICKETS ARE THE BREAKDOWN ON EVERY WHEAT PAGE** (Dinesh: "consider this page open tickets"). `wtkApply`
    rewrites each machine's `brkDays`: in breakdown at the END of day d = a ticket opened on or before d and not closed by d.
    So the Day filter now has breakdown history, and the Territory / AM / Map / team pages follow with no per-page code
    (checked: Territory rows sum to 104 = the page's machines-in-breakdown at the end of 10 Nov). The Main sheet's
    `Open_breakdown` flag (below) is only the FALLBACK if the tab fails to load; it missed 7 open tickets on 11 Nov.
  · **Definitions (agreed)**: opened / closed on the day by the ticket's dates; a same-day ticket counts as both; **carried
    over** = open at the day's end and opened before it, aged 1–2 / 3–7 / 8+ days. Technician **output = tickets CLOSED**:
    on the day, overall (through the day), and **average = closed overall ÷ days from his first ticket to the day**.
    Time to fix = median days open → close of tickets closed so far.
  · **Technician names are cleaned** (`wtkTech`): keyed on the NUMBER (one per name, checked); the agency typed into the name
    (`-Utkarsh`, ` IOT`, ` RJ`, ` MP`) becomes a tag beside it; the rest is cased ("Surender KUMAR-Utkarsh" → Surender Kumar ·
    Utkarsh). Blank = "No technician named", last.
  · Page: filters (shared wt* scope; its own search also hits ticket ID and technician — `wterrAgg({noQ:true})`) → one
    verdict line ("▼ The open pile shrank by 8 yesterday: 41 new, 49 closed, 115 still open") → five tiles (New · Closed ·
    Open at the end of the day · Carried over with ages · Time to fix) → two day charts (new vs closed; open at day end,
    carried + new stacked) → Technicians table / cards (expand: his open tickets oldest first + closed on the day, Call) →
    "Still open from earlier days", oldest first, 15 then Show all. CSV = one line per ticket. Checked 11 Nov against a
    direct count from the sheet (41 / 49 / 115 / 82 / 104 machines) at 1280, 375 and 320 (no sideways scroll).
- **Page 8, Machine summary** (`wmc`, `#/machines`, rail "Machines"; `wmcAgg` / `wmcBodyHTML` / `wmcCSV`, Dinesh 2026-11-11:
  "search and see any machine's information quickly"). Wheat admin only. Search FIRST (`state.wmcQ`, its own box `wmcSearch`
  via `wtControlsHTML`'s `sid`/`q`): machine number (digits alone too), operator, retailer, village, territory, every person
  on the row by name or number, and a breakdown ticket ID / technician. **A full machine number opens its details at once**
  (`wmcExact`, in the input handler; agreed). Quick filters with counts (`wmcShow`: all · ran · didn't run · breakdown · no
  operator · no ping 3+ days), the shared wt* scope, sort by machine number (default, numeric) / season acres / acres on the
  day / last sprayed / last ping. One line per machine — status in word + mark + colour (! Breakdown > ✓ Ran > ○ Didn't run),
  territory · retailer, operator, acres on the day and season, scanned, last sprayed, last ping; 60 at a time. Desktop table
  fits unscrolled at 1280 (min-width 960). Checked 11 Nov against the sheet: 360 machines, 155 ran, 104 breakdown, 45 no operator.
  · **The admin's machine panel gained three blocks** (`wpMcExtraHTML`, every Wheat admin page, never team logins): IoT acres +
    Breakdown (at the day's end) tiles, **acres sprayed over the last 14 days**, **scanned by product with crops** (season and the
    day), and the machine's **breakdown tickets** (opened / closed / days, technician with Call).
  · **Crops come from the "UPL/SWAL product details" tab** (gid `1855112218`, `PROJECTS.wheat.prod`, `wpcBuild` → `WPC`, admin
    only, logged `[MP-Ops] wheat product details → {…}`): one row per machine-day-product with the crop. Checked 2026-11-11: its
    scanned acres equal the Main sheet's on every machine-day (21,368 ac, zero differences) and its products ARE the Main sheet's
    Spruce / Feego / Feego Edge, so the product split still reads `sdays`, and this tab only adds the crop (Wheat 89%, Rice /
    Paddy 8%, then cotton, okra …). Bayer is not on it: Bayer's panel shows Momiji / Matenomore and says crops are not on its sheet.
- **Page 9, Cumulative acres** (`wcum`, `#/wheat-cumulative`, rail "Cumulative"; `wcumBodyHTML` / `wsnSVG`, Dinesh 2026-11-11).
  Wheat admin only. The Kharif snake chart for the rabi season, off the workbook's **"Snake chart raw"** tab (gid `485044081`,
  `PROJECTS.wheat.snake`, `wsnBuild` → `WSN`, logged `[MP-Ops] wheat snake tab → {…}`): `transaction_Date × region_name ×
  final_acres`, one row per state per day, every state, Apr 2024 → today; only HARYANA / PUNJAB are read. A season is 1 Oct → 31 Mar,
  keyed by the October's year; the three seasons share one calendar axis (29 Feb folds into 28 Feb). **Cumulative starts at From
  (default 15 Oct) and reads to To (default yesterday)**, both date pickers + Reset dates; State = HR + PB / Haryana / Punjab. The badges
  and legend read every season on the last day this season has (yesterday, IST); past seasons also show their total by To. A second
  card draws each day's acres for the same dates. A day with no row = 0 ac. **No note about the gap to the Main sheet's acres, by
  request** — this tab counts all programme acres in the two states. Checked 11 Nov: 15 Oct – 10 Nov = 32,981 / 77,472 / 53,151 ac
  (2026-27 / 2025-26 / 2024-25), the same as a direct sum of the tab. Charts are drawn at the screen's width (`vw`), so text stays 12px.
  · **Acres per running machine, each day — vs past seasons** (`wsnRpmCardHTML`, Dinesh 2026-11-24), between Acres per machine
    and the card below. The snake tab now carries **`number_of_mcns`** = machines that ran that day (filled for every season), parsed
    into `WSN.M`; day = that day's acres ÷ its machines (HR + PB summed first), all three seasons, EVERY day drawn however few machines
    ran (agreed; the pop-up carries each season's machine count). Tiles: per season, Σ acres ÷ Σ machine-days From → the badge's day,
    plus that day's figure; badges vs the two past seasons. Phone tiles are compact rows. Checked 24 Nov, 15 Oct – 23 Nov HR + PB:
    16.8 (79,871 ÷ 4,755) vs 21.4 vs 19.0 — equal to a direct sum of the tab. **Because of it, the card below lost its third tab**
    ("Per day · machines ran that day", Main sheet IoT acres, this season only): two figures for one measure would not reconcile.
  · **Machines that ran each day — vs past seasons** (`wsnMcnCardHTML`, Dinesh 2026-11-24), right after it: the same
    `number_of_mcns` column, three seasons, every day. Tiles: average a day = machine-days ÷ days From → the badge's day (a day with
    none counts as 0), the busiest day, and the badge's day. Checked 24 Nov, 15 Oct – 23 Nov HR + PB: 119 vs 176 vs 157 a day.
  · **Acres per running machine** card (Dinesh 2026-11-16, `wsnRunData` / `wsnRunCardHTML`), now TWO tabs (`state.wsnRun`):
    **Till now** (`cum`) = IoT acres From → the day ÷ machines that ran at least once in that span; **Per day · machines run till
    now** (`all`) = the day's IoT acres ÷ machines that had run at least once by that day (ran that day or not), headline average =
    all acres ÷ machines run till now ÷ days in range (15 Nov: 3,299 ÷ 323 = 10.2; 50,470 ÷ 323 ÷ 25 = 6.3); **Per day · machines
    ran that day** (`day`) = the day's IoT acres ÷ machines that ran that day, headline average = Σ acres ÷ Σ machine-days
    (ratio of sums). On the phone the tabs stack, one per line. **This season only, agreed**:
    no tab has a rabi-only count of machines that ran for a past season (the Kharif "Acres per mcn" tab counts from 1 April, Kharif
    machines included, and stops at 9 Nov), so nothing is drawn for them. Both numerator and count come from the Main sheet (ran =
    IoT acres > 0, the Machines page's test; UPL + SWAL, Bayer out, follows Deployed / All and the page's State + From–To), so it
    starts at the sheet's first date (22 Oct) and does NOT use the snake tab's acres (52,850 vs Main sheet IoT 50,472, 22 Oct–15 Nov).
    Checked 16 Nov: 50,470 ac ÷ 323 deployed machines = 156 ac; 15 Nov 3,299 ac ÷ 200 = 16.5; average 18.1 over 2,793 machine-days.
  · **Acres per machine** card (Dinesh 2026-11-11): this season vs last, on the badge's dates, acres from the snake tab ÷ a fleet.
    **Last season's fleet is FIXED** (`WSN_MCN`, keyed by the season's October year): the Kharif "Acres per mcn" tab's 9 Nov count
    (HR 260 / PB 274) + 60 / + 40 = **HR 320 · PB 314 · 634**, given by Dinesh. **This season's fleet = every machine on the Main
    sheet** (UPL + SWAL, Bayer out) in that state — the Territory page's count (357 on 11 Nov). No rabi-only machine count exists for
    last year anywhere, which is why it is a constant; a new season needs its own `WSN_MCN` entry or the tile says it has none.
    Live 11 Nov, 15 Oct – 10 Nov, HR + PB: 92.4 ac (32,981 ÷ 357) vs 122 ac (77,472 ÷ 634).
- **Page 10, Season simulator** (`wsim`, `#/simulator`, rail "Simulator", after Cumulative; `wsimModel` / `wsimBodyHTML` /
  `wsimOutHTML` / `wsimChartSVG`, Dinesh 2026-12-01). Wheat admin only. "How does this rabi season reach last season's average?"
  · **Last season is a STATIC file, `wheat-ly.js`** (`export const LY`, loaded by `loadWly` with a dynamic import, precached by
    `sw.js`), built from `last_year_rabi_data.xlsx` tab "Raw data" by `tools/wheat-ly-build.py`: 619 machines × 78 days
    (15 Oct – 31 Dec 2025), daily IoT acres / reported acres / machines ran per **project (Open = UPL + SWAL, Bayer, PI) × state**
    (`ops_state`; the Rajasthan-registered machines worked in Punjab). 302,966 IoT ac. No Google Sheet: the season is closed.
    The workbook's other tabs: Sheet4 = the Oct/Nov summary (619 vs 424 machines, 402 vs 255 ac each to 30 Nov) — reproduced;
    "raw data 26" = this season to 30 Nov (not read: the page reads the live Main sheet); Sheet3 = a different Dec feed
    (64 machines not on Raw data), not read.
  · **Target = last season's FULL-season IoT acres ÷ its machines on the sheet** (ran or not, as Sheet4 counts), × this
    season's machines. This season = live Main sheet + Bayer sheet, IoT acres (`sdays[d][4]`), every machine whatever its
    handover status (the Deployed control does NOT apply), to min(calendar yesterday, last data day).
  · Simulator: machines running a day × acres each × days left (data day + 1 → the picked last day, default 31 Dec) added to
    the season so far. Defaults / "The last 7 days" = the scope's last 7 days; "Last season, the same dates ahead" = last
    season's share of its fleet running and acres each over the dates still ahead, scaled to this fleet. Sliders redraw only
    `#wsimOut` on `input` (`wsimLive`, no render, so a drag is not broken) and render on `change`.
  · Scope: All projects / UPL + SWAL (vs Open) / Bayer × HR + PB / Haryana / Punjab. PI has no machines this season; under All it
    is counted by default (Sheet4's "All", 489 ac) and can be left out (464). The by-project-and-state table runs each segment at
    its own last-7-days pace. Bayer's sheet is read from 1 Nov, so its October acres (587 in the Excel) are not in "so far".
  · Checked 1 Dec against the Excel (mocked sheets, no Google access from the build box): 1,07,183 ac ÷ 423 machines = 253 to
    30 Nov (Excel 1,08,118 incl. Bayer October and 40 duplicated machine-days); last season 489 / 402 by 30 Nov. 1280 and 375 px.
  · **Per machine over: All machines · Machines that ran** (`state.wsimMc`, Dinesh 2026-12-01), the first control, and it
    drives EVERY per-machine figure on the page (tiles, verdict, chart, month table, by-project table). Ran = IoT acres > 0 on
    at least one day: last season's target ÷ machines that ran in the season (`ranEver`, 565 of 619 → 536 ac); "by this date"
    ÷ machines that had run by that date (`ranTo`, per day in `wheat-ly.js`); this season ÷ machines that have run so far
    (411 of 423 → 261 ac), and the projection divides by that same count. The fleet (slider max) stays every machine.
  · **Month by month** card (`wsimMonthHTML`, `#wsimMon`, redrawn with the sliders by `wsimLive`): Oct → the end date's month,
    each season's acres, machines that ran in the month (`mRan`, distinct), acres each running machine a day, acres per
    machine (÷ the page's denominator, so months add up to the season figures) and the difference. This season's days after
    the data day carry the simulated acres, in blue. Each simulated month carries "need N ✓/✗" (the gap spread evenly over the
    days left), the Season row "target N ✓/✗".
  · **One-screen layout (Dinesh 2026-12-01: "simulator and table on a single screen, December target")**: controls → four
    compact tiles (**December target** first — the gap in acres, a day, per machine and last season's same days; it reads
    "Target to <date>" when the days left span months) → the simulator (`.wsimGrid`, left) beside the month table (right),
    collapsing to one column below 1240px → the chart in its own card (`wsimChartHTML`, `#wsimChart`) → by project → notes.
    `wsimLive` redraws `#wsimOut`, `#wsimMon` and `#wsimChart`. Checked at 1280 × 900: sliders, verdict and table all visible.
  · **The month table is laid out by MEASURE (Dinesh 2026-12-01, "readability")**: columns = months + Season, four bands
    (Acres per machine — the key one, with the ▲/▼ difference chip · Acres, with the need / target chip · Machines ran ·
    Acres each a day). Each cell: this season large, "LY …" under it. Simulated columns are tinted, Season grey. On the
    phone acres of a lakh or more read "2.28 L" (`acM`) so five columns fit 375px.
  · **IoT acres · Booking acres** (`state.wsimAc`, Dinesh 2026-12-01), the first control; default IoT. Booking = this season's
    `Rabi_achieved_acres` as the sheet has it (`m.rdays`, kept apart from `m.days` because SWAL / team logins put IoT there),
    last season's `acres_reported` (`rep`, with its own `repRan` / `repRanTo` / `repMRan` / `repRanEver` in `wheat-ly.js`).
    "Ran" follows the measure. Last season on booking: 2,10,731 ac ÷ 619 = 340; PI reported only 356 ac, so the note says to
    leave PI out on booking acres. `wheat-ly.js` is imported as `?v=3` — **bump it whenever the file's shape changes**, or
    browsers keep the old module (that is what blanked last season's "Machines ran" after #10).
- **Deployed / All machines + Didn't run breakup (Dinesh 2026-11-12, Wheat ADMIN only — team logins unchanged).**
  · **Deployed = `handover_status` "Done" (old "Yes"), the sheet's own word for UPL AND SWAL** (`m.depA`, set in `wretBuild`);
    the team logins' SWAL step-behind reading (`wStageOf`) does not apply here. Bayer has no status, so every Bayer machine counts.
    Live 12 Nov: 347 of 357 (10 Pending: 5 UPL, 5 SWAL); no machine read "In transit".
  · **A "Machines: Deployed · All machines" control** (`state.wDep`, default deployed; `wDepFieldHTML`) sits after Day in both
    admin filter bars and phone Filters sheets. `wDepOk` is applied ONCE where machines are picked — `wterrAgg` (Territory, AM,
    FO, Map, Top 10, Breakdowns, Machines), `wplanAgg`'s machine lists (a retailer's plan follows its machines in view) and the
    Cumulative fleet count (no control on that page; it follows the choice made elsewhere and says "deployed machines").
    "All machines" counts as one on the phone Filters badge; Clear / Reset return to Deployed.
  · **Didn't run, one bucket per machine** (`wNrDay` / `wNrSeason`, `W_NR`). On the DAY (no acres that day): Maintenance = a
    ticket open at ANY point of the day (closed that evening still counts) → Operator not mapped → Other. TILL NOW (no acres
    from the season's first day to the day): In maintenance now = a ticket open at the day's end → Repaired, not run since = had
    a ticket, none open → Operator not mapped → Other. No tickets tab → the Main sheet's flag (`brkDays`) stands in.
  · Shown as two cards in the Machines piece of the Territory / AM / Map strip (`wNrCardsHTML`; the admin's Idle tile went,
    it was the same number unbroken); every bucket is a button → the Machines page filtered to it (`data-act="wnr"`). The
    Machines page has "Didn't run y'day" and "Didn't run till now" chips with a second row of bucket chips (keys `idle:maint`,
    `never:repaired` …; `wmcKeyOk` / `wmcTestK`), a machine's status names its bucket (`wmcStatus`), and the CSV adds a
    "Did not run till" column. Live 11 Nov (deployed): 160 didn't run = 62 / 17 / 81; till now 54 = 12 / 23 / 3 / 16.
- **Didn't run by territory / by CI (Dinesh 2026-11-18, Wheat ADMIN only)** — `wNrByHTML` / `wNrByAgg`, a card under the
  strip on Territory / AM / Map (after the two Didn't run cards, before "Sprayed, no IoT acres"). The SAME machines as the
  "Didn't run <day>" card (`wNrDay`), grouped by territory or by CI (`state.wnrBy`; CI keyed on the NUMBER, a machine with no
  CI in one last row). Each row: n of N didn't run, % and the reason split; a CI row carries a Call button. A row opens its
  machines inline (`state.wnrOpen`): reason (maintenance with days down), operator, territory / CI, last ran, season IoT ac;
  a machine opens the shared panel. 10 rows then Show all (`wnrAll`). Checked 18 Nov: both groupings sum to 140 = the card.
  · **Sub filters + CSV (same day)**: the Machines page's Didn't run chips on the card — Didn't run y'day / till now, then
    multi-select reasons, then maintenance age — stored as a Machines-page Show key in `state.wnrF` and driven by the SAME
    handlers (`wmcshow` / `wmcsub` / `wmcage` with `data-f="wnrF"`) and tests (`wmcTestK`), so counts match that page. Rows,
    the reason split and the machines follow it. **CSV (`wNrByCSV`) = the SUMMARY, one line per territory / CI + a Total** —
    machines, did not run, %, a column per reason in the filter, maintenance age columns when maintenance is in it, the
    filter and day — not the machines (by request). Checked 18 Nov: Maintenance (3–7 d) + No ping = 99, CSV total 99.
- **Didn't run: multi-select buckets + "No ping in 2+ days" (Dinesh 2026-11-12).** A fifth bucket, `ping` (`wPing2`: last ping 2+
  days before today, IST, or none — today's status whatever day is picked), sits between Operator not mapped and Other in BOTH
  breakups, so the strip cards and the Machines page still add up. The Machines page's bucket chips are multi-select
  (`data-act="wmcsub"`; key `idle:maint,ping`, OR of the ticked buckets; ticking every bucket = All of them). A machine's status
  reads "No ping 2+ days" for that bucket. Live 11 Nov: yesterday 160 = 62 / 17 / 30 / 51; till now 54 = 12 / 23 / 3 / 7 / 9.
- **Didn't run and the Machines page read IoT ACRES (Dinesh 2026-11-12).** "Ran" = `iotY` > 0 on the day / `iotAll` > 0 to the
  day, in `wNrDay` / `wNrSeason` (so the strip cards match the "Ran on IoT acres" tile: 195 + 152 = 347 on 11 Nov) and on the
  Machines page (`wmcRan`, the acre columns, sorts, "Last IoT acres" via `sdays[d][4]`, CSV leading with IoT acres and keeping
  acres sprayed beside). The Worked tile, acres cards and per-machine figures stay on acres sprayed.
- **State head in every admin CSV (Dinesh 2026-11-12)**: "State head" + "State head mobile" (`wShName` / `m.shMob`, the sheet's
  `SH_name` / `SH_contact`, a trailing " SH" tag dropped) after AM — or after Operator where a CSV has no AM (FO, Breakdowns) — in
  the Retailer, Territory, No-IoT, AM, FO, Top 10, Breakdowns and Machines CSVs. Punjab has two: Dushyant Saxena (124 machines on
  11 Nov) and Sudershan Chauhan (61); Haryana is Amit Kumar (159). The sheet also files 2 Haryana machines under Sudershan and
  1 Punjab machine under Amit — shown as the sheet has them. Team CSVs unchanged.
- **State head filter (Dinesh 2026-11-12, Wheat ADMIN only)**: one value, `state.wSh`, shared by every admin page — a "State head"
  dropdown after Company in both filter bars and both phone Filters sheets (`wShSelP` / `wShSelT`). Applied in `wplanAgg` and
  `wterrAgg` right after State / Company, so Territory / TM / FO / AM options narrow to that state head's machines. Options =
  the state heads in the current State + Company scope (`wShList`); a pick the scope lacks is ignored, not cleared. Picking one
  clears territory / TM / FO / AM / CI in both scopes; Clear / Reset clear it. Counts in nF. Cumulative (snake tab, state
  grain) cannot follow it. Live 11 Nov: Dushyant 124 machines / 11,672 ac; Amit 66 retailers.
- **Maintenance AGE in Didn't run (Dinesh 2026-11-12, Wheat ADMIN only).** Days down = the OLDEST relevant ticket's open date →
  the Day filter's day, both included (opened that day = 1 day; `wMaintDays`): Maintenance on the day reads tickets open at any point
  of the day, In maintenance now those open at its end. Bands 1–2 / 3–7 / 8+ days (`W_AGE`, `wAgeBand`; the Breakdowns page's);
  "Age not known" appears only if the tickets tab failed to load. The strip cards list the bands under Maintenance / In maintenance
  now, each a link; the Machines page adds a multi-select age chip row once the maintenance bucket is ticked (third key part,
  `idle:maint,noop:a3,a8` — it narrows only the maintenance machines; `data-act="wmcage"`), a machine's status reads "Maintenance ·
  down N days", and the CSV has "Breakdown age (days)". Live 11 Nov: yesterday 60 = 25 / 27 / 8; till now 15 = 5 / 7 / 3.
  The Machines CSV also has **Maintenance age** (the band, beside the days). A "Maintenance status" column was offered and declined.
- **Loading (rebuilt 2026-11-11, Dinesh: "the site opens in seconds but the data takes 2–5 minutes on a first load or a hard
  refresh").** Measured: the four tabs are only ~600 KB gzipped; the wait is GOOGLE preparing the export (~1.5 s warm, ~8 s right
  after the sheet is edited, longer while it recalculates). There was **no time limit on any request**, and the page waited for
  ALL FOUR tabs, so one stalled tab held everything until the browser gave up. Now (`loadWRet` / `wretAssemble` / `wretCached`):
  · every request has a limit (`WSHEET_MS`: Main 45 s, side tabs 25 s; the gviz fallbacks after a stalled export get half each);
  · the page shows once the **Main sheet** is in; the side tabs (tickets, product details, Bayer) get `WRET_GRACE_MS` (6 s) and
    otherwise slot in when they land (`wretAssemble` re-runs; an open machine panel is re-pointed). `WTK.pending` shows
    "Loading the breakdown tickets…" meanwhile;
  · **the last copy on the device is shown AT ONCE** (read from the service worker's `ops-data-v1` cache — readable from the page
    even on a hard refresh), labelled **"Updating · showing data from …"** (`dataMode='updating'`, amber), never as live. If fresh
    data never comes, the copy stays, labelled "Sheet not answering · data as of …" (online) or "Offline · …";
  · the loading card counts the seconds and, past 15 s, says Google can be slow after an edit.
  Checked locally: repeat open → data at 1.6 s from the copy, live at 4.4 s; no copy → live at 3.2 s; every request forced to stall
  → the copy stays on screen with its age. Every load logs `[MP-Ops] wheat load timing → {…}` (per tab: ms, or why it failed).
  · **THE SNAPSHOT (2026-11-21) — the Wheat tabs are read from a COPY, not the workbook.** On 20–21 Nov the workbook got so
    heavy that Google's export gave no answer in 150 s and an Apps Script could not even OPEN it in 20 min. So
    `apps-script/wheat-snapshot.gs` (bound to the snapshot spreadsheet `1kOmy89PB…`, timer every 30 min, 05:00–23:00 IST)
    copies Main sheet / maintenance data / product details / Snake chart raw as plain DISPLAYED values (blank machine rows and
    future dates dropped), and `PROJECTS.wheat.snap` maps each source gid to its copy. `wSheetGet` reads the copy first; a
    copy over `WSNAP_MAX_MIN` (90) old sends it to the live workbook, and if that fails the old copy shows as "Sheet not
    answering · data as of …". The header's time is the COPY's (the `_snapshot` tab, per tab). The script never writes the
    workbook and keeps a tab's previous copy when a read fails or shrinks below 60%. Bayer still reads live (its sheet is
    fast). Checked 21 Nov: every copy exports in 1–4 s (workbook 92 s), Main sheet identical row for row; page live in 4.1 s.
    **If Wheat data looks old, read the `_snapshot` tab first.**
    A copy older than 90 min means the script could not read the workbook either, so the live workbook gets only
    `WSNAP_LIVE_MS` (25 s) before the old copy is shown (24 Nov: the full 2 min + fallback made every visitor wait ~3½ min).
  · **24 Nov 2026: the workbook stopped opening at all** (export, gviz, the published link and the snapshot script's
    `openById` all timed out), stranding the 23 Nov copy with 0 acres for that day. Cause: the chain is Athena cron →
    a SOURCE sheet → IMPORTRANGE into the Wheat workbook (+ its own formula / hand-kept columns), and the cron rewrites
    every day from 22 Oct, so each run re-imports and recalculates the lot. A nightly "freeze past days to values" script
    was written and DROPPED the same day — the daily full rewrite would undo it. **Instead the snapshot script now reads
    the SOURCE sheet** (`1l7mMhlFUj-URefRDWUlDicaponlyLCGAZw3hNyQTPsg`, exports in 1–4 s): tab `a` → Main sheet (Bayer's
    75 machines dropped), `Maintenance data` → maintenance data, `Product upl/swal` → product details, `day wise acres n
    mcn count` → Snake chart raw. The four Main sheet columns only the workbook made are rebuilt in `buildMain_`:
    Spruce / Feego / FEEGO_EDGE = the machine-day's scanned acres by brand from `Product upl/swal`; FO onboarded = the
    FO's number is on `FO details` (345 of 351 agree; the 6 others were added to that tab since). Checked in a node
    harness on 24 Nov: same header, 351 machines a day, every other column equal through 21 Nov. The source's
    longitude carries full precision (the workbook's was rounded to 2 decimals).
    **The parsers were hardened the same day** (they no longer assume every row carries today's value):
    `wretBuild` takes a machine's own fields (retailer, people, handover, position, ping) from its LATEST dated row, not
    the first read, and `wtkBuild` takes a ticket's close date from any row that carries one. Checked on the 23 Nov copy:
    the Retailer page reads identically before and after (same text, 67,658 ac / 343 machines).
  · **The load time is ON THE PAGE** (`wLoadTxt`: "loaded in 3.1 s · Google 2.8 s" — total to fresh data, and the Main sheet's
    answer) in the desktop header and sheet stamp, and at the foot of the phone's Breakdowns / Machines / Top 10 / Territory pages,
    so a slow load can be reported from a phone (asked by Dinesh 2026-11-11).
- **The state and sales logins share the team view (2026-11-25, Dinesh).** `wTeam()` is true for `W_TEAM_ROLES` = `wteam`,
  `wstate`, `wsales`. The state / sales PINs carry org `Both`, so `lockOrg` is empty and the pages show the Company control
  (UPL + SWAL · UPL · SWAL; Bayer never loads for them) while the state stays locked. `wSwal()` is false for them, so they read
  the UPL form of the team view: the pin map and the deployed / in transit / pending split are shown, SWAL machines included
  (SWAL's stage still goes through `wStageOf(v,'SWAL')`, so SWAL shows no Pending). Acres are `IOT_acres` for both companies,
  as on every team login, and the word IoT is never shown.
- **The Wheat team view (role `wteam`, asked by Dinesh 2026-10-29).** Six PINs for the UPL and SWAL teams: one per company per
  state (HR UPL 4831, HR SWAL 4832, PB UPL 4731, PB SWAL 4732) and one per company for its leaders across HR + PB (UPL 4050,
  SWAL 4060, State control shown). The company is forced (`allow` = their own), so the Company control is gone and every
  count — the header's "N retailers · N machines" too — is their company only (`all` in `wplanAgg` / `wterrAgg` now honours
  `lockOrg`; the admin is unaffected). `wSees()` (= admin or team) replaced `isAdmin()` on the Wheat loader, the three pages,
  the header and the filter sheets; AM and Map stay admin-only (not in the team's `views`; `#/area-managers` bounces).
  · **Only five figures** (`wTeamPageHTML` / `wTeamTree` / `wTeamStripHTML` / `wTeamListHTML` / `wTeamCSV`, after the FO page):
    machines, ran on the day, operator mapped, acres on the day, and **target = a flat 650 ac per machine** (`WTEAM_TGT`, Dinesh
    2026-10-29; first built as the retailer plan ÷ machines; the admin pages keep the retailer plan) with season acres against it. Strip: hero "Acres sprayed vs target" + Machines · Ran · Operators mapped · Acres
    (replaced 2026-10-30, see below). Scanned, IoT, live, last 7 days, the day chart, the AM / CI
    filters and columns, onboarding, bookings and the Nurture Partner card are NOT shown to these logins.
  · **Machine plan, deployed and breakdown (Dinesh 2026-10-30; replaces "only five figures" above).** Every machine on the sheet is the
    PLAN. `handover_status` (column K, one value per machine, no history) gives `m.stage` (`wStageOf`): `Done` = deployed (handed over),
    `In transit` / `In-Transit` = in transit, `Pending` and blank = pending. He named plan, in transit and deployed; the third bucket
    was added so the three add up. **SWAL only (Dinesh 2026-11-03): In transit reads as Deployed and Pending / blank as In transit**
    (`wStageOf(v, org)`), so SWAL shows no pending machines; UPL keeps the sheet's words. **Also SWAL only, the same day: a SWAL machine's acres
    sprayed = its `IOT_acres`** (set at parse in `wretBuild`, so every figure, chart and CSV follows, still labelled "Acres sprayed"). **On the UPL team logins too
    (Dinesh 2026-11-05)**; the Wheat admin's UPL keeps `Rabi_achieved_acres`. Because the parse now depends on the ROLE, `gateSave`
    reloads on a Wheat admin ⇄ team switch, and reads `GATE.last` (Log out clears `GATE.cur`, which used to hide every switch made
    after a Log out — the project-switch reload included). Strip = **the same two labelled pieces as the admin's** (`wTeamStripHTML`, `.wtGroups`, regrouped the same day by request). **Machines**
    (`.wteamMc`): Machine plan card (split bar, the three parts; on a past day "status is today's"), Ran · Breakdown · Operators mapped,
    then the breakdown list. **Acres**: one card, day on the left, total on the right, against target beside them. A blank status
    simply reads Pending everywhere (Dinesh: no "no status" note). **Breakdown** = the
    picked day's `breakdown_id` (`m.brk`), with the "Breakdown machines" card (`wTeamBrkHTML`, closed by default,
    `state.wtmBrkOpen`, follows the page's filters): machine, ID, handover, retailer, territory, operator, TM, the day's acres. The IDs
    are the same on every date the sheet holds (first date 22 Oct), so no "since" is shown. Rows: Plan · Deployed · In transit · Breakdown columns
    (all sortable), machine rows show the stage and ID; phone cards a 6-figure grid. Machine panel: Handover + Breakdown stats, team
    logins only. CSV: Handover status + Breakdown ID. **Breakdown counts DEPLOYED machines only (`wTeamBrk`; Dinesh 2026-10-30): tiles, rows, list, CSV and panel. Operators mapped did too
    until 2026-11-05, when Dinesh moved it to ALL machines (`wTeamFigs`: "n of all machines", rows n of plan, the Map's No operator
    button and red ring likewise). Ran and the 650 ac target count the whole plan.** The admin pages do not show any of this yet. Checked on the sheet 30 Oct: UPL 157 = 127 + 8 + 22, SWAL 212 = 184 + 10 + 18 (17 blank in all),
    breakdown 31 UPL + 43 SWAL on 29 Oct (5 of them sprayed; before the deployed-only rule). After it, on the sheet of the evening of 30 Oct: UPL 27 of 127 and operators 98 of 127; SWAL 38 of 186 and operators 145 of 186 (the sheet had moved: 313 deployed then). 14.5 ac were sprayed by machines not marked Done. Table fits unscrolled at 1280 (min-width 950).
  · **SWAL team logins only (4832 / 4732 / 4060, Dinesh 2026-11-11; `wSwal()`)**: no pin map — its Show buttons sit on the
    territory heat map, and any button but All turns the map into a COUNT of matching machines per territory (`wcCount`; red scale
    for breakdown / no operator / not sprayed, where none is good); the Season/Day toggle hides then. "Machine plan" is a plain
    **Machines** card — no deployed / in transit / pending anywhere (strip, rows, sorts `wTeamSorts`, breakdown list, panel, CSV);
    Breakdown still counts deployed machines only (agreed) but no longer says so. New: a **Territories sprayed <day>** tile and the
    **Acres sprayed by day** chart (`wDayBarsHTML` / `wDayBarsFor`, shared with the admin Territory page) on every SWAL page and the Map.
    Under the heat map, **the machines behind it** (`wcMcListHTML`): every machine in view matching the Show button, narrowed to
    the territory picked on the map / its table; 30 then "Show all"; a machine opens the shared panel.
    UPL team logins are unchanged.
  · One tree renderer for all three pages: Retailer → machines · Territory → machines (under each TM) · TM → FO → machines. It
    reuses each page's own expand acts / open state / sort state (`wpexp`/`wtexp`/`wfoexp`, `wpSort`/`wtSort`/`wfoSort`) with
    `WTEAM_SORTS` (default Target acres); the aggregates clamp those keys to their own lists, and the tree sorts itself.
  · Strip and rows all come from `wTeamFigs` (acres via `wtAc`), so they reconcile. Checked 29 Oct on the live sheet: HR UPL
    65 machines / 110 ac of 63,375 target (retailer plan, before the 650 switch) / 5 ran / 53 mapped / 35.1 ac on 28 Oct, the same on all three pages; UPL leaders 157
    machines / 468 ac / 1,56,075 / 16 ran / 112 mapped / 184 ac = the admin's pages filtered to UPL; PB SWAL CSV 106 machines,
    all SWAL / Punjab. Phone checked at 390 and 320 px (no sideways scroll). Machine panel: "target" wording, Operator tile in
    place of Scanned. Phone "Next" rows show the first page the login has (`M_NEXT` lists fallbacks, Wheat takes one).
- **The Main sheet changed shape on 2026-10-28 (afternoon).** The future-date pre-fill went (only 22–28 Oct, 375 rows a
  day) and 33,220 EMPTY rows appeared below, filled only by formulas in the new columns — a null date passes
  "<= today", so the filtered fetch was 4.8 MB again. `loadWRet` now also asks `machine_number is not null`: 0.85 MB.
  New columns then: `handover_status` (Yes/No, no history), `FO onboarded`, `breakdown_id` (78 machines, meaning
  unconfirmed), `Spruce` / `Feego` / `FEEGO_EDGE` (scanned acres by product; they sum to `scanned_acres`).
  `Latest_Longitude` is now numeric but rounded to 2 decimals (~1 km). 372 machines / plan 2,79,375 ac.

## Wheat v2 visual refresh (design "Ops Console Refresh v2", 2026-10-28)
Wheat is the first project on the Claude Design refresh (project b803ccee…, file `Ops Console Refresh v2.dc.html`):
calm cool-neutral surfaces, IBM Plex Sans with tabular figures (Mono only for machine / phone numbers), tinted KPI
tiles, a 232px labelled dark rail, a 68px header with the brand stripe, and a pill-marked phone tab bar. **IoT took it on
2026-11-24 and Kharif on 2026-11-25, so every project now wears it** (`isW2()` is true for all three; the warm shell branches
are unreachable and can be deleted).
- **Tokens are `W2`** (next to `C`), with `w2tone(label)` deciding a KPI tile's tint by what it counts (acres blue,
  MTD / scanned violet, machines orange, operators / retailers / territories teal, IoT / pings indigo, Idle amber,
  stale = amber whatever the tile), and `w2seg` / `w2sel` / `w2card` / `w2num` for controls and figures.
- **The Wheat page builders are written in W2 directly** (`wpBits` holds the shared pieces: tile, search, CSV,
  filters button, stamp, sortable header, chevron). The shared shell branches on `isWheat()`: `w2RailHTML`, the
  `topbarHTML` / `footnoteHTML` / phone header / `mBottomNavHTML` / `mNextHTML` branches, and `W2.page` behind both.
- **`render()` sets `html[data-proj]`**; the `html[data-proj="wheat"]` block in `<style>` remaps the warm inline
  neutrals of the pieces Wheat SHARES with Kharif (the filter sheet, the machine panel's call rows, zoom buttons) onto
  the cool ones and swaps Noto Sans for Plex. It is a backstop like the phone one — new Wheat code uses W2, not it.
- **Kharif on v2 (2026-11-25).** Shell only, plus the shared controls: the rail (grouped Today · People · Season, from
  `RAIL_GROUPS` / `RAIL_GROUP_NAMES`), the header (keeps the machine search on fleet pages), the KPI strip (`kpiStripHTML`'s
  v2 branch: one `w2tone` tile per figure; `w2tone` knows "Worked …" green and "Season …" blue), `seg` / `segM` / `chip` in
  Plex and the v2 inks, the phone header (keeps the Filters button), the phone bar and the Next rows (Kharif keeps every
  Next link and the "Breakdowns only" shortcut, as full-width rows). **Kharif's page builders are NOT rewritten** — they are
  still the warm palette, remapped by the backstop block, which now lists `kharif`. Map land fills are SVG attributes and
  stay warm. **Below 1536px of width the Kharif rail folds to icons (76px)** (`.w2Rail` media rule): its AM / BM / Territory
  tables are fixed-px grids sized for the old 74px rail, and with 232px the Territory table scrolled sideways at 1280.
  Measured: at 1280 every Kharif table scrolls exactly as on the old shell. Wheat and IoT keep the labelled rail at every width.
  The old `.navbtn` / `.railNav` height clamp below no longer renders (the v2 nav simply scrolls when short).
- The Territory / AM / Map strip left the design's Map KPI grid on 2026-10-30: it is now the Machines and Acres pieces (see the
  Territory page's notes). Wheat has no last season, so the season tile shows % of plan with no direction to colour.
- Every Wheat phone page ends in a "Next · <page>" row (`M_NEXT`: Retailers → Territories → Map → Retailers).

## Wheat admin, the Field look (approved by Dinesh 2026-12-25)
The Wheat ADMIN login (4040) wears its own design: dark green top bar with tabs (Daily · Where to focus · How to improve ·
Performance · Season), orange lead card, Onest. The 13 pages keep every metric, filter, column, sort and CSV; two pages are new.
The other logins took the same look on 2027-01-01, through other files: see **The Field look, every other login**.
- **`wheat-field.js` only DRAWS.** `index.html` keeps the state, loaders, aggregates (`wterrAgg`, `wplanAgg`, `w250Agg` …), CSVs and Back
  handling, and hands them over in `loadField()` → `createField({…})`. A new figure goes into the aggregate in `index.html`, so the
  team pages and the CSV agree; a helper the module needs must be added to BOTH the `createField({…})` list and the module's destructuring.
- **The switch is `fieldRender()`**, the first thing `render()` does after the role guard. `fieldWanted()` = Wheat + admin; if the two
  files do not load in 20 s, `FIELD.failed` shows the classic Wheat admin pages, which is why those builders stay (the team
  logins use most of them too). **`?look=classic` on localhost shows the classic pages**: compare a figure there before trusting a change.
- **Bump `FIELD_V` whenever either file changes.** The files are deliberately NOT in `sw.js`'s `PRECACHE` (every login installs that
  list); the worker keeps them after the admin's first online open, so offline still works.
- **Two click attributes.** `data-fa` runs this module's own `ACT` table; `data-act` (helper `ba()`) runs `index.html`'s click
  handler. An action name must exist once: the simulator once added a second `pin` and the map's pins went dead.
- **CSS**: every rule is `#app :where(.x) …`; overlays sit in a sibling `.x.ovr`. The phone scroller is a flex column, so its children
  need `flex-shrink:0` (without it the filter row collapsed to 16px). Phone minimums as elsewhere: 44px targets, 16px fields, 12.5px text.
- **The phone layout also serves tablets and a phone on its side**: chart widths go through `mw()`, which adds the extra width, or the
  chart's text grows with the card. A width change redraws; a height change (keyboard) does not.
- **The desktop header is ONE row at every width.** Nothing in it wraps; under 1500px a status longer than "Live · 9:28 am" goes on two short lines
  (`.lvw`), and under 1200px the name beside the logo and the New marks go. A wider menu item needs the widths re-checked in the "not answering" state.
- **Where to focus** (`wfocus`, `#/where-to-focus`): the machines that did not run on the day, one bucket each — Fix (ticket open) → Staff (no
  operator) → Use — the SAME test as `wNrDay` with No ping and Other joined as Use. Worth of a machine = its own IoT acres a running day × the share
  of machines in its territory that ran in the last 3 days (the state's share if it has no territory). An estimate, and the page says so.
- **How to improve** (`wimp`, `#/how-to-improve`): the gap to last season split into fewer machines · days each · acres a day (seasons tab,
  booked acres, 423 machines vs `WSN_MCN`), a what-if, and actions by acres. The gap and what-if cards follow only the State filter and say so.
- **Two figures differ from the classic pages on purpose** (approved with the design): Cumulative's acres per machine divides by EVERY programme
  machine, Bayer included (423), because the seasons tab's acres include Bayer; and 500 Drive reads as finished after 5 Dec.
- "No ping" is shown as a stopped FEED when the newest ping on the sheet is older than two days (`pingDead`): it stopped for every machine on 16 Nov.
- Checked 2026-12-25 on that morning's sheet: figures against the classic pages under nine filter settings; the other logins' pages compared as
  HTML with `main`, identical.

## The Field look, every other login (approved by Dinesh 2027-01-01)
Kharif (admin, leadership, state logins), the Wheat teams / state / sales logins, IoT (head, technicians, CIs, AMs), the India
machine map and Bayer wear the Wheat admin's look. Same pages, figures, filters, sorts, CSVs and actions as before.
Approved drawings: https://claude.ai/artifact/PEfWAppg2b3fMtXMuZnA8W.
- **Files.** `field-kit.js` = drawing helpers and the engine (redraw that keeps scroll and keyboard, clicks, map zoom), shared with
  `wheat-field.js`. `field-pages.js` = the frame (header, tabs, filters, phone bar, sheets, panel). One file per programme, loaded
  for that programme only (`FIELD_MOD`): `field-teams.js` (Wheat), `field-kharif.js` + `field-kharif-season.js`, `field-iot.js`,
  `field-imap.js`. CSS = `wheat-field.css` (base) + `field-pages.css`.
- **No figure is worked out in these files.** They read `index.html`'s functions, handed over by `fieldLive(id)`; a helper a
  programme file needs must be added to that list. Each file's `pages(F)` returns the contract the frame reads: `head`, `bar`,
  `groups`, `filters`, `setF`, `clear`, `search`, `csv`, `sort`, `stamp`, `banner`, `ready`, `begin`, `sig`, `pages`, `panel`, `sheets`, `acts`.
- **Bump `FIELD_V` on any change to these files.** The `?v=1` on the imports INSIDE them (kit, season, imap) needs its own bump when
  the imported file changes. None is in `sw.js`'s `PRECACHE`.
- The earlier builders in `index.html` stay: they are the fallback if the files do not load, and `?look=classic` on localhost shows
  them, which is how a figure is checked before and after a change.
- `data-fa` is the look's own click, `data-act` is `index.html`'s; an action name must exist in one of them only.
- Wheat team, state and sales logins and Bayer never read the word "IoT"; SWAL logins see no deployed / in transit / pending and
  no pin map; the India map never says a position was assigned. All three hold in the new files.
- The Record-action sheet (`iotActMount`) is drawn by `index.html`, outside `#app`, in this look's colours.
- Insights, Week and Month: "How two products are moving" printed NaN when the day-level tab had no day in the window; it now
  says there is no record.

## IoT device monitoring (project `iot`, added 2026-10-15)
A third PIN-picked project, for the IoT team rather than a programme: three state technicians and the IoT head they
report to. It reads its **own workbook**, "IOT Tampered data" (`PROJECTS.iot.iot.sheetId` =
`19CSbLqTIB-TivT1rVrilFeQEERcts_LHAGwjpgE__Oo`), runs `applyRows([])` like the Wheat plan stage (no machine rows,
no weather), and lives on three chromeless pages (`OWN_PAGES` drops the machine search and phone filter button).

| gid | Tab | Grain | Shown as |
|---|---|---|---|
| `0` | Tampered cases and suspicious | one row per IoT ping GAP on one machine (27 Sep → 14 Oct 2026, 2,388 rows / 459 machines) | **Potential tamper cases** (`iottamper`) |
| `504457328` | battery outage | one row per zero-voltage OUTAGE, dated by `outage_start` (63 outages / 46 machines, 1–14 Oct on 2026-10-15) — **no `state` column** | **At risk machines** (`iotrisk`) — the sheet's name is never shown |
| `954063262` | IOT vs state mapping | technician ⇄ state + phone, IoT head | Team overview (`iotteam`, admin only) |
| `1455152898` | IOT vs dry run | one row per machine per DAY: date, machine, km driven (dry run), IoT acres — 22 Oct → yesterday | **High priority** driving cases on the CI / AM pages |
| by name `IoT actions` | written by `apps-script/iot-actions.gs` | one row per technician action | the case's Open / Closed status |

- **"Potential", always.** A ping gap is a lead, not a finding, so no screen says "tampered". The sheet's own
  `status` column (NOT_RECOVERED / SUSPICIOUS_MOVEMENT) was hidden until 2026-11-03 and is now a filter (see below);
  its names still mislead — every NOT_RECOVERED row has a recovery ping and some moved 20+ km.
- **Tamper date is column B, `last_ping_before_gap`**; the map link is the **recovery** lat/long. Default range is
  the last 7 days the tab carries; ×N beside a machine counts its cases in the range (one machine has 30).
- **At risk shows the status** (`MOVING_WITH_VOLTAGE_0` → "Zero voltage · moving"), km travelled, outage, pings and
  the **end** lat/long as the primary map link (start is secondary). **Since 2026-10-15 it is dated** (`outage_start`)
  and filters exactly like Potential tamper — day strip, range, Filters sheet — and the team overview counts it over
  the same range. A case id is machine + start TIME (machine + start lat/long on an undated tab).
- **The same day, `state` LEFT the battery tab** — and the parser treated it as required, so the whole IoT load
  failed until it was made optional. A row without a state is invisible to the technician meant to act on it, so
  `iotResolveStates` places it: the tamper tab's state for that machine → the console's machine sheet (`Sheet1`) →
  the nearest district centroid (all seven states' `COORDS`) within 150 km of where the outage ended or started.
  Live: all 63 placed (2 by centroid — UPL_2424 / UPL_782 carry a blank State on Sheet1). Unplaced rows are dropped
  and listed in the load log (`risk.dropped.stUnplaced`), never guessed.
- Map links are Google's universal `maps/search/?api=1&query=lat,lon` URL — the Maps app on a phone.
- **The two technician pages are MOBILE-FIRST** (redesigned 2026-10-15, by request; `iotTechHTML`). Designed for one
  person on a phone whose jobs are: what next, get there / ring somebody, say what I did. The team overview is
  Amit's desk view and keeps its table. The rules a later edit would break:
  · **The unit on screen is the MACHINE** (`iotMachines`), not the gap: one machine logged 30 gaps in a fortnight,
    and Rohit's week is 46 cards instead of 138 rows. The DATA grain is still the case — each gap is actioned,
    counted and exported on its own.
  · **The queue comes first**: To do / Open / Closed / All with counts (`state.iotQueue`, default To do). A machine is
    To do if any case in scope has no action, Open if none is To do but one is open, else Closed.
  · **A closed machine with a new gap goes back to To do**, because status is read per CASE and the new gap is a case
    nobody has actioned; its old closed cases stay closed, and Record action covers only the open ones. The card
    then says WHICH of two things happened, read on the machine's whole history (not just the cases in the
    selected range): **Back again** — gaps that started AFTER the last closing action's date (same day: after its
    save time) — or **Partly done** — unactioned gaps from BEFORE it, i.e. an earlier save simply did not cover
    them. The first build said "N new gaps since it was closed" for both, which was false for the second.
  · **Queue + day strip are one sticky bar.** Dates are chips with counts (Last 7 days, each day, All); a custom
    range and the state picker live in the Filters sheet (`state.sheet='iotfilters'`, phone) or inline (desktop).
  · Each card ends in **Navigate** (latest gap's recovery point / the furthest outage's END point) and **Record
    action**; operator and CI each carry a 44px call button. Repeat gaps fold behind "Show all N gaps".
  · **Record action covers the machine**: every case of it in scope that is not Closed (or the latest, if all are).
    One POST carries `cases:[{id,date}]` and the script writes one row per case, so per-case status holds.
    Choices are big radio rows, not a `<select>` — this is used one-handed beside a machine.
  · **A remark is REQUIRED** (3+ visible characters) on every action except `IOT_REMARK_OPTIONAL` — "Genuine gap —
    no tampering" and "Device reinstalled / repaired", both Potential-tamper only, so every At risk action needs one.
    Enforced in the page only (the script would need a redeploy from the deploying account to enforce it too).
  · **Every action carries the date the work was DONE** (`on`, sheet column **Action date**, added 2026-10-15), which
    is not the save time (`Timestamp`): a visit in a dead zone is recorded that evening or the next day. Today /
    Yesterday chips plus a date field, default today (IST). It may not be in the future, nor before the earliest gap
    the save covers (at-risk outages carry no date, so there the floor is open); the script re-checks the future
    bound. The card and history read "Done 14 Oct". Rows from before the column existed fall back to the
    Timestamp's day (`iotActOn`). **The column is appended LAST** so a tab made by the first script keeps its
    order, and `ensureTab` fills only BLANK header cells. The script answers `v:2`; a save answered without it
    (an un-redeployed script) still succeeds but the page SAYS the date was not stored rather than dropping it.
  · Desktop renders the same cards in a `minmax(340px,1fr)` grid.
- **Two sheet faults handled in code:** the tamper tab's `CI_name` / `CI_number` are SWAPPED (decided per row by
  which cell is digits, so a sheet fix needs no edit); state arrives as "Madhya pradesh" and "Madhya Pradesh"
  (both → MP). `-` means blank (254 tamper rows have no operator — printed "not mapped").
- **Scope is the MACHINE'S technician, not a state (2026-11-03, by request).** Both case tabs carry an
  `IoT technician name` column (one per machine, never two). A technician login sees exactly the rows naming him
  (`iotMine`), so one person can hold several states and a state can be split. A risk row naming nobody borrows the
  machine's technician from the tamper tab; a row still naming nobody ("0") is seen by the IoT head only, under "No
  technician named". His STATES (picker, lock) are the states his rows sit in → else the mapping tab's → else the PIN
  row's (`pinStates`); a tab without the column falls back to state scope. The mapping tab now only supplies names'
  phone numbers, the IoT head, and a zero row for a technician with no cases. Team overview groups by the row's
  technician. `pinDrift` logs where the result differs from the PIN rows. A NEW technician still needs a PIN row,
  whose `tech` must match the sheet's spelling (case-insensitive).
- **Status filter (tamper tab column J, 2026-11-03, by request — it was hidden before).** `NOT_RECOVERED` →
  "Not recovered", `SUSPICIOUS_MOVEMENT` → "Suspicious movement" (`IOT_TSTATUS`); a new value appears by itself.
  ONE value, `state.iotTs`, for every IoT page and login (`iotTsOk`): it narrows Potential tamper (cards, day
  counts, CSV, and what Record action covers) and the Team overview's tamper counts; At risk has a single status
  and ignores it. A segmented control with counts sits under the search on both pages, desktop and phone; cards
  carry a tag per status (×n), and the expanded gaps name their own. Live 2026-11-03: 3,571 / 67.
- **The WRITE** is "Record action" on a machine (see above) → Action taken (per-kind list in `IOT_ACTIONS`), Open/Closed, remark
  (required for "Other") → `IOT_W.url`. Same transport rules as the concern form (bare-string POST, form built on
  `document.body` outside `render()`, a failed send keeps the text). A saved action is held locally (`IOT.local`)
  until the gviz export carries it, max 15 min. **`IOT_W.url` blank = every Record button is absent** and the pages
  say "Read-only for now". `?iotUrl=` overrides it on localhost only. **Deployed 2026-10-15** from the IoT workbook (`AKfycbxsULRy…/exec`); verified then by probes that cannot write — a wrong token answers `bad_token`, and 81 cases answer `too_many_cases`, which only the multi-case version of the script says. **Version 2 (Action date) went live the same day**; a GET now answers `"v":2`, so any future redeploy can be checked with a plain GET and no write. **The deployment belongs to a different Google account than dineshkyadav008@gmail.com** — that account can edit and save the script's code but gets "You do not have permission" on both Manage deployments and New deployment, so a redeploy has to be done from the deploying account.
- **gviz answers an unknown tab name with the FIRST tab**, so `iotActionsBuild` refuses anything without a
  `Case ID` header — before the script's first write the tab does not exist, and that must read as "no actions",
  not as 2,388 garbage ones.
- Every load logs `[MP-Ops] iot → {tamper, risk, techs, actions, pinDrift}`. Read it first if a count looks wrong.
- **The v2 look (Dinesh 2026-11-24).** IoT now wears the Wheat v2 skin: `isW2()` (= Wheat or IoT) drives the shell branches
  (rail, header, footnote, phone header / bar / Next row, page colours) — data logic still keys off `isWheat()` — and the
  stylesheet's backstop selectors read `html:is([data-proj="wheat"],[data-proj="iot"])`. The IoT KPI tiles are W2 tinted
  tiles (`iotStats` → `wpBits().tile`; `w2tone` knows "Potential tamper" red, "At risk" amber, "…actioned" / "Done" green);
  cards are `w2card`; the Record-action overlay (outside `#app`, so the backstop does not reach it) is written in W2 values.
  `IOT_MINW` went 1080 → 960 so the team table fits beside the 232px rail at 1280.
- **The North CI page (views `iotci` "Needs attention" + `iotcia` "Acres", Dinesh 2026-11-24; `iotCiHTML`, `ciAgg`, `ciAcAgg`).**
  For Haryana + Punjab Cluster Incharges. One shared PIN (2751, role `iotci`, `home:'iotci'` — `homeView` now honours a role's
  `home`); the role test hides Potential tamper / At risk from it. The IoT head (admin) also sees both pages, after his own.
  · **Who:** the CI picks his name once (`ciRoster`, keyed on his NUMBER; `mpoc_iotci_me` in localStorage). A case is his when
    the **Wheat Main sheet's** CI for that machine is him (current mapping, read from the snapshot copy by `loadIotWheat` →
    `wretBuild`), else the IoT row's own CI (`ciMobOf`). 41% of North IoT rows name no CI; the Main sheet fills most of them, and
    where both name one they disagree 23% of the time (checked 24 Nov) — the Main sheet wins.
  · **Needs attention:** the device problems on his machines on ONE day — the **latest day the IoT sheet carries** (both tabs,
    North rows), ‹ › to step back, an amber line when that day is older than yesterday (on 24 Nov the tabs stop at 16 Nov).
    One card per machine: plain sentences ("The device was off for 3 hours (2:38 pm to 5:40 pm)", "The battery read zero while
    the machine moved 6.2 km"), that day's acres, "also had a problem on N other days this week", what to ask the operator,
    Call operator · Navigate · Add remark. **Check first** = a gap of 6+ h, 1+ km moved while silent, the sheet's SUSPICIOUS_MOVEMENT,
    or 5+ km on zero voltage (`ciFirstCase`); the rest are **Also check** — never "minor" (by request).
  · **Acres:** his machines' acres sprayed (`IOT_acres`, labelled "acres sprayed") on a day (default yesterday, capped at the
    sheet's last day), machines ran n / N, the season to that day; machines with a device problem that day are tagged.
  · **Languages:** Hindi, Punjabi, English (`CI_T`, `CI_ACTIONS`); default Punjabi for a Punjab CI, Hindi otherwise; the pick is
    kept on the phone (`mpoc_iotci_lang`). Month / weekday names are spelled out (`CI_MON` / `CI_WD`) because browsers without
    Punjabi locale data print "M11 23". Machine numbers and operator names stay as the sheet has them.
  · **Remarks** reuse the IoT team's form and endpoint (`iotActOpen('CI|<mc>')` → `ciActOpen` / `ciActSend`), in the CI's language,
    stored in ENGLISH. Case IDs are written as `CI|<case id>`, so a CI's remark never moves a case in a technician's queue (no
    script redeploy needed); the technician card shows the CI's latest remark. Required except "Network problem in the area" and
    "Machine was parked, not working". `by` = "CI · Name (number)", role `iotci`. One POST per case kind.
  · Checked 24 Nov against the sheets: Dharmender (9541042129) 16 Nov = 7 machines / 3 check first; acres 23 Nov = 132.2 ac,
    11 of 21 ran, 2,798 season — all equal to a direct count. 1280 / 375 / 320 px, no sideways scroll; the save path was tested
    against a faked server only (nothing written).
- **The AM page (view `iotam` "My CIs", role `iotam`, PIN 2752, Dinesh 2026-11-26; `amAgg` / `amHTML` / `amRoster` / `ciItems`).**
  An Area Manager reads his CIs. The AM → CI tree is the Wheat Main sheet's (`AM_contact` → `CI_contact`): 6 AMs / 28 CIs on
  26 Nov, a strict tree (no CI under two AMs), Bayer machines out. Each AM picks his name once (`mpoc_iotam_me`). **English by
  default** (`ciLang` returns 'en' for the role; Hindi / Punjabi on the switch). The IoT head also sees it.
  · **Day / Last 7 days** (`state.amPer`): Day = machines with a device problem on the IoT day (the CI page's day, ‹ › to step
    back); 7 days = problems as MACHINE-DAYS over that day and the 6 before, with "on N machines". Strip and one card per CI:
    problems · Check first · **Handled by the CI** (machine-days whose every case the CI marked sorted, `ciItems().done`) · machines
    ran and acres on the acres day (yesterday, capped at the Main sheet's last day). CIs sort by unhandled problems first.
  · **Read-only**: Call CI; "Show machines" opens the CI's cards for the day (`ciCardHTML(x, mob, ro)` — no remark button) or, in
    7-day mode, one line per machine (days with a problem, handled, Call operator). A machine with no CI on the sheet groups as
    "No CI named". Only Main-sheet machines count (IoT-row-only CIs have no AM), and the page says so.
  · `ciAgg(me, day)` now takes a CI and a day, so both pages share it. Checked 26 Nov for Sampat (9802235004): 16 Nov = 9 machines /
    2 check first; 10–16 Nov = 70 machine-days on 47 machines / 20 check first; 25 Nov = 45 of 119 ran, 716 ac — all equal to a
    direct count. 1280 / 375 / 320 px, no sideways scroll. The CI login is bounced off `#/my-cis`.
- **Driving cases — HIGH PRIORITY on the CI and AM pages (Dinesh 2026-11-26; `iotDryBuild`, `ciRows`, `ciHigh`).** Off the
  "IOT vs dry run" tab (`PROJECTS.iot.iot.dryGid`). Its acres equal the Main sheet's IOT_acres on every machine-day (12,320 of
  12,320, checked 26 Nov); 70 duplicated machine-days are read once. Only machine-days breaking a rule become cases (kind `D`):
  · **trip** — 1 km or more (`DRY_MIN_KM`) and 0 acres; over 150 km (`DRY_LONG_KM`) it is worded as a long move ("probably
    shifted to a new area") but still flagged. ~8–16 machines a day in North.
  · **low** — 10 km or more (`DRY_LOW_KM`) at 3 km per acre or worse (`DRY_KM_PER_AC`; normal ≈ 1, top 5% of running days).
  No state column: a case is placed by the machine's Main-sheet row (`ciRows`), so machines not on it (≈74, Bayer) reach nobody.
  A machine with a driving case goes to a **High priority** section above Check first (its own tile; on the AM page a tile and a
  figure per CI, and CIs with more high-priority problems sort higher). The page opens on the latest day of ANY source, so with
  the tamper / battery tabs stopping at 16 Nov it opens on the dry-run day and says "Device-off and battery cases … stop at
  16 Nov" (`devLast`). CI choices add "Machine was moving to a new area", "Sprayed, but the device did not count the acres",
  "Machine was used for other work" (`CI_DRY_ACTIONS`; the first two need no remark). **The script only accepts the two case
  types, so a driving remark is saved as "At risk" with Case ID `CI|D|<machine>|<date>`** — filter on that prefix; give it its
  own type once the script is redeployed from the deploying account (add "Dry run" to `KINDS`, then set `IOT_KIND.D`).
  Checked 26 Nov: 25 Nov North = 13 trip + 5 low; Dharmender UPL_2722 (5.6 km, 0 ac); Sampat 8 on 25 Nov, 68 over 19–25 Nov —
  equal to a direct count.
- **Dry run cases for the TECHNICIANS too (view `iotdry` "Dry run", `#/dry-run-cases`, Dinesh 2026-11-26; `iotDryCases`).**
  The same rule-breaking machine-days as the CI page, on the technicians' own mobile-first page — queue, day strip, cards,
  Record action, CSV — beside Potential tamper and At risk (hidden from the CI / AM logins, shown to the IoT head). The tab
  names no state, people or technician, so each case takes them from the machine: Wheat Main sheet row (state, operator, CI,
  last ping position) else its latest tamper / at-risk row; technician = the one the IoT tabs name for that machine, else the
  mapping tab's technician for the state. Technician actions: `IOT_ACTIONS.D`; saved as "At risk" (`iotScriptKind`) with Case ID
  `D|<machine>|<date>` until the script has a "Dry run" type. A CI's remark on the same case shows on the card ("CI: …").
  Checked 26 Nov, 19–25 Nov: Rohit 122 cases / 78 machines + Manish 88 / 60 = 210 / 138, every placed case in the tab.
- **The mapping tab and the dry-run tab are read through the plain CSV EXPORT, not gviz** (26 Nov): machine / date / km
  columns had been pasted beside the technician list in "IOT vs state mapping", and gviz returned the eight technician rows
  BLANK — the Team page lost its phone numbers and zero rows, and the dry-run state fallback found nobody. Ask for those
  pasted columns to be moved to their own tab.

## PWA
The console installs to the home screen and opens with no signal. It is one app for every project; the PIN
picks the project. `sw.js` is **network-first for everything**, and that is deliberate. Cache-first would need
a cache-version bump on every push to `main`, or phones would keep running a stale `index.html` for days. With
network-first, a push is live on the next online open, with no version to remember.

- **SHELL** (same origin: html, js modules, every state's geometry, icons) is pre-cached on install.
- **DATA** (every Google Sheets tab + Open-Meteo) is keyed with the **`t=` cache-buster removed**, otherwise no
  offline request would ever match. An offline answer carries `X-SW-Cached-At`, and `loadData()` turns that into
  `dataMode='offline'`, an amber dot reading "Offline · data as of …". The last real data is shown and **never
  passed off as live**. Weather is cached for the same reason; without it the app shows simulated rain under a
  Live badge. A non-OK response (429, 500) is returned as-is, never swapped for the cache.
- The page side lives in `PWA` / `pwaBannerHTML` / `pwaInstall`. The install offer is a dismissible strip at
  the top of the phone scroller on the **project's home view** (`curProject().home`, else the Map) — it was Map-only,
  which meant the IoT technicians, who have no map, were never offered it — and **not** in the More sheet (2026-10-15).
  **It has four forms, because a phone can install four ways, and the old two-form version hid it silently on most
  Android phones.** `prompt` (Chrome fired `beforeinstallprompt`: a one-tap Install button) · `ios` (Share → Add to
  Home Screen) · `android` (⋮ → Add to Home screen / Install app — shown whenever Chrome has NOT fired the event,
  which it withholds until ~30 s of engagement, for ~3 months after its own mini-infobar is dismissed, and which
  Samsung Internet never fires) · `inapp` (a WhatsApp / Instagram / Gmail in-app browser cannot install: "open
  this link in Chrome / Safari"). **A dismissal SNOOZES for 7 days** (a timestamp under `mpoc_install_dismiss`); it
  used to hide the offer for good on a key Kharif and IoT share, so one tap on the Kharif map silenced it for an IoT
  technician on the same phone. The old permanent `'1'` reads as an expired timestamp. The `ios` test's
  Mac-plus-touch iPad clause excludes Android UAs, or an Android phone emulated on a Mac reads as an iPad: a field login has four views and so no More
  button. Android gets a real Install button (`beforeinstallprompt`); iOS gets the Share → Add to Home Screen
  line. Neither shows when running installed. Going offline shows a strip; coming back online re-fetches at once.
- `apple-mobile-web-app-status-bar-style` is `default`, not `black-translucent`. The phone header is white, and
  translucent would put white status-bar text on it.
- **Privacy trade-off:** the DATA cache keeps the sheet, phone numbers included, on the device after the PIN
  expires. That is what offline means, and the gate was always soft. If that is ever unacceptable, clear
  `ops-data-v1` in `gateLock()`, at the cost of offline access.
- The worker runs on https and localhost only. A cache entry can be checked from the console with
  `caches.open('ops-data-v1')`.

## Raise a concern (the only WRITE path in the app)
A floating button for **field logins only** (`upl`/`swal`) → a small form → one appended row on the workbook's
Concerns tab (**gid `1305107614`**). Everything else here fetches CSV; this is the one thing that writes, and it
writes through `apps-script/feedback.gs`, a Google Apps Script Web App deployed from the workbook. `HELP.url` is
its `/exec` URL and **a blank `HELP.url` hides the button entirely** — a form that cannot submit is worse than no
form, so the feature is absent until the endpoint exists rather than failing on send. `HELP.token` must equal
`TOKEN` in the script; both ship in a public repo, so the token stops drive-by discovery and nothing else (the
endpoint is append-only into one tab, so the worst case is junk rows).

- **The POST body is a bare string on purpose.** A JSON content-type makes it a preflighted request, Apps Script
  answers no `OPTIONS`, and the send fails CORS. Don't add headers to that `fetch`.
- **It renders OUTSIDE `render()`**, built once onto `document.body` like the PIN gate, because `render()` swaps
  `app.innerHTML` wholesale and a textarea inside it loses its caret and contents on any state change — including
  the ten-minute refresh — while somebody is mid-sentence. `helpSync()` is the one line `render()` spends on it.
- **Three fields are asked, six are derived, and the ambiguous ones are asked for only where derivation fails.**
  Measured on 1,518 live rows / 138 distinct BM+TM pairs, a TM resolves to one Area Manager 91% of the time but
  to one Territory only 71% and one Cluster 55%. A blanket fill-if-unique rule would therefore have left the two
  most *locating* columns empty on a third to a half of all rows. So Territory and Cluster appear as dropdowns
  only on the pairs that need them: the common path stays three taps, the ambiguous path stops writing a blank.
  Territory is **required once shown** (a person knows their own, and it is the column that says where the problem
  is); Cluster is **optional** (they may genuinely not know, and a wrong one is worse than none). Picking a
  territory usually collapses the cluster to one value anyway, which then resolves the cluster officer too.
- **A disabled Send must say WHY it is disabled** (`#helpHint`). The first field report was "I can't
  submit": the Territory select appears mid-form for only the ~3-in-10 ambiguous pairs, so somebody who
  had filled in everything they could see was left pressing a dead button with nothing on screen to
  explain it. The hint names the ONE next thing, in the order the form is read. Related: a dropdown is
  only asked for when it can be *answered* — where a TM's rows carry no usable territory at all,
  `helpOnly` returns '' exactly as it does for a real ambiguity, and asking would gate a required field
  behind an empty select that can never be satisfied. Hence the `options.length>1` test.
- **Org is a disabled select, not a line of text.** Every login that can see this button is locked to one org by
  its PIN, so the control carries one option — but keeping it a field means opening the button to a multi-org role
  later needs no new markup.
- Every level rebuilds with its current value offered back as `keep`, so selections survive reopening, a data
  refresh, and switching to a BM who shares a TM name. **A failed send never clears the textarea** and never
  consumes the cooldown; only a success does. `?helpUrl=` overrides the endpoint on **localhost only**, same rule
  and same reason as the CSV staging override — a settable endpoint on the live site would let a crafted link
  redirect whatever a user types to somebody else's server.
- The script's `ensureHeaders` adds **Timestamp / State / Role** to the right of the tab's original ten columns on
  first run and never rewrites the ten (which carry trailing spaces in the sheet — `COLUMNS` reproduces them
  verbatim). Cells opening `= + - @` are apostrophe-prefixed so a pasted concern cannot execute as a formula.
- **Editing `feedback.gs` is not enough — redeploy it.** Deploy → Manage deployments → edit → New version, or the
  live URL keeps serving the old code.

## Deploy
GitHub Pages serves **`main` at repo root** → **https://din8shh.github.io/MP-Ops-Console/**. Push to `main` = deploy;
Pages rebuilds in ~1 min. The Pages *build API* lags, so verify by fetching the live `index.html` and diffing it
against the local file — bytes are the authority, not the API's status field. Then load the live URL and check
the console. Work on a branch and fast-forward `main`; don't commit straight to it.

## Open items (none are code bugs)
- **The breakdown flag's meaning is unstable — re-measure it.** It once behaved like a historical marker (90
  flagged, all 90 also logged acres); on 2026-08-03 it behaved much more like a present-state field (124 flagged,
  83 of them idle). Whatever the main dashboard's Breakdown KPI is taken to mean, check the live sheet first.
- **IRIS is now IN the day-level product tab — this open item is CLOSED.** Re-measured 2026-08-06 on the full
  export (5,662 rows, **1 Jun – 6 Aug, every calendar day present**): **8 brands** — Centurion, Patela, Iris,
  Canora Ez, Brucia, Canora, Amicus, Alito. So the Iris ↔ Patela pair the focus-product trend was built to combine
  now charts, and the old "it has only Amicus, Alito, Patela, Brucia, Canora" note is dead.
  One live caveat remains on that tab: it carries **AP and Andaman** rows, which the `st!=='OT'` filter drops.
  Its `portfolio` column was `Herbicide`-or-blank (4,716 / 946); since the brand backfill (see below) the blanks
  resolve and the tab reads **100% Herbicide**, which is the honest reading — it holds eight herbicide brands and
  never was a mix. Do not design a four-way segment split off this tab.
- **The day-level tab is now a ROLLING WINDOW, and it got much shorter — re-check its range before trusting any
  history off it.** On 2026-09-06 it holds **465 rows, 21 Aug – 6 Sep, every day present**, where the 2026-08-06
  audit found 5,662 rows from 1 Jun. Verified against a second fetch (byte-identical), so this is the sheet, not
  the truncation failure below. Two consequences, both handled and both visible on screen rather than silent:
  Month's product cards drop onto their partial-coverage path (August reads "11 of August's 31 days have
  day-level records (21 Aug – 31 Aug)"), and the focus-product trend has ~17 points of run-up instead of ten
  weeks. It also now bounds what the paste fingerprint can date: a paste older than 21 Aug falls through to the
  tab's name. **A weekly Apps Script append of this tab would fix all three** — the same shape of fix as the
  Sheet1 snapshot below.
- **Beware a TRUNCATED gviz export — it looks exactly like a narrow feed.** During the Month build one fetch of
  this tab returned 2,108 of its 5,662 rows, which read as "the tab only holds 24–31 Jul" and produced a
  confident, wrong conclusion about the feed being a rolling fortnight. The app handled it correctly (see the
  partial-coverage rule under Month), but **verify a surprising range against a second fetch and a real CSV parse
  before writing it down** — a naive `split(',')` over this export also mis-parses and will confirm the error.
- **THE PASTED TAB DATES ITSELF NOW (2026-09-06) — nothing is edited when a paste lands.** This used to be a
  pinned `WKP_PERIOD` constant, and the failure it caused is the reason to keep the new arrangement: on 2026-09-06
  a **31 Aug – 5 Sep** paste sat in the tab against a constant still reading 15–22 Aug, so the Week review titled
  the new acres with the old dates and divided them by the fleet's acres over a week they were not sprayed in —
  silently, because nothing on screen could know. `wkpPeriod()` now resolves the period on every load from three
  sources in order, and the card names which one it used on its face:
  · **the acres** (`wkpFingerprint`) — the paste shares its focus brands with the DATED day-level tab, so its
    period is the window of that feed whose per-brand sums equal the paste's. This is the by-hand identification
    the note below always prescribed, run on every load rather than once by a person. Live it lands on
    **31 Aug – 5 Sep with an error of ZERO acres across all seven shared brands** (tolerance 7.6, next-best window
    out by 5), and it correctly REFUSES the stale 15–22 Aug block still sitting in the same tab (out by 351).
  · **the tab's name** (`wkpNamePeriod`, reading the real name — see below) — the fallback for a paste older than
    the day-level feed reaches. Second, not first, and the live tab shows why: it is named **"Aug 31-Sep 4"** over
    a paste that runs to the **5th**, so trusting the name would drop a day.
  · **`WKP_PERIOD_PINNED`** — the old constant, last resort only.
  Two supporting changes: `wkpDated()` makes every card built from this tab wait for the day-level feed to arrive
  or fail, so the fallback dates never flash over the right acres; and the Month branch fetches the tab
  unconditionally, because the tab must be READ before it can say whether it is this month — the gate can no
  longer also be what decides to fetch it.
- **The console can read the workbook's TAB NAMES** (`loadTabNames`), which no CSV export carries. gviz returns
  rows and never the name of the tab they came from; the workbook's own `htmlview` page ships an
  `items.push({name:…, gid:…})` list of every tab and answers CORS from this origin. It is a LABEL — it names the
  tab on the card and dates it only where the fingerprint cannot run — and a failure here is not an error, since
  the acres date the paste anyway. Where the two disagree the console says so, which is how the live one-day
  discrepancy surfaced.
- **The tab is READ BY HEADER, and it holds more than one block.** A paste lands wherever the person pasting put
  it, so `wkpBlocks` finds every run of region / crop / product / company / acres in the header row and reads the
  leftmost one carrying rows. Live there are **two**: the 31 Aug paste in A–E (388 rows / 11,937 ac) and the
  previous **15–22 Aug paste still sitting in Q–U** (575 rows / 26,270 ac), five columns to the right of the live
  data. A pinned A–E column map would have read the stale block as live the moment the two swapped places. Every
  block found is logged and a second one warns. **Ask for Q–U to be cleared** — the console is doing the right
  thing with it, but nothing makes that visible to somebody reading the sheet.
- **Date an unlabelled paste by FINGERPRINT, not by the tab's name** — now automated (above), but the reasoning
  still governs, and still applies by hand whenever the day-level feed cannot reach a paste's days. Sum that tab
  per brand over every window in its range and compare. For the 9–15 Aug paste, that window matched all eight
  brands to the decimal and was the only one in ~2,900 with a zero error; 8–14 Aug was out by 181 ac.
- **The 31 Aug – 5 Sep paste joins at 100.0% of acres** — measured 2026-09-06 against `BRAND_PORT`, with **no
  unjoined brand at all** (the 15–22 Aug paste had one row, `ACEPHATE`, 1 ac). Base is **11,937 ac** across the
  seven dashboard states, from 82 products: Insecticide 7,811 (65%) · Fungicide 1,606 (14%) · Herbicide 1,260
  (11%) · Bio Solution 1,047 (9%) · Soil and Seed Health 214 (2%). The last two are the segments card's
  **Other, 11%**, and the products table and the segments table both total 11,937 — the two-totals-must-reconcile
  rule, verified on screen.
- **A periodic snapshot of Sheet1's cumulative column** (machine + `Kharif achieved`, appended each week) would
  unlock territory/AM-level weekly **and monthly** history, which is the single biggest gap — it is the one thing
  standing between Month/Week mode and sub-state detail. ~15 lines of Apps Script.
- **Open-Meteo quota is fragile** — heavy reloading triggers HTTP 429 and the app silently falls back to
  *simulated* rain while still showing a green "Live" badge. See the weather note.

## Partner pages — external teams at their own URL (`bayer/`, added 2026-10-26)
An external partner gets a **separate, self-contained page** in its own folder, never a view inside `index.html`:
**https://din8shh.github.io/MP-Ops-Console/bayer/** for Bayer. The reason is the source, not the URL: `index.html`
carries every internal PIN, so a partner opening View Source on the console would see all of them. `bayer/index.html`
loads nothing from the console (no `index.html`, `machines.js`, sheet ids or role table) and holds exactly one hash —
Bayer's. It is `noindex`, registers no service worker, and the console never links to it.

- **The Bayer PIN also works on the main URL, as a HANDOFF.** Its `GATE.ROLES` row carries `handoff:{url, key}` and no
  scope; the gate's input handler catches it BEFORE `gateSave`, writes `{h, at}` under `bayer_gate` in sessionStorage
  (same origin, same tab) and `location.replace`s to `bayer/`, which accepts it only if `h` equals its own hash and is
  under 30 minutes old. So a partner PIN never sets `GATE.cur`, never boots the console, and admin (0088) does not see
  the partner page in its rail — "Bayer PIN only", by request.
- **Field look since 2027-01-01.** `bayer/look.js` + `bayer/look.css` are this page's OWN copy of the look (the page still loads nothing
  from the console), **generated by `python3 tools/bayer-look.py` from `field-kit.js`, `field-pages.js`, `wheat-field.css` and
  `field-pages.css`, comments stripped**. Never edit them by hand; rerun the tool after changing any of the four and bump the two
  `?v=` in `bayer/index.html`. That file holds the PIN, the sheet reader, the figures and `pages(F)`. Pages are titled
  Territories and CCM and FO. The notes below on its earlier v2 look (rail, tiles, tokens) are history; the data rules stand.
- **Rebuilt 2026-11-05 as the UPL / SWAL team view, in its look (Dinesh).** The Deployment and Field officers tabs (and the
  Spraying tab that led them for a few hours) are GONE, and so is the old Bayer workbook they read (`13SpCKS…`, "Machine
  details" + "FO Mapping final"); nothing on the page reads it now. It is the console's Wheat v2 look written into this
  file's own CSS (W2 values as `:root` tokens: IBM Plex Sans, dark labelled rail, 68px header with the brand stripe, tinted
  tiles, pill tab bar on the phone) — no code is shared with `index.html`, by the rule above.
- **Source: Bayer's machine-DAY workbook** (`SPRAY.id` = `14dpDPQtB8GyQFMrjJa28LeTtgz5x5wr2dVv-WmoSH3M`, gid 0, the same sheet
  the Wheat admin's Bayer choice reads), as a plain CSV export (~1.4 MB). **Acres = `IOT_acres`** (as on the team logins),
  read **from 1 Nov**, machine-days read once, `SPRAY.notBayer` (= the console's `WRET_UPL_KEEP`) empty since 2026-11-17, when UPL_2782 moved to Bayer: 75 machines.
  Logs `[Bayer] spray sheet → {…}`. Person fields, village and position are the latest row's.
- **Two pages, `#/territories` (Territory summary) and `#/ccm-fo` (CCM · FO summary; the old `#/tm-fo` still opens it)**, the team logins' Territories and FOs
  pages; no Retailers (every retailer on the sheet is "0") and **no map, by request**. Each: Day filter (Yesterday / a date
  from 1 Nov) · State · Territory · TM · Sort, search, CSV (one line per machine); the strip in two pieces — **Machines**
  (count, Ran, Breakdown = the day's `breakdown_id`, Operators mapped, plus a closed-by-default breakdown list) and
  **Acres** (the day, the season, acres per machine); then Territory → machines (under each CCM) or
  CCM → FO → machines, sortable headers on desktop, cards on the phone. A machine opens a panel (drawer / bottom sheet):
  season and day acres, breakdown, operator, days sprayed, last ping, village, who to call (operator, CI, AM, FO, CCM), and
  Navigate to the last ping position. Back and Escape close it. Strip and rows come from one `figs()`, so they reconcile.
- **The page never says "IoT" (Dinesh 2026-11-06)**: the acres are `IOT_acres`, labelled acres sprayed; the CSV reads `Acres sprayed (<day>)` / `Season acres to <day>`.
- **No target acres, and TM reads CCM (Dinesh 2026-11-05).** The team logins' flat 650 ac per machine target is gone from
  the strip, the table, the cards, the panel and the CSV; Season acres is the default sort, with acres per machine beside it.
  The sheet's `tm_name` / `tm_number` are labelled **CCM** everywhere, because that is how Bayer addresses the sales team —
  the data and the field names (`m.tm`, `fTm`) are unchanged.
- **No deployed / in transit / pending anywhere** — by request it just says machines (`handover_status` is "0" on every row),
  so Breakdown counts all machines, not deployed ones as on the team logins.
- Checked 2026-11-05 at 1280 / 375 / 320 (no sideways scroll): 74 machines, 46 ran, 25 breakdown, 653 ac on 4 Nov,
  2,157 ac 1–4 Nov — the same as a direct count from the sheet.
- **Another partner** = a new folder copied from `bayer/` with its own hash and `SKEY`, plus one handoff row.

## Insights (the cross-tab summary)
`insights` is the only view that reads all three tabs at once. **Admin-only** (in `roleHidesView`, like
Cumulative / Products / Leaders); it leads the rail's Season group (see Dashboard plan) and first in the phone's bottom bar for those who
have it. Chromeless (no filter bar, no KPI strip) and filter-free by design; the state league table is its only
navigation (`data-act="insdrill"` → that state's map).

Each tab answers exactly one question and is used for nothing else: **snake** → ahead or behind (vs the two
prior seasons); **Sheet1** → is the fleet working (deployed / ran / broken down / never sprayed, pinned to
*yesterday* since the page has no Today toggle); **Product data** → what is sprayed and whose brand it is.

- **Season cursor — the page always reads through YESTERDAY.** `insAnchor()` drops today (and anything dated
  beyond it) by the **calendar**, comparing each logged offset against `snakeTodayOff()`. This is deliberately not
  a magnitude test: the sheet writes the current day's row as the day runs, so a "is it big enough to be real"
  rule releases today around midday and then compares a half-finished day against a full day a year ago —
  a shortfall that appears every afternoon and vanishes overnight. A median-vs-prior-7-days test survives only as
  a **backstop for a half-written yesterday** (an overnight batch that didn't finish), stepping back one more day.
- **Gap trend beats gap size.** The five-week strip (`season.hist`) is the point of the page: it shows whether a
  shortfall is opening or closing, which a single "−13%" cannot.
- **"What changed" (`insSignals`) is the one part that recomposes daily.** Everything else is a fixed spine —
  same cards, same order, new numbers — because comparison needs consistency. This strip is detector-driven, and
  renders as **TWO labelled groups with separate budgets**, not one ranked list. Splitting them is what let the
  visible count go 5 → 10 without the card getting harder to read: the peer rows are a list you work down and the
  trend rows are a list you read, and interleaving them made both slower to scan than either alone.
  **Family B → "Clusters and area managers"** (Sheet1, across PEERS, no history needed) — never-sprayed clusters,
  idle-despite-a-season-record, and AM chronic underperformance, each compared against *its own state's* peers.
  6 visible, pool of 14. **Family A → "States, against last season"** (snake, across TIME) — inflection,
  streak, crossover/projection vs last season's full year, peak day, fleet week-over-week, productivity per
  working machine, stall. 4 visible, pool of 10. Plus the **trust check**, rendered as a banner above both
  because it is about the page rather than the programme: a >10% divergence between snake's daily acres and
  Sheet1's yesterday means every other number here is suspect. It only runs when the anchor IS yesterday.
- **Peer grain is CLUSTER, not territory, and every peer row names its owner.** A territory has no owner column
  on the sheet; a cluster does (`co`/`coMob`, and `am`/`amNum` for the AM rows — both 100% filled on live data).
  A row nobody can be attributed to is a row nobody can act on. Cluster→officer is not 1:1 (a third of clusters
  log more than one), so rows name the **dominant** officer via `domStr` rather than asserting a mapping the
  sheet doesn't guarantee. The owner is **data, never an instruction** — the page names the person and the
  number and stops there; deciding to ring them is the reader's job. When a row's title already contains the
  owner's name (every AM row does), the line drops the name and shows role + number, or it stutters.
- **The machine sheet's ping columns are DELIBERATELY unused by Insights.** `pinged` is populated (874 of 1,193
  deployed) and does discriminate, and an earlier build used it for two detectors and a fifth idle bucket. It was
  removed by request: connectivity is a different subject from field performance, and mixing "this machine did
  not report to the network" into a page about how much ground is being covered made it answer two questions at
  once. Do not reintroduce it without that call being revisited.
- Three guards stop the strip becoming horoscope: absolute **floors** (a state going 2→6 machines is a 150%
  swing and pure noise), **magnitude weighting** by share of national acres, and **stateless novelty** — nothing
  is remembered between visits, so "new" is derived from the data itself (transitions and milestone-length
  streaks score full; a condition that has merely been true a while is damped to 45%).
- **The budget is driven by SCOPE DEPTH, and widens as you cascade** (`insDepth` → `INS_DEPTH[0..3]`: All India /
  one state / one area manager / one cluster officer). A constant budget was wrong at both ends: at All India the
  candidate pool is every cluster in seven states, so a cap of six discarded real findings, while filtered to one
  officer the pool is a handful of machines and the cap never bound at all — it did all its work at the top and
  none at the bottom, which is backwards from how the page is read. A leader opening All India wants the few
  things that matter; somebody who has drilled into one officer is diagnosing and wants everything.
  Depth drives **three** things from one number, which is why it is one number and not three settings: how many
  rows show, what the denominator is, and which detectors are eligible. Measured live: 3 rows at All India,
  4 at one state, up to 8 at an area manager, up to 12 at an officer.
- **The peer set is a PARAMETER, not a constant** (`insPeerScan({units, peer, peerName, det, …})`). At depth 0–1 a
  cluster is judged against its state; at depth 2 against **the rest of that area manager's own clusters**, because
  "worse than Madhya Pradesh" tells you nothing actionable once you have already picked the manager. At depth 3
  there is no peer left — an officer holds roughly one cluster — so the officer's own fleet becomes the unit and is
  judged against its state. Row count then grows because more DETECTORS fire on the same unit, not because more
  entities appear, which is what keeps the deepest view readable.
- **Seven detectors, and only two of them are daily** (`INS_DET`): never-sprayed (season), gone-quiet-this-month
  (month), idle-with-a-season-record (yesterday), nobody-assigned-to-drive (state), breakdowns-concentrated
  (state), acres-per-machine-vs-peers (season), output-concentrated-in-one-sub-unit (season). **Every row names its
  own window in its own sentence**, and the card is titled "What stands out here" rather than anything with
  "yesterday" in it — a daily title over a monthly row invites the reader to take a month figure for a day figure.
  Sheet1 carries exactly ONE trustworthy daily column (`acresY`), so a card that only asked about yesterday could
  never say more than ran/didn't-run; the useful signals are month- and season-grain.
- **The per-state cap is applied TWICE at different strengths, and it is the cap that matters.** Every cluster is
  its own scope, so a per-*scope* cap does nothing to stop one state filling the card — measured live, it let
  Madhya Pradesh take 4 of 6 rows. The pool allows **three** rows per state (a state genuinely can have three
  clusters in trouble, and hiding the third is the silent floor this page exists to avoid); the visible slice
  allows **two**, so the card above the fold spreads across the country. `peerTop` is a subsequence of `peer` in
  the same order, so expanding inserts rows between the ones already on screen instead of reshuffling them.
- **Four MODES, one page (`state.insMode`).** *Season* — the trend, and what to correct over weeks. *Month* — one
  completed calendar month for the monthly review. *Week* — one completed Sat–Fri week for the weekly review.
  *Yesterday* — what broke, and who to ring this morning. Same spine,
  same scope picker, four horizons. Season and Yesterday are not one list re-sorted: on live data the chronic
  territories and the acute ones overlap by **zero** (Harda has 6,359 season acres and did nothing yesterday — a
  call; Morbi has never sprayed — a season problem). Yesterday is **detector-led with no leaderboards on purpose**
  — the separate `recap` view is the descriptive roster, and duplicating it would put two competing Yesterday
  screens in the nav.
- **Week mode is state-grain ONLY, and says so on the page.** The cumulative tab is the only source with daily
  history, so what a territory or AM did *during* a past week is unrecoverable — the machine sheet is overwritten
  daily. Per-territory weekly detail needs a weekly snapshot of its cumulative column, which does not exist yet.
  The programme's week runs **Saturday → Friday**, not ISO Mon–Sun; `INS_WEEK_END_DOW` is the single source of
  that — window, day-column order and every piece of copy derive from it, so moving the week is a one-line change.
  Boundaries are real calendar weeks computed from the date then mapped onto the fiscal axis (`insWeekWindow`); a
  week straddling 31 March is skipped, not clipped. Year-over-year on the same fiscal offsets is sound even though
  an offset falls on a different weekday each year — any 7-day window holds all seven weekdays exactly once, so
  weekday rhythm cancels out of the sum.
- **Month mode is Week's spine one horizon up, and COMPLETE MONTHS ONLY.** The month that just ended is the newest
  on offer; the running month never appears, for the same reason the page anchors to yesterday — a part-month
  against a whole month a year ago invents a shortfall that closes itself on the 1st. Unlike a Sat–Fri week a
  calendar month can never *straddle* 31 March, so no month is ever skipped; but a month earlier than April
  belongs to the **previous season's column**, and reading it off the current one would return zero rather than
  an error. So `insMonthWindow` returns null before 1 April, the ‹ button disables there, and the line says
  "the season starts in April". Cards: summary, where-the-month-left-the-season, day by day, how-the-month-built-up,
  states, products, segments, focus-product trend — every one exportable to PNG (`mo-*` ids → `buildMonthExport`).
  State-grain only, same as Week and for the same reason.
- **The month's shape is TWO charts, and they answer different questions.** *Day by day* is a line over ~30 points
  — the month's arc, where it climbed and where it crossed last season — drawn without point markers, which merge
  into a rope at that density. *How the month built up* is paired bars over **blocks of dates from the 1st**
  (1–7, 8–14, 15–21, 22–28, then the tail). Deliberately NOT the programme's Sat–Fri week: those do not tile a
  calendar month, so the ends would be part-weeks wearing a week's name, and Week mode already owns that word.
  Fixed date blocks also compare cleanly year over year — the same dates on both sides — and the short tail block
  is labelled with its own day count so a shorter bar is not read as a collapse.
- **Month's products come FIRST from the MONTHLY tab (gid `395473267`, `MON`) — added 2026-09-15.** The programme
  pastes each closed month's full product mix into ONE tab ("Aug Product data") and overwrites it with the next
  month. `insMonthSrc(M)` picks the source ONCE — monthly tab → pasted weekly tab (if it happens to be the month) →
  day-level tab — so products, segments, the loading state and the PNG can never disagree. The `mon` path uses the
  same contract and wording as the `wkp` one below (full mix, whole month, vs-previous-month dropped).
  · **The month is read from the TAB'S NAME** (`monNameMonth`: "Aug Product data" → the latest August that has
    begun; a 4-digit year in the name wins). Nothing else can date it — the day-level feed never spans a whole past
    month, so the weekly paste's fingerprint trick does not work here. **There is deliberately no pinned fallback**:
    a constant month goes stale the day the tab is overwritten.
  · **`monCheck` tests the name against the dated feed** on whatever days of that month it still holds: equal
    per-brand sums if it spans the whole month; if only part, no brand may hold FEWER acres than the feed has on
    those days alone. A tab that contradicts is **refused, and the card says so** rather than skipping silently.
    Live on August: 11 of 31 days in the feed, 7 shared brands, `consistent`. The card names which of
    match / consistent / unchecked applied (`monSourceNote`).
  · **THE TAB MUST BE RENAMED WITH EVERY PASTE.** September pasted under "Aug Product data" is exactly what
    `monCheck` exists to catch, and it can only catch it while the feed still overlaps August.
  · Every load logs `[MP-Ops] monthly product tab → {tab, month, check, rows, acres, blocks}`. On the day-level path
    the card also says which month the monthly tab currently holds, so a reader on July knows where August's mix is.
  · August on screen: 100,696 ac, **62% of the 163,502 ac the fleet sprayed** (the July paste was 57%). The 80 ac
    of Andaman / Karnataka / AP rows drop as `OT`, same as every product tab.
- **Month's product cards read the PASTED tab where it is the selected month, and the day-level tab otherwise.**
  `insMonthProducts` / `insMonthSegments` both branch on `wkpIsPeriod(M.d0,M.d1)` and carry the choice through to
  the render and the PNG as `MP.src` (`'wkp'` | `'tx'`). Where the paste applies it is not a close call — for July
  2026 that is **115 products / 56,109 ac / 57% of the month's fleet acres against the day-level tab's 8 focus
  brands** — but it buys that reach by having no dates and no month beside it, so on that path the
  **vs-previous-month column is dropped** (same rule as below: absent reads as a missing dimension, blank reads as
  missing data) and the card says the tab holds one pasted period. Segments on that path have no portfolio column
  of their own, so they are **joined from the summary tab** exactly as Week's were; whatever that tab has never
  heard of lands in Other, which on the July paste is real weight rather than a rounding — `IRIS` alone is 5,370 ac
  of it — so the card names the join on its face. Everything below still governs the day-level path.
- **Month's product cards ADAPT to how much of the month the feed covers, and say which.** With a complete month
  (the normal case while the day-level tab reaches back far enough — see the rolling-window note above) the card reads as you'd expect: brands, share of the
  fleet's acres, vs the previous month. When the feed covers only part of the month it switches: the share is taken
  against the fleet's acres **on the covered days** (`MP.fleetOnDays`), never the whole month — a partial numerator
  over a whole-month denominator is not a coverage figure but an understatement dressed as one, and on a truncated
  July fetch that was the difference between a true 19% and a false 9%. In that mode the heading names the covered
  days, the trend chart is **clipped to them** rather than drawing flat weeks of zeroes (no-record and
  sprayed-nothing are different claims), and the vs-previous-month column is **dropped, not blanked**, where the
  previous month has no records at all — a column of dashes reads as "no change". This path is not decoration: a
  gviz export CAN come back short (see the open item), and it is what keeps a half-fetched tab from quietly
  understating coverage. Every caveat travels onto the PNG, because a slide is read apart from the page.
- **A brand with a negligible base shows its base, not a percentage.** Month prints each brand against the previous
  month, and a brand going 20 → 5,553 ac yields "+27,663%", which is true and unreadable. Where the previous month
  is under 5% of this month's figure the cell shows `from 20 ac` instead — the same "every row carries a magnitude"
  rule the detector strip follows, and the same reason the detectors have absolute floors.
- **Week mode reports the season gap in BOTH units, always.** The percentage gap can narrow while the acre gap
  widens — it did in the week of 20 Jul (−19.3% → −16.9%, but 30,347 → 32,047 ac) — because the base grew faster
  than the shortfall. A slide saying only "we closed the gap" is the kind of half-true that gets caught in the
  room, so the card shows both and explains the divergence in words.
- **Visual spec for the Insights rows and marks** — these are the data-viz house rules, not decoration, and each
  one is doing a job:
  · **Direction rides a GLYPH as well as a colour** (`toneMark`: ▲ improving / ▼ needs attention / ● watch, in a
    soft-tinted 15px badge). A bare coloured dot is precisely the encoding a red-green reader cannot resolve, and
    these rows turn on that distinction — a lead growing against a gap widening.
  · **Every "n of N" row carries a 4px meter** (`meter`) in the row's own tone, track one step off the surface,
    rounded end, no border. It restates nothing — it gives a sentence a size you can see before you read it.
    A stroke around a mark would add ink that is not data; the fill and the gap do the separating.
  · **The stacked idle bar separates its segments with a 2px SURFACE gap**, not a border, is capped at 24px, has
    rounded outer ends, and prints an in-segment percentage only where the text actually fits (≥8% of the width).
    A clipped "1…" is worse than no label, and the legend below carries every value regardless.
  · **Cards are a hairline plus a 1px shadow**, with an optional 3px left accent (`card(inner, accent)`) where a
    card's state should be legible before it is read — the hero takes green when ahead and red when behind, and
    Yesterday's stat band takes its colour from the share of the fleet that worked. Weight added to a border is
    ink competing with the data; the shadow separates a dozen stacked cards without it.
  · **Text never wears the data colour.** Values and labels stay in the ink tokens; identity comes from the
    coloured mark beside them.
- **Copy rule for the whole Insights page: describe, never instruct.** The page is read by whoever opens it, not
  narrated to a presenter — so "the season so far", not "what to correct over the coming weeks"; "both measures
  moved", not "worth saying both ways in the review". Card headings are noun phrases naming what the card shows.
  Naming the accountable person does **not** break this rule; telling the reader to call them would.
- **Five more copy rules, added in the readability pass — the whole page was rewritten against them.**
  · **One frame per row.** The title states the finding in words; the detail gives the evidence and the owner.
    Neither restates the other in different units. The old rows failed this ("the gap stopped widening last week"
    followed by the same fact as three percentages) and needed two readings each.
  · **Every row carries a magnitude** — acres or machines. "Covering less ground" without a size is unreadable,
    and the reader cannot tell a 200-acre problem from a 20,000-acre one.
  · **No arrows-as-charts.** `−13.2% → −11.8% → −10.4%` is a chart written as text. Say it in a sentence.
  · **No defensive footnotes.** "A season total, not a quiet day" answers an objection nobody has raised yet.
  · **Plain words over house jargon** — "machines worked", not "util %"; "acres each", not "ac/run"; "no driver
    assigned", not "no operator mapped". Every label should read the way the team says it aloud.
- **Sign words flip with the sign.** A scope that is ahead is never described with "gap" or "acres behind":
  `POS.ac*` is (last season − this season), so a negative value means ahead, and the noun (`lead`/`gap`), the
  label (`acres ahead`/`acres behind`) and the verb (`grew`/`shrank` vs `narrowed`/`widened`) all switch on it.
  Cells show magnitudes, so the delta under them is the change in that magnitude, not the raw signed difference.
- **Week mode metrics were chosen so the headline decomposes.** The week's acres = (machines that ran) ×
  (ground each covered), so the stat band carries acres/day, the **highest single-day machine count** of the week,
  and **acres per running machine**. A "days with acres" count was removed: at national scope it can only ever
  read 7/7, so it asserted the obvious instead of informing. Sub-labels avoid internal jargon such as
  "machine-days" — they read the way the team says the number aloud.
- **A brand's category is decided ONCE for the brand, not per row (`buildBrandPort` / `BRAND_PORT`).** The sheet
  fills `portfolio` per row, so the same brand is named on one row and blank on the next — measured 2026-08-07,
  9,161 ac blank on the summary tab and 6,493 ac on the day-level tab, of which **IRIS alone was 13,217 ac that
  both tabs call Herbicide on their other rows**. It was all landing in Unclassified → Other. So every named row
  a brand holds on either dated tab votes, the brand's category is applied to its blank rows, and Unclassified
  falls 7.8% → 0.3% of the summary tab. Three invariants hold it up: **the sheet's own value always wins where it
  exists** (this only ever fills a blank); **most acres wins** on a brand with two named categories, with a
  console warning, because gviz row order is not meaningful and first-row-wins would flip between refreshes (zero
  such brands live today); and **`port0` holds the sheet's value and is never written to**, so re-running cannot
  feed a filled row back in as evidence. `PROD_OVERRIDE` is the last resort for a brand blank on *every* row of
  both tabs — five entries, supplied by the programme, each one a standing request to fix the sheet.
  (`IMIDAGOLD PLUS` was a sixth, as Insecticide, until 2026-09-15, when the programme re-classed it as **Other** —
  said by deleting its line, since Other is where anything uncategorised already lands. 307 ac on the August tab.)
  This also killed a real bug: `wkpSegments` used to build its own map **first-row-wins**, so a brand whose first
  summary row was blank mapped to Other however many later rows named it — 5,510 ac of IRIS on the July paste.
  The paste's match rate went 90% → 99%.
- **Product segments by state** joins the weekly sheet to `BRAND_PORT` (~99% of acres match). Herbicide / Insecticide / Fungicide are named and **everything else falls into Other** — soil & seed
  health, unclassified, bio solution, or a product with no portfolio on record. Nothing is dropped from the base,
  which is the point: an earlier build excluded those categories and the card then showed 23,337 ac beside the
  products table's 24,284, two totals disagreeing on one screen with no footnote to explain it (the footnote had
  been removed by request). Both product cards are also restricted to the seven dashboard states, so they now
  report an identical total. Keep it that way — if a category is ever excluded again, the two totals must still
  reconcile or the card has to say why. Each state carries its top three **products AND crops** as labelled sub-lines under the
  name — which also fixes the dead space that a wide label column with short content used to leave before the
  bars. Where a label column can't be filled (the products table), the BAR takes the slack instead:
  `minmax(150px,300px) minmax(0,1fr)` rather than a greedy `fr` on the name.
- **Every Week- and Month-mode card exports to PNG, REDRAWN for a slide** (`buildWeekExport` / `buildMonthExport`
  → `downloadCard`, which dispatches on the `mo-` id prefix). The export
  does NOT serialise the DOM. A slide is not a dashboard: on screen the cards are deliberately quiet — hairline
  rules, small grey labels, columns sized for a filter bar — which washes out on a projector. So each card is
  redrawn as a standalone SVG **from the same aggregates**, with heavier type, stronger contrast, and every
  column measured to its content (`exW`) so there is no dead space between a label and its number. Numbers are
  right-aligned monospace; headers bold and uppercase; slack goes to the label column, never between figures.
  Primitives: `exHeader` / `exStats` / `exTable` / `exLegend` / `exWrap`, canvas `EX.W` wide, rasterised at 2×.
  Charts pass `exp=true` to their builders, which scales type and stroke widths and returns `{inner,vbW,vbH}` —
  and the export container must use the chart's OWN aspect (`cw*vbH/vbW`) or `preserveAspectRatio` letterboxes it.
  Exports recompute their data, so an image can never disagree with the page — and an exported table must carry
  the SAME sub-lines as the screen (`exTable` takes `sub` and `sub2`; the segments export shows Products AND
  Crops per state, not a truncated footnote).
- **Week mode carries TWO product cards, from two different sources.**
  *Products this week* ← `WKP` (gid 1973671649), a **hand-built tab covering ONE period**, which the tab now
  establishes for itself on every load (`wkpPeriod` — see the open item; it is no longer a constant in the source).
  **Week ALWAYS renders it, whatever week is on screen** (changed by request 2026-08-24): this is the programme's
  standing source for per-product detail, and the old rule — render only for a window of the same LENGTH within
  `WKP_SLACK_DAYS`, otherwise print a message saying what the tab covers — cost the review its whole product mix
  the moment a paste stopped being exactly seven days. The 15–22 Aug paste is exactly that case: the Sat–Fri
  review week **plus the following Saturday, eight days**, which the equal-length gate refused outright.
  **Showing it always is only honest because nothing is relabelled**, and that machinery is unchanged. `wkpRel`
  is the never-refusing relation Week reads (`{shift,exact,fits}`); `wkpMatch` is the strict test and now has
  exactly one caller, Month. Any non-exact paste is **titled with the TAB'S own dates**, has its share taken
  against the fleet's acres on **those** days (`wkpFleetAcres`, not the review week's total — dividing across two
  windows prints a number that is nobody's), and carries `wkpShiftNote` on its face, on screen **and** in the PNG.
  That note has two forms and picking the right one matters: a **same-length offset** (`fits`) is stated as an
  offset — "these acres run one day later" — while **differing spans** print both windows in full with their day
  counts, because "shifted by n days" is not a true description of eight days against seven.
  **Month keeps the strict gate, and the asymmetry is the design.** A week card can print the tab's own dates over
  its own denominator and be completely true; a month card carries a whole-month denominator and a
  vs-previous-month column that a shorter paste cannot fill. On the current six-day paste `wkpIsPeriod` is false
  for every month, so Month sits on the day-level tab and says so — verified on screen.
  **The slack (2 days) still exists** because the programme's review week is Sat–Fri and the paste is hand-pulled;
  it is now only load-bearing for Month, where the equal-length test is what stops a pasted week satisfying a
  month window or the reverse.
  Live on the 31 Aug – 5 Sep paste, against a review week of 29 Aug – 4 Sep (six days against seven, so the
  differing-spans form of the note): **82 products, 11,937 ac, 54% of the 21,910 ac the fleet sprayed over those
  six days**, and the segments card reports the same 11,937 — the two-totals-must-reconcile rule still holds.
  Both cards also carry `wkpSourceNote` under the shift note, on screen and in the PNG: it names the tab as the
  workbook currently calls it, the days the card counted, and **how those days were established**. It is there
  because the two can disagree — the live tab is named "Aug 31-Sep 4" over acres that run to the 5th — and because
  a paste dated by the weaker sources must not look identical to one identified from the acres.
  **`wkpMatch` compares MIDNIGHT-ANCHORED dates.** A review window is built from `new Date()` and carries the
  current time of day, so comparing the raw instants rounds a genuine one-day offset to zero — which is precisely
  the silent relabelling the gate exists to prevent. Caught by the node harness, never on screen.
  The week-day-by-day chart is a LINE chart, not paired bars: the week's shape — where it climbed, where it
  broke, where it crossed last season — is what the review discusses, and two bars per day fragments exactly that.
  *Focus product trend* ← `TX` (gid 718502150), the day-level tab: eight focus brands over whatever window that
  tab currently holds (a rolling ~17 days as of 2026-09-06 — see the open item), the only
  product source with a date and therefore the only one that can show daily movement. Shared with Month — see the
  `prodTrendCard` note.
- **The trend COMBINES two products into one line, by design, and this was RE-CONFIRMED 2026-08-06.** UPL and SWAL
  each sell an equivalent of the same product (Iris ↔ Patela), so "is this family growing across India?" is only
  answerable when the pair is summed — two separate lines answer a different, weaker question. Both slots
  (`state.insPa` / `insPb`) are user-chosen and either may be cleared. Daily product acres are very spiky, so the
  chart draws a 7-day rolling mean over the raw daily line. (IRIS is now in the day-level tab, so the Iris ↔ Patela
  pair charts — see the open item.)
- **The trend card is ONE builder (`prodTrendCard`) shared by Week and Month, and the chart MARKS the period rather
  than clipping to it.** Both facts are load-bearing:
  · Two separate copies had already drifted into opposite bugs. Week drew the whole feed with **nothing marking the
    week under review** — a weekly review showing ten weeks and naming none — and its stat band read "last 7 days"
    meaning the last seven days *on the sheet*, so a review of a week three weeks back carried a headline figure
    about a different week. Month had the mirror-image fault: it clipped the series to its month, which scoped the
    chart correctly and **destroyed the only thing the card is for**, since a direction cannot be read off a window
    with no run-up to it.
  · So the line always spans the whole feed, the period is a **shaded, named band** (`T.win`), and the stat band
    reports that period against the same-length stretch immediately before it. `insProdTrend(A, win)` takes
    `{from,to,name}`; the band is clamped to the feed (`winPartial` when the feed is short of it), and the prior
    stretch is reported **only when the feed reaches back far enough** — a "previous month" computed over the four
    days the feed happens to hold is not a previous month, so it reads "—" with the reason instead.
  · The picker's options are never windowed: the brand list must not change shape as you step between periods, or
    the selection would drop out from under the reader.
- **What was removed from that chart, and why it must not come back.** The shaded area sat under the **7-day
  average**, so the filled mass was the integral of a smoothing — it read as volume while representing no real
  quantity. It is gone, and the only fill on the chart is now the period band, so a fill here always means "the
  period" and never "the data". The two lines are also separated by weight *and* tone (grey daily, orange average)
  rather than by opacity in one hue, and the key is a real legend instead of a sentence above the chart — a key
  printed as prose makes the reader hold it in memory while looking somewhere else.
- **Both line charts label the last date only when it clears the previous tick** (`showLast`). Forcing it produced
  overprinted axis text (`4 A6gAug`) on the exports, which is worse than dropping the label.
- **Yesterday imputes NO expected value to anybody — it is an account, not a grade.** An earlier build scored each
  territory against "expected acres = the state's acres yesterday × the territory's share of the season". That was
  removed and must not come back: it assumes a territory's share of one day matches its share of a whole season,
  which is false for any territory whose crop calendar differs from its state's average, and it renders a loose
  assumption as a precise number — the combination that earns "says who?". Every figure on the page is now a
  **count from a column**: "24 of Hanumangarh's 43 machines have an operator, have sprayed this season, and did
  not run" is unarguable in a way that "195 ac short" never was.
- **`insDayAgg` decomposes idleness into four mutually exclusive, observed buckets** that sum exactly to the idle
  count: flagged breakdown → nobody assigned to drive it → never sprayed this season → **no reason on the sheet**.
  First match wins. The last bucket is the interesting one — machines with a driver and a season record that
  simply did not run — and the card states the acres they have already covered, so its size is legible.
- **Yesterday's idle roll-ups are CLUSTER and AREA MANAGER, never territory** — same owner argument as the
  season strip. Rain is looked up on the cluster's dominant *territory*, because the weather feed is keyed by
  district and knows nothing about clusters. The "how the day was spread" card stays on territory on purpose:
  it is about how widely the day reached across the country, and territory is the geography people picture when
  they ask that.
- **The one surviving comparison is the 14-day norm**, and only because it is a different kind of claim: the same
  series against **its own recent past** (snake tab, real daily history), not a cross-sectional guess about how
  one territory ought to behave. Rain is an **annotation only** — never a scoring weight, since a count needs no
  re-weighting to stay true. Clusters rank by machine count, with the idle machines' season acres as magnitude.
- **CAVEAT — the breakdown flag's behaviour CHANGED, so re-measure before writing copy about it.** The earlier
  reading (90 flagged, all 90 also logged acres, none of the idle ones flagged) no longer holds. Re-measured
  2026-08-03 on 1,193 deployed rows: **124 flagged, 83 of them idle, 41 of them worked.** That is much closer to
  a present-state field, and the `broken` bucket is now materially populated (91 at national scope) rather than
  empty. Do not assert either reading without checking the live sheet first.
- **Yesterday runs the detector engine too** (`insDaySignals`), which it previously did not — `insSignals` only
  ever ran in the Season branch, so cascading into an area manager dropped the reader out of the detector layer
  entirely and left ran-yesterday as the only thing on screen. Both modes now call the same scan.
- **Yesterday carries AM and cluster-officer filters; the other two modes cannot.** Sheet1 is the only tab with
  either dimension — the cumulative tab is state-grain and the product tab has no people in it — so Season and
  Week could not honour a selection even in principle. Leaving the mode CLEARS `insAm`/`insCo` rather than
  keeping a filter that is set but has no control and no effect. Both are page-local like `insSt`, the officer
  list cascades off the chosen AM so the pair can never select nothing, and changing the AM drops the officer.
- **Filtering below state WITHDRAWS the two figures that come from other tabs.** The 14-day norm (cumulative) and
  product-attributed acres (product tab) both stop at state, so they are removed from the stat band the moment
  an AM or officer is chosen, with one line saying why. A tile reading "−6% against a normal day" beside one
  manager's counts is read as that manager's number however the sub-label is worded, and there is no norm for
  one manager to read it as. Scaling the state's norm by the manager's share of the season would be exactly the
  counterfactual this page removed once already. The "how the day was spread" card goes too — it asks whether the
  work reached across the country, which means nothing for one person holding two territories, and it would
  otherwise print "100% of the day came from just 3 territories" beside a total of two. Everything that remains
  is a count over the narrowed rows, and therefore exactly as true as it was for the whole country.

- **Two levels: All India and one state — never territory.** The snake tab has a full per-state series, so a state
  view carries the *same seven cards* at the same richness. Territory is where that collapses (no sub-state history,
  and the product tab has no territory column), which is exactly where the level stops.
- **Scope is PAGE-LOCAL (`state.insSt`), like `snState`/`pmState`.** Nothing this page does may move `state.st`,
  the machine filter bar, or any other view — that isolation is a deliberate constraint, not an accident. The
  gate's state LOCK still overrides `insSt`, so a state-restricted login can never widen its scope through the
  picker, and the picker is only rendered when `gateCanSwitchStates()`.
- **The league drops a level with the scope.** All-India → states, carrying **Util % and Ac/run** (connector #24:
  a shortfall decomposes into fleet × utilisation × productivity, which is what separates "Gujarat has no machines"
  from "Gujarat's machines are idle"). Scoped → **territories**, Sheet1-only: the season, vs-LY and branded columns
  are *absent rather than blank*, because the dimension is missing, not the data. Territories below
  `INS_TERR_MIN` deployed machines are dropped and the count is **stated in the UI** — a silent floor hides real
  problems. `insJunkTerr` filters the ~50 placeholder territory rows (`0`, `Not in Plan`, …).
- **Windows are named in the copy on purpose.** The hero reports the gap over four weeks; the inflection detector
  reports the same quantity over one. Both can be true and opposite ("across four weeks the gap has widened" +
  "the gap stopped widening last week"). Naming both windows is all that stops adjacent cards reading as a
  contradiction — do not drop those phrases when editing copy.
- **`M_VIEWS` position 5 is deliberate** — see the comment there. Insights leads the desktop rail's Season group but stays off the
  phone's 4-slot primary bar, because adding a twelfth view to it would displace Weather for admins.
- **Three acre totals, deliberately reconciled on-page.** Season-to-date (snake, the headline — the only
  year-comparable one) > Kharif achieved (Sheet1) > product-identified (~half the season). The footer card says
  why they differ. Product **coverage %** is withheld under an org-scoped login: the branded numerator would be
  one company's against an all-company season denominator.

## Weather (live)
Rainfall + spray window come from **Open-Meteo** (Asia/Kolkata, `past_days=1&forecast_days=4`),
fetched once after the CSV lands. `WX` is keyed **`"ST|territory"`** — state-qualified, because one
fetch covers every state in the sheet and district names are not globally unique. Value shape is
`{ days:[{rain,tmax,tmin,wind,code}] }` with **index 0 = yesterday**, 1 = today, 2–4 = next three.
A blank territory is that state's **statewide** point (mobile banner / national choropleth);
state `IN` + blank is the all-India point. `rainOf(terr,di,st)` / `weather(terr,st)` — always pass
`st` (take it off the row); the no-`st` fallbacks only guess when a name is unique across states.

**The Wettest list ranks only territories with a REAL weather point while the feed is live.** A territory with no
centroid (a sheet-side name such as Wheat's "Shimla") falls back to simulated rain, which once topped the list at
1.8 mm (2026-10-26). **On the national weather map a state is labelled with its own name**; it used to print the
first machine's territory ("Jind" for Haryana), on Kharif too.

Centroids come from `WX_GEO` (`buildWxGeo`), which merges **every** state's `COORDS` via
`GEO_LOADERS`/`GEO_CACHE`. This is deliberately independent of `COORDS`/`coordsOf`, which only ever
hold the *active* state's districts — reading those at fetch time silently dropped every non-MP
territory and fell back to `mockRainOf`, presenting simulated rain as live. The fetch is
state-complete, so changing `state.st` needs no re-fetch. Territories with no centroid (sheet-side
junk names) still fall back to the mock; the load logs how many.

## Local preview
Serve the folder over http (ES-module imports need a server, not file://), e.g.
`python3 -m http.server` then open the folder, or use the Launch preview.

## Tokens (locked — match the design)
Brand UPL `#F5821F`/`#D96A12`, SWAL `#1FAE43`/`#159234`. Health Active `#15A24A`,
Idle `#E0A008`, Breakdown `#DC3A2B`. Fonts: Noto Sans (UI) + IBM Plex Mono (numbers/
IDs/phones/coords). Full token list in the handoff README.
