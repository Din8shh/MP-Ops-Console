import pandas as pd, json, sys
src, out = sys.argv[1], sys.argv[2]
r=pd.read_excel(src,sheet_name='Raw data',usecols=range(9))
r['d']=pd.to_datetime(r.selected_date).dt.strftime('%Y-%m-%d')
r['st']=r.ops_state.map({'Haryana':'HR','Punjab':'PB'})
assert r.st.notna().all()
days=sorted(r.d.unique())
seg={}
for (p,s),g in r.groupby(['project','st']):
    byd=g.groupby('d')
    iot=byd.IOT_acres.sum().reindex(days,fill_value=0)
    rep=byd.acres_reported.sum().reindex(days,fill_value=0)
    ran=byd.IOT_acres.apply(lambda x:int((x>0).sum())).reindex(days,fill_value=0)
    tot=g.groupby('machine_number').IOT_acres.sum()
    # ranTo[i] = machines that had run (IoT acres > 0) on or before day i; mRan = machines that ran in each month
    first=g[g.IOT_acres>0].groupby('machine_number').d.min()
    ranTo=[int((first<=d).sum()) for d in days]
    act=g[g.IOT_acres>0]
    mRan={m:int(act[act.d.str[5:7]==m].machine_number.nunique()) for m in ['10','11','12']}
    # The same machine counts on reported (booking) acres, for the simulator's IoT / Booking switch.
    rtot=g.groupby('machine_number').acres_reported.sum()
    rran=byd.acres_reported.apply(lambda x:int((x>0).sum())).reindex(days,fill_value=0)
    rfirst=g[g.acres_reported>0].groupby('machine_number').d.min()
    ract=g[g.acres_reported>0]
    seg[f'{p}|{s}']={'mc':int(g.machine_number.nunique()),'ranEver':int((tot>0).sum()),
      'iot':[round(float(v),1) for v in iot],'rep':[round(float(v),1) for v in rep],'ran':[int(v) for v in ran],
      'ranTo':ranTo,'mRan':mRan,
      'repRanEver':int((rtot>0).sum()),'repRan':[int(v) for v in rran],'repRanTo':[int((rfirst<=d).sum()) for d in days],
      'repMRan':{m:int(ract[ract.d.str[5:7]==m].machine_number.nunique()) for m in ['10','11','12']}}
# Per machine, which days it ran (IoT / reported acres > 0), so the page can count DISTINCT machines that ran inside
# any date range (the Dates filter). Packed as hex: character k holds days 4k..4k+3, bit j = day 4k+j.
def pack(sel):
    on=set(sel); out=''
    for k in range(0,len(days),4): out+='%x'%sum(1<<j for j in range(4) if k+j<len(days) and days[k+j] in on)
    return out
mcs=[]
for (m,p,s),g in r.groupby(['machine_number','project','st']):
    mcs.append([f'{p}|{s}',pack(g[g.IOT_acres>0].d),pack(g[g.acres_reported>0].d)])
tot_iot=round(float(r.IOT_acres.sum()),1)
hdr=f"""/* LAST RABI SEASON (2025-26), Wheat North — the Season simulator's yardstick (view `wsim`).
   Built from last_year_rabi_data.xlsx, tab "Raw data": one row per machine per day, 15 Oct – 31 Dec 2025,
   {r.machine_number.nunique()} machines x {len(days)} days = {len(r):,} rows. Acres are IoT acres (`IOT_acres`); reported acres
   (`acres_reported`, = booking acres) are the simulator's second measure; PI reported almost none of its acres. State is `ops_state`
   (the Rajasthan-registered machines worked in Punjab). Segment key = project|state, project Open (UPL + SWAL),
   Bayer or PI. Per day: iot = acres, ran = machines with IoT acres > 0. mc = machines on the sheet, ranEver =
   those with any IoT acres in the season; ranTo = machines that had run by each day; mRan = machines that ran
   in each month (10/11/12); mcs = [segment, IoT run days, reported run days] per machine, hex-packed; the rep* fields are the same counts on reported acres. Total IoT {tot_iot:,} ac. Static on purpose: the season is closed.
   Regenerate with the script in the PR, never by hand. */
"""
open(out,'w').write(hdr+'export const LY = '+json.dumps({'season':'2025-26','from':days[0],'to':days[-1],'days':days,'seg':seg,'mcs':mcs},separators=(',',':'))+';\n')
print(len(open(out).read()))
