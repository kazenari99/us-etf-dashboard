const state = { history: null, data: [], filtered: [], sortKey: 'score', sortDir: -1, selected: null, setup: 'all', group: 'all', query: '', mapView: 'rotation' };
try { if(localStorage.getItem('orbit-map-view')==='return') state.mapView='return'; } catch {}
const $ = (s) => document.querySelector(s);
const svgNS = 'http://www.w3.org/2000/svg';
const groupNames = { Broad:'宽基', Sector:'行业板块', Industry:'细分行业', Thematic:'主题', Resources:'资源股', Commodity:'商品与另类', RealAsset:'实物资产', Factor:'因子', Bond:'债券', International:'国际市场' };
const setupNames = { 'Momentum':'动量成立', 'Strong / wait pullback':'强势·等回踩', 'Pullback watch':'等待确认', 'Mixed':'条件不足', 'Avoid / broken':'趋势破坏' };
// Relative rotation vs SPY (our own formula; see scripts/momentum.py rotation()).
const quadNames = { Leading:'领先', Weakening:'转弱', Lagging:'落后', Improving:'改善', Benchmark:'基准' };
const quadClass = q => ({Leading:'q-lead',Weakening:'q-weak',Lagging:'q-lag',Improving:'q-imp'})[q]||'q-none';
const quadChip = q => q&&quadNames[q]?`<span class="quad-chip ${quadClass(q)}">${quadNames[q]}</span>`:'—';

// Chinese display labels describe each fund; not official legal names.
const etfNames = {
  "SPY": "标普500 ETF",
  "QQQ": "纳斯达克100 ETF",
  "DIA": "道琼斯工业平均 ETF",
  "IWM": "罗素2000 ETF",
  "MDY": "标普中型股400 ETF",
  "RSP": "标普500等权 ETF",
  "VTI": "美国全市场 ETF",
  "XLK": "科技精选行业 ETF",
  "XLC": "通信服务精选行业 ETF",
  "XLY": "可选消费精选行业 ETF",
  "XLI": "工业精选行业 ETF",
  "XLF": "金融精选行业 ETF",
  "XLE": "能源精选行业 ETF",
  "XLB": "材料精选行业 ETF",
  "XLP": "必需消费精选行业 ETF",
  "XLV": "医疗保健精选行业 ETF",
  "XLRE": "房地产精选行业 ETF",
  "XLU": "公用事业精选行业 ETF",
  "SMH": "VanEck 半导体 ETF",
  "SOXX": "iShares 半导体 ETF",
  "IGV": "北美科技软件 ETF",
  "CIBR": "First Trust 网络安全 ETF",
  "SKYY": "First Trust 云计算 ETF",
  "BOTZ": "全球机器人与人工智能 ETF",
  "ROBO": "全球机器人与自动化 ETF",
  "ARKK": "ARK 创新 ETF",
  "IBB": "iShares 生物科技 ETF",
  "XBI": "标普生物科技 ETF",
  "KRE": "标普区域银行 ETF",
  "KBE": "标普银行 ETF",
  "ITA": "美国航空航天与国防 ETF",
  "PPA": "Invesco 航空航天与国防 ETF",
  "XRT": "标普零售 ETF",
  "IYT": "美国运输业 ETF",
  "JETS": "全球航空业 ETF",
  "GLD": "SPDR 黄金信托",
  "SLV": "iShares 白银信托",
  "GDX": "VanEck 黄金矿业 ETF",
  "GDXJ": "VanEck 小型黄金矿业 ETF",
  "COPX": "全球铜矿 ETF",
  "URA": "全球铀产业 ETF",
  "TAN": "Invesco 太阳能 ETF",
  "ICLN": "全球清洁能源 ETF",
  "DBC": "Invesco 综合商品基金",
  "DBA": "Invesco 农产品基金",
  "USO": "美国石油基金",
  "UNG": "美国天然气基金",
  "MTUM": "美国股票动量因子 ETF",
  "QUAL": "美国股票质量因子 ETF",
  "USMV": "美国股票低波动 ETF",
  "VLUE": "美国股票价值因子 ETF",
  "VUG": "Vanguard 成长股 ETF",
  "VTV": "Vanguard 价值股 ETF",
  "IWF": "罗素1000成长股 ETF",
  "IWD": "罗素1000价值股 ETF",
  "TLT": "20年以上美国国债 ETF",
  "IEF": "7–10年美国国债 ETF",
  "SHY": "1–3年美国国债 ETF",
  "HYG": "美元高收益公司债 ETF",
  "LQD": "美元投资级公司债 ETF",
  "TIP": "美国通胀保值国债 ETF",
  "EFA": "发达市场（美加除外）ETF",
  "EEM": "新兴市场 ETF",
  "EWJ": "日本股票 ETF",
  "EWY": "韩国股票 ETF",
  "EWT": "台湾股票 ETF",
  "INDA": "印度股票 ETF",
  "MCHI": "中国股票 ETF",
  "FXI": "中国大型股 ETF",
  "VGK": "欧洲股票 ETF",
  "EWZ": "巴西股票 ETF",
  "FDN": "First Trust 道琼斯互联网 ETF",
  "IHI": "iShares 美国医疗器械 ETF",
  "ITB": "iShares 美国住宅建筑 ETF",
  "XOP": "标普油气开采与生产 ETF",
  "OIH": "VanEck 油服 ETF",
  "XME": "标普金属与采矿 ETF",
  "CPER": "美国铜指数基金",
  "IBIT": "iShares 比特币信托 ETF",
  "UUP": "Invesco 美元指数看涨基金",
  "SCHD": "Schwab 美国红利 ETF",
  "IWO": "罗素2000成长股 ETF",
  "IWN": "罗素2000价值股 ETF",
  "BIL": "1–3个月美国国库券 ETF",
  "AGG": "iShares 美国综合债券 ETF",
  "EMB": "美元新兴市场债 ETF",
  "EWG": "德国股票 ETF",
  "KWEB": "中国互联网 ETF"
};
const etfName = ticker => etfNames[ticker] || "名称待补充";

function parseCSV(text) {
  const rows=[]; let row=[], cell='', quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i], n=text[i+1];
    if(c==='"' && quoted && n==='"'){ cell+='"'; i++; }
    else if(c==='"'){ quoted=!quoted; }
    else if(c===',' && !quoted){ row.push(cell); cell=''; }
    else if((c==='\n'||c==='\r') && !quoted){ if(c==='\r'&&n==='\n') i++; row.push(cell); if(row.some(v=>v!=='')) rows.push(row); row=[]; cell=''; }
    else cell+=c;
  }
  if(cell||row.length){ row.push(cell); rows.push(row); }
  const headers=rows.shift();
  const numeric=new Set(['close','r20','r60','r120','rs20','rs60','rs120','atr14','atr_pct','vol20_ann','dist_ema_atr','from_high120','high20_prev','breakout_trigger','pullback_low','pullback_high','stop_ref','stop_pct','adtv20','score','ema20','sma50','sma120','mom12_1','score_risk','rank_risk','m13612w','rot_x','rot_y']);
  return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,numeric.has(h)?Number(r[i]):r[i]])));
}
const pct = v => `${v>=0?'+':''}${(v*100).toFixed(1)}%`;
const price = v => Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const cls = v => v>=0?'positive':'negative';
const statusClass = s => s==='Momentum'?'momentum':(s.includes('wait')||s==='Pullback watch')?'wait':s==='Mixed'?'mixed':'avoid';

function renderKPIs(){
  const d=state.data, n=d.length;
  const share=(label,k,foot='')=>({label,k,foot,w:n?k/n*100:0});
  const cells=[
    ...[20,60,120].map(p=>share(`${p}日上涨`,d.filter(x=>x[`r${p}`]>0).length)),
    share('多头排列',d.filter(x=>x.trend_aligned==='True').length,'Close > 20EMA > 50MA > 120MA')
  ];
  $('#kpiGrid').innerHTML=cells.map(c=>`<div class="readout-cell"${c.foot?` title="${c.foot}"`:''}><span class="readout-label">${c.label}</span><span class="readout-value">${c.k}<small>/${n}</small></span><span class="readout-bar"><i style="width:${c.w.toFixed(1)}%"></i></span></div>`).join('');
  const b20=d.filter(x=>x.r20>0).length/n, b120=d.filter(x=>x.r120>0).length/n;
  const ctx=state.history&&state.history.regime;
  let title=b120>.65&&b20<.4?'长趋势仍在，短线动量收缩':b20>.6?'短线动量扩散':'轮动为主';
  let copy=b120>.65&&b20<.4?'多数资产仍保留120日涨幅，但短线参与度不足，当前更像结构性轮动。':'不同周期宽度较为接近，趋势扩散相对均衡。';
  if(ctx){
    const up=ctx.spy_vs_sma200>0, wide=ctx.above_sma200/ctx.total;
    title=up&&wide>=.6?'趋势向上，参与面广':up?'大盘在长期均线上方，但参与面偏窄':wide<.4?'大盘跌破长期均线，防守为主':'多空分歧，趋势不明';
    copy=`SPY 较200日均线 ${pct(ctx.spy_vs_sma200)}，${ctx.above_sma200}/${ctx.total} 站上200日均线`;
  }
  $('#regimeTitle').textContent=title;
  $('#regimeCopy').textContent=copy;
  $('#canaryNote').hidden=!(ctx&&ctx.canary);
  const chips=[];
  if(ctx&&ctx.canary){
    const c=ctx.canary, mode=c.bad===0?['进攻','positive']:c.bad===1?['半防守','wait']:['防守','negative'];
    chips.push(`<span class="signal-chip ${mode[1]}">金丝雀：${mode[0]}</span>`);
    $('#canaryNote').textContent=`金丝雀看EEM与AGG的13612W动量：EEM ${pct(c.EEM)}，AGG ${pct(c.AGG)}。0个为负是进攻，1个是半防守，2个是防守。`;
  }
  if(ctx&&Number.isFinite(ctx.beats_cash))chips.push(`<span class="signal-chip" title="13612W动量高于BIL（1–3个月国库券）">${ctx.beats_cash}/${ctx.total-1} 跑赢国库券</span>`);
  $('#regimeSignals').innerHTML=chips.join('');
  $('#regimeSignals').hidden=!chips.length;
}

function median(values){const v=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!v.length)return NaN;const m=v.length>>1;return v.length%2?v[m]:(v[m-1]+v[m])/2;}
function renderGroups(){
  const groups=[...new Set(state.data.map(x=>x.group))].map(g=>{
    const rows=state.data.filter(x=>x.group===g);
    return {g,n:rows.length,score:median(rows.map(x=>x.score)),r20:median(rows.map(x=>x.r20)),r60:median(rows.map(x=>x.r60)),r120:median(rows.map(x=>x.r120)),
      mom:rows.filter(x=>x.setup==='Momentum').length,up:rows.filter(x=>x.rot_quadrant==='Leading'||x.rot_quadrant==='Improving').length,
      hasRot:rows.some(x=>x.rot_quadrant)};
  }).sort((a,b)=>b.score-a.score);
  const max=Math.max(...groups.map(x=>x.score),1);
  const hasRot=groups.some(x=>x.hasRot);
  const head=`<div class="group-row group-head" aria-hidden="true"><span></span><span>资产组</span><span>评分中位数</span><span>20日</span><span>60日</span><span>120日</span><span>动量成立</span>${hasRot?'<span>领先+改善</span>':''}</div>`;
  $('#groupStrip').classList.toggle('no-rot',!hasRot);
  $('#groupStrip').innerHTML=head+groups.map((x,i)=>`<button type="button" class="group-row${state.group===x.g?' active':''}" data-group="${x.g}" aria-pressed="${state.group===x.g}"><span class="group-rank">${i+1}</span><span class="group-name">${groupNames[x.g]||x.g}<small>${x.n} 只 ETF</small></span><span class="group-bar"><span style="width:${Math.max(4,x.score/max*100)}%"></span><b>${x.score.toFixed(0)}</b></span>${[20,60,120].map(p=>`<span class="group-ret ${cls(x[`r${p}`])}"><small class="cell-label">${p}日</small>${pct(x[`r${p}`])}</span>`).join('')}<span class="group-count"><small class="cell-label">动量成立</small>${x.mom}/${x.n}</span>${hasRot?`<span class="group-count"><small class="cell-label">领先+改善</small>${x.up}/${x.n}</span>`:''}</button>`).join('');
  document.querySelectorAll('#groupStrip .group-row').forEach(el=>el.addEventListener('click',()=>{const g=state.group===el.dataset.group?'all':el.dataset.group;state.group=g;$('#groupSelect').value=g;applyFilters();renderGroups();}));
}

const noSetup=x=>x.setup==='Mixed'||x.setup==='Avoid / broken';
function setupMatch(x){
  if(state.setup==='all') return true;
  if(state.setup==='actionable') return x.setup==='Momentum'||x.setup==='Strong / wait pullback';
  if(state.setup==='mixed') return x.setup==='Mixed';
  if(state.setup==='watch') return x.setup==='Pullback watch';
  if(state.setup==='starred') return starred.has(x.ticker);
  return x.setup==='Avoid / broken';
}
function applyFilters(){
  state.filtered=state.data.filter(x=>(state.group==='all'||x.group===state.group)&&setupMatch(x)&&`${x.ticker} ${orbitI18n.searchNames(etfName(x.ticker))}`.toLowerCase().includes(state.query));
  state.filtered.sort((a,b)=>{const av=a[state.sortKey],bv=b[state.sortKey];if(typeof av==='number'||typeof bv==='number'){const an=Number.isFinite(av),bn=Number.isFinite(bv);if(!an||!bn)return an===bn?0:(an?-1:1);return (av-bv)*state.sortDir;}return String(av).localeCompare(String(bv))*state.sortDir});
  renderTable(); renderLeaders(); renderScatter();
}

function renderScatter(){
  const rotation=state.mapView==='rotation'&&state.data.some(x=>x.rot_quadrant);
  document.querySelectorAll('#mapToggle button').forEach(b=>{const on=b.dataset.map===(rotation?'rotation':'return');b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  $('#mapTitle').textContent=rotation?'相对 SPY 轮动图':'20日 × 60日动量象限';
  $('#mapLegend').innerHTML=rotation?'':'<span><i class="cool"></i>120日弱</span><span><i class="hot"></i>120日强</span>';
  $('#mapNote').textContent=rotation?'圆心是SPY。越靠右，相对SPY的强弱比值越高于其50日均值；越靠上，10日内变强越多；离圆心越远，偏离SPY越大。尾迹是评分靠前几只过去4周的位置，每周一个点；指向任意圆点可看它的尾迹。箭头是常见的轮动方向：改善→领先→转弱→落后。':'右上角代表短中期同步上涨；圆点越大，20日平均成交额越高。点击圆点查看交易参数。';
  // Attribute changes are not observed by the translator, so localize here.
  $('#scatterChart').setAttribute('aria-label',orbitI18n.localized(rotation?'ETF 相对SPY轮动散点图':'ETF 20日和60日收益散点图'));
  if(rotation)return renderRotation();
  const host=$('#scatterChart'); host.innerHTML='';
  const data=state.filtered.length?state.filtered:[];
  const W=Math.max(320,host.clientWidth||700),H=Math.max(300,Math.min(640,host.clientHeight||340)),m={l:48,r:22,t:18,b:42};
  const svg=document.createElementNS(svgNS,'svg'); svg.setAttribute('viewBox',`0 0 ${W} ${H}`); host.append(svg);
  if(!data.length){svg.innerHTML=`<text x="50%" y="50%" text-anchor="middle" style="fill:var(--muted)">没有符合条件的 ETF</text>`;return;}
  const xs=data.map(x=>x.r60*100),ys=data.map(x=>x.r20*100);
  let xmin=Math.min(-2,...xs),xmax=Math.max(2,...xs),ymin=Math.min(-2,...ys),ymax=Math.max(2,...ys);
  const xp=(v)=>m.l+(v-xmin)/(xmax-xmin)*(W-m.l-m.r), yp=(v)=>H-m.b-(v-ymin)/(ymax-ymin)*(H-m.t-m.b);
  for(let i=0;i<=5;i++){
    const xv=xmin+(xmax-xmin)*i/5,yv=ymin+(ymax-ymin)*i/5;
    const vl=document.createElementNS(svgNS,'line');vl.setAttribute('x1',xp(xv));vl.setAttribute('x2',xp(xv));vl.setAttribute('y1',m.t);vl.setAttribute('y2',H-m.b);vl.setAttribute('class',Math.abs(xv)<.01?'zero-line':'grid-line');svg.append(vl);
    const ht=document.createElementNS(svgNS,'text');ht.setAttribute('x',xp(xv));ht.setAttribute('y',H-16);ht.setAttribute('text-anchor','middle');ht.setAttribute('class','axis-label');ht.textContent=`${xv.toFixed(0)}%`;svg.append(ht);
    const hl=document.createElementNS(svgNS,'line');hl.setAttribute('x1',m.l);hl.setAttribute('x2',W-m.r);hl.setAttribute('y1',yp(yv));hl.setAttribute('y2',yp(yv));hl.setAttribute('class',Math.abs(yv)<.01?'zero-line':'grid-line');svg.append(hl);
    const vt=document.createElementNS(svgNS,'text');vt.setAttribute('x',m.l-9);vt.setAttribute('y',yp(yv)+4);vt.setAttribute('text-anchor','end');vt.setAttribute('class','axis-label');vt.textContent=`${yv.toFixed(0)}%`;svg.append(vt);
  }
  const xlab=document.createElementNS(svgNS,'text');xlab.setAttribute('x',(m.l+W-m.r)/2);xlab.setAttribute('y',H-1);xlab.setAttribute('text-anchor','middle');xlab.setAttribute('class','axis-label');xlab.textContent='60日收益';svg.append(xlab);
  const candidates=[];
  const sorted=[...data].sort((a,b)=>a.adtv20-b.adtv20), labels=new Set([...data].sort((a,b)=>b.score-a.score).slice(0,12).map(x=>x.ticker));
  sorted.forEach(x=>{
    const t=Math.max(0,Math.min(1,(x.r120+.15)/.7)); const r=(W<500?.72:1)*(5+Math.max(0,Math.min(7,Math.log10(Math.max(x.adtv20,1e6)/1e6)*1.3)));
    const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('cx',xp(x.r60*100));dot.setAttribute('cy',yp(x.r20*100));dot.setAttribute('r',r);dot.style.fill=t<.5?`color-mix(in oklab, var(--red) ${Math.round((1-2*t)*100)}%, var(--faint))`:`color-mix(in oklab, var(--green) ${Math.round((2*t-1)*100)}%, var(--faint))`;dot.setAttribute('fill-opacity','.78');dot.style.stroke='var(--panel)';dot.setAttribute('class','dot');dot.setAttribute('tabindex','0');
    dot.addEventListener('click',()=>openDrawer(x)); dot.addEventListener('mouseenter',e=>showTip(e,x));dot.addEventListener('mousemove',moveTip);dot.addEventListener('mouseleave',hideTip);svg.append(dot);
    if(labels.has(x.ticker))candidates.push({x,cx:xp(x.r60*100),cy:yp(x.r20*100),r});
  });
  placeLabels(svg,candidates,m,W);
}

// Place labels best-score first; skip any that would overlap a placed label or leave the plot.
function placeLabels(svg,candidates,m,W,placed=[]){
  const cw=8.4,lh=13;
  candidates.sort((a,b)=>b.x.score-a.x.score).forEach(c=>{
    const w=c.x.ticker.length*cw;
    for(const [dx,anchor] of [[c.r+3,'start'],[-(c.r+3),'end']]){
      const x0=anchor==='start'?c.cx+dx:c.cx+dx-w, box={x0,x1:x0+w,y0:c.cy-c.r-8,y1:c.cy-c.r-8+lh};
      if(box.x0<m.l||box.x1>W-m.r+18||placed.some(p=>box.x0<p.x1&&box.x1>p.x0&&box.y0<p.y1&&box.y1>p.y0))continue;
      placed.push(box);
      const lab=document.createElementNS(svgNS,'text');lab.setAttribute('x',c.cx+dx);lab.setAttribute('y',c.cy-c.r+2);lab.setAttribute('text-anchor',anchor);lab.setAttribute('class','dot-label');lab.textContent=c.x.ticker;svg.append(lab);
      break;
    }
  });
}

function svgEl(tag,attrs,parent){const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(parent)parent.append(el);return el;}
// Orbit view: SPY is the centre, rings are equal distance from it. The angle of every point is kept;
// the radius is compressed (r^0.7) so the crowded middle opens up. Rings carry the real x values.
const ORBIT_POWER=.7;
let orbitDrawn=0;
function renderRotation(){
  const host=$('#scatterChart'); host.innerHTML='';
  const data=state.filtered.filter(x=>x.rot_quadrant&&x.rot_quadrant!=='Benchmark'&&Number.isFinite(x.rot_x)&&Number.isFinite(x.rot_y));
  const W=Math.max(320,host.clientWidth||700),H=Math.max(340,Math.min(680,host.clientHeight||340)),small=W<500;
  const svg=svgEl('svg',{viewBox:`0 0 ${W} ${H}`},host);
  if(!data.length){svg.innerHTML=`<text x="50%" y="50%" text-anchor="middle" style="fill:var(--muted)">没有符合条件的 ETF</text>`;return;}
  const tails=(state.history&&state.history.rotation)||{};
  const labels=new Set([...data].sort((a,b)=>b.score-a.score).slice(0,small?8:12).map(x=>x.ticker));
  const pts=data.flatMap(x=>[[x.rot_x,x.rot_y],...(tails[x.ticker]||[])]);
  const sx=Math.max(2,...pts.map(p=>Math.abs(p[0]))),sy=Math.max(1,...pts.map(p=>Math.abs(p[1])));
  const reach=Math.max(...pts.map(p=>Math.hypot(p[0]/sx,p[1]/sy)),.5)*1.04,xr=sx*reach,yr=sy*reach;
  const ry=H/2-16,rx=Math.min(W/2-8,ry*1.6),cx=W/2,cy=H/2;
  const at=([a,b])=>{const u=a/xr,v=b/yr,d=Math.hypot(u,v),k=d?Math.pow(d,ORBIT_POWER-1):0;return [cx+u*k*rx,cy-v*k*ry];};
  const quads=[['Improving',-1,-1],['Leading',1,-1],['Lagging',-1,1],['Weakening',1,1]];
  quads.forEach(([q,h,v])=>{
    svgEl('path',{d:`M${cx},${cy}H${cx+h*rx}A${rx},${ry} 0 0 ${h*v>0?1:0} ${cx},${cy+v*ry}Z`,class:`quad-bg ${quadClass(q)}`},svg);
    const x=h<0?2:W-2,anchor=h<0?'start':'end',count=data.filter(d=>d.rot_quadrant===q).length;
    svgEl('text',{x,y:v<0?18:H-22,'text-anchor':anchor,class:`quad-label ${quadClass(q)}`},svg).textContent=quadNames[q];
    svgEl('text',{x,y:v<0?36:H-4,'text-anchor':anchor,class:'quad-count'},svg).textContent=String(count);
  });
  svgEl('line',{x1:cx-rx,x2:cx+rx,y1:cy,y2:cy,class:'orbit-axis'},svg);
  svgEl('line',{x1:cx,x2:cx,y1:cy-ry,y2:cy+ry,class:'orbit-axis'},svg);
  const rings=[1,2,5,10,20,40].filter(v=>v/xr>.05&&v/xr<.9).slice(-3);
  rings.forEach(v=>{const k=Math.pow(v/xr,ORBIT_POWER);svgEl('ellipse',{cx,cy,rx:rx*k,ry:ry*k,class:'orbit-ring'},svg);});
  svgEl('ellipse',{cx,cy,rx,ry,class:'orbit-ring orbit-edge'},svg);
  // Usual direction of travel: clockwise.
  [[cx,cy-ry,0],[cx+rx,cy,90],[cx,cy+ry,180],[cx-rx,cy,270]].forEach(([x,y,a])=>svgEl('path',{d:'M-5,-6L6,0L-5,6Z',transform:`translate(${x} ${y}) rotate(${a})`,class:'orbit-arrow'},svg));
  // Draw the tails in once when the page opens; later redraws (filter, resize) are instant.
  const now=performance.now(); if(!orbitDrawn)orbitDrawn=now;
  const fresh=now-orbitDrawn<500?' fresh':'';
  // Trails: always on for the few strongest names, on hover or focus for any other dot.
  const tail=(x,host,cls='')=>{const t=tails[x.ticker];if(!t||t.length<2)return;
    svgEl('polyline',{points:t.map(p=>at(p).map(v=>v.toFixed(1)).join(',')).join(' '),pathLength:1,class:`rot-tail ${quadClass(x.rot_quadrant)}${cls}`},host);
    t.slice(0,-1).forEach((p,i)=>{const [px,py]=at(p);svgEl('circle',{cx:px,cy:py,r:1.4+i*.5,class:`rot-step ${quadClass(x.rot_quadrant)}`},host);});};
  const tailed=new Set([...labels].slice(0,small?3:5)),trails=svgEl('g',{class:'trails'},svg),trace=svgEl('g',{},svg);
  data.forEach(x=>{if(tailed.has(x.ticker))tail(x,trails,fresh);});
  const follow=x=>{trace.innerHTML='';svg.classList.toggle('tracing',!!x);if(x)tail(x,trace);};
  const candidates=[];
  [...data].sort((a,b)=>a.adtv20-b.adtv20).forEach(x=>{
    const r=(small?.72:1)*(5+Math.max(0,Math.min(7,Math.log10(Math.max(x.adtv20,1e6)/1e6)*1.3))),[px,py]=at([x.rot_x,x.rot_y]);
    const dot=svgEl('circle',{cx:px,cy:py,r,class:`dot rot-dot ${quadClass(x.rot_quadrant)}${labels.has(x.ticker)?' named':''}`,tabindex:'0','aria-label':`${x.ticker} ${quadNames[x.rot_quadrant]}`},svg);
    dot.addEventListener('click',()=>openDrawer(x));dot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDrawer(x);}});
    dot.addEventListener('mouseenter',e=>{showTip(e,x);follow(x);});dot.addEventListener('mousemove',moveTip);dot.addEventListener('mouseleave',()=>{hideTip();follow();});
    dot.addEventListener('focus',()=>follow(x));dot.addEventListener('blur',()=>follow());
    if(labels.has(x.ticker))candidates.push({x,cx:px,cy:py,r});
  });
  // SPY: the station symbol at the centre, drawn like a navigation beacon on an aeronautical chart.
  svgEl('path',{d:'M-9,0L-4.5,-7.8H4.5L9,0L4.5,7.8H-4.5Z',transform:`translate(${cx} ${cy})`,class:'station'},svg);
  svgEl('circle',{cx,cy,r:2,class:'station-core'},svg);
  svgEl('text',{x:cx,y:cy+22,'text-anchor':'middle',class:'station-label'},svg).textContent='SPY';
  const taken=[{x0:cx-18,x1:cx+18,y0:cy-10,y1:cy+26}];
  rings.forEach(v=>{const y=cy+ry*Math.pow(v/xr,ORBIT_POWER)*Math.SQRT1_2,x=cx+rx*Math.pow(v/xr,ORBIT_POWER)*Math.SQRT1_2;
    svgEl('text',{x,y:y+4,'text-anchor':'middle',class:'ring-label'},svg).textContent=`${v}%`;taken.push({x0:x-14,x1:x+14,y0:y-8,y1:y+8});});
  placeLabels(svg,candidates,{l:0,r:18},W,taken);
}

function renderLeaders(){
  const top=[...state.filtered].sort((a,b)=>b.score-a.score).slice(0,10),max=Math.max(...top.map(x=>x.score),1);
  const seen=new Set();
  $('#leaderList').innerHTML='<div class="leader-head" aria-hidden="true"><span></span><span>60日</span><span>评分</span></div>'+top.map(x=>{const tag=peerTag(x,seen);seen.add(x.ticker);return `<div class="leader" data-code="${x.ticker}" tabindex="0" role="button"><span class="leader-identity"><span class="leader-code">${x.ticker}${tag}</span><span class="leader-name">${noSetup(x)?`<span class="leader-setup ${statusClass(x.setup)}">${setupNames[x.setup]}</span> `:''}${etfName(x.ticker)}</span></span><span class="leader-ret ${cls(x.r60)}">${pct(x.r60)}</span><span class="leader-score">${x.score.toFixed(1)}</span></div>`;}).join('');
  $('#leaderNote').hidden=!top.some(noSetup);
  document.querySelectorAll('.leader').forEach(el=>el.addEventListener('click',()=>openDrawer(state.data.find(x=>x.ticker===el.dataset.code))));
  document.querySelectorAll('.leader').forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDrawer(state.data.find(x=>x.ticker===el.dataset.code));}}));
}

function renderOpportunities(){
  const picks=state.data.filter(x=>x.setup==='Momentum').sort((a,b)=>b.score-a.score).slice(0,5);
  $('#opportunityGrid').innerHTML=picks.map(x=>`<article class="opp-card" data-code="${x.ticker}"><div class="opp-top"><span class="opp-identity"><span class="opp-code">${x.ticker}</span><span class="opp-name">${etfName(x.ticker)}</span></span><span class="opp-price">$${price(x.close)}</span></div><span class="status-chip">${setupNames[x.setup]}</span>${x.rot_quadrant&&quadNames[x.rot_quadrant]?` ${quadChip(x.rot_quadrant)}`:''}<div class="return-row">${[20,60,120].map(p=>`<div class="return-cell"><span>${p}日</span><strong class="${cls(x[`r${p}`])}">${pct(x[`r${p}`])}</strong></div>`).join('')}</div><div class="level-row"><span>回踩区</span><b>${price(x.pullback_low)}–${price(x.pullback_high)}</b></div><div class="level-row"><span>突破触发</span><b>${price(x.breakout_trigger)}</b></div><div class="level-row"><span>失效参考</span><b>${price(x.stop_ref)}</b></div></article>`).join('');
  document.querySelectorAll('.opp-card').forEach(el=>el.addEventListener('click',()=>openDrawer(state.data.find(x=>x.ticker===el.dataset.code))));
}

function renderTable(){
  $('#resultCount').textContent=`显示 ${state.filtered.length} / ${state.data.length} 只`;
  $('#tableBody').innerHTML=state.filtered.map(x=>`<tr data-code="${x.ticker}" tabindex="0" aria-label="${x.ticker} ${etfName(x.ticker)}"><td class="ticker-cell"><span class="ticker-code"><button type="button" class="etf-star${starred.has(x.ticker)?' selected':''}" data-star="${x.ticker}" aria-label="${x.ticker} ★" aria-pressed="${starred.has(x.ticker)}">★</button>${x.ticker}</span><span class="ticker-name">${etfName(x.ticker)}</span></td><td class="group-label">${groupNames[x.group]||x.group}</td><td class="num">${price(x.close)}</td><td class="num ${cls(x.r20)}">${pct(x.r20)}</td><td class="num ${cls(x.r60)}">${pct(x.r60)}</td><td class="num ${cls(x.r120)}">${pct(x.r120)}</td><td class="num ${cls(x.rs60)}">${pct(x.rs60)}</td><td class="num">${(x.atr_pct*100).toFixed(1)}%</td><td class="num score-cell">${x.score.toFixed(1)}</td><td class="num ${x.rank_chg5>0?'positive':x.rank_chg5<0?'negative':''}">${rankChange(x.rank_chg5)}</td><td class="num ${Number.isFinite(x.mom12_1)?cls(x.mom12_1):''}">${Number.isFinite(x.mom12_1)?pct(x.mom12_1):'—'}</td><td class="num">${Number.isFinite(x.rank_risk)?`#${x.rank_risk}`:'—'}</td><td><span class="table-chip ${statusClass(x.setup)}">${setupNames[x.setup]}</span></td><td>${quadChip(x.rot_quadrant)}</td></tr>`).join('');
  document.querySelectorAll('#tableBody tr').forEach(el=>el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===el){e.preventDefault();openDrawer(state.data.find(x=>x.ticker===el.dataset.code));}}));
  document.querySelectorAll('#tableBody tr').forEach(el=>el.addEventListener('click',e=>{const star=e.target.closest('[data-star]');if(star){e.stopPropagation();toggleStar(star.dataset.star);return;}openDrawer(state.data.find(x=>x.ticker===el.dataset.code));}));
}

function openDrawer(x){
  if(!x)return; state.selected=x;
  $('#drawerContent').innerHTML=`<h2 class="detail-code">${x.ticker}</h2><p class="detail-meta">${etfName(x.ticker)}</p><p class="detail-meta">${groupNames[x.group]||x.group}，${x.date} 收盘 $${price(x.close)}</p><div class="detail-score"><b>${x.score.toFixed(1)}</b><span>综合动量评分</span></div><div class="detail-grid">${[["20日收益",pct(x.r20),cls(x.r20)],["60日收益",pct(x.r60),cls(x.r60)],["120日收益",pct(x.r120),cls(x.r120)],["60日相对SPY",pct(x.rs60),cls(x.rs60)],["ATR / 价格",`${(x.atr_pct*100).toFixed(2)}%`,''],["距120日高点",pct(x.from_high120),cls(x.from_high120)],["12-1动量",Number.isFinite(x.mom12_1)?pct(x.mom12_1):"—",Number.isFinite(x.mom12_1)?cls(x.mom12_1):""],["波动调整排名",Number.isFinite(x.rank_risk)?`#${x.rank_risk} / ${state.data.length}`:"—",""],...(x.rot_quadrant?[["相对SPY轮动",quadNames[x.rot_quadrant]||"—",""],["相对趋势",Number.isFinite(x.rot_x)?`${x.rot_x>=0?'+':''}${x.rot_x.toFixed(1)}%`:"—",Number.isFinite(x.rot_x)?cls(x.rot_x):""],["相对动量（10日）",Number.isFinite(x.rot_y)?`${x.rot_y>=0?'+':''}${x.rot_y.toFixed(1)}`:"—",Number.isFinite(x.rot_y)?cls(x.rot_y):""],["13612W动量（年化）",Number.isFinite(x.m13612w)?pct(x.m13612w):"—",Number.isFinite(x.m13612w)?cls(x.m13612w):""],["跑赢国库券",x.beats_cash==='True'?"高于BIL":x.beats_cash==='False'?"低于BIL":"—",x.beats_cash==='True'?'positive':x.beats_cash==='False'?'negative':""]]:[])].map(v=>`<div class="detail-stat"><span>${v[0]}</span><b class="${v[2]}">${v[1]}</b></div>`).join('')}</div>${historyBlock(x)}<div class="trade-plan"><h3>${setupNames[x.setup]}</h3><div class="trade-step"><b>回踩区</b><div>等待价格进入回踩观察区 <b>${price(x.pullback_low)}–${price(x.pullback_high)}</b>，观察是否止跌。</div></div><div class="trade-step"><b>突破触发</b><div>趋势延续的突破触发参考为 <b>${price(x.breakout_trigger)}</b>。</div></div><div class="trade-step"><b>失效参考</b><div>结构失效参考 <b>${price(x.stop_ref)}</b>；当前至该位置约 <b>${pct(x.stop_pct)}</b>。</div></div></div>`;
  $('#drawerContent').insertAdjacentHTML('beforeend',renderFundContext(x));
  if(!$('#detailDrawer').classList.contains('open'))state.returnFocus=document.activeElement;
  $('#detailDrawer').classList.add('open');$('#drawerBackdrop').classList.add('open');$('#detailDrawer').setAttribute('aria-hidden','false');
  // Shareable link: …/#etf=XLK reopens this ETF.
  if(location.hash!==`#etf=${x.ticker}`)history.replaceState(null,'',`#etf=${x.ticker}`);
  $('#drawerClose').focus();
}
function closeDrawer(){
  if(!$('#detailDrawer').classList.contains('open'))return;
  $('#detailDrawer').classList.remove('open');$('#drawerBackdrop').classList.remove('open');$('#detailDrawer').setAttribute('aria-hidden','true');
  if(location.hash.startsWith('#etf='))history.replaceState(null,'',location.pathname+location.search);
  if(state.returnFocus&&document.contains(state.returnFocus))state.returnFocus.focus();
}
function openFromHash(){
  const m=location.hash.match(/^#etf=([A-Za-z0-9.\-]{1,10})$/); if(!m)return;
  const x=state.data.find(r=>r.ticker===m[1].toUpperCase()); if(x)openDrawer(x);
}
function showTip(e,x){$('#tooltip').innerHTML=`<b>${x.ticker}</b> · 评分 ${x.score.toFixed(1)}<br>20D ${pct(x.r20)} · 60D ${pct(x.r60)} · 120D ${pct(x.r120)}${x.rot_quadrant&&quadNames[x.rot_quadrant]?`<br>相对SPY：${quadNames[x.rot_quadrant]}`:''}`;$('#tooltip').style.display='block';moveTip(e);}
function moveTip(e){$('#tooltip').style.left=`${Math.min(innerWidth-230,e.clientX+13)}px`;$('#tooltip').style.top=`${e.clientY+13}px`;}
function hideTip(){$('#tooltip').style.display='none';}

function bind(){
  $('#searchInput').addEventListener('input',e=>{state.query=e.target.value.trim().toLowerCase();applyFilters();});
  $('#groupSelect').addEventListener('change',e=>{state.group=e.target.value;applyFilters();});
  $('#colToggle').addEventListener('click',e=>{const on=$('#etfTableWrap').classList.toggle('all-cols');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'只看主要列':'显示全部列';});
  document.querySelectorAll('#setupFilter button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#setupFilter button').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.setup=b.dataset.setup;applyFilters();}));
  document.querySelectorAll('#etfView th[data-sort]').forEach(th=>th.addEventListener('click',()=>{const key=th.dataset.sort;state.sortDir=state.sortKey===key?-state.sortDir:(['ticker','group','setup','rank_risk'].includes(key)?1:-1);state.sortKey=key;applyFilters();}));
  document.querySelectorAll('#mapToggle button').forEach(b=>b.addEventListener('click',()=>{state.mapView=b.dataset.map;try{localStorage.setItem('orbit-map-view',state.mapView);}catch{}renderScatter();}));
  $('#groupSelect').addEventListener('change',renderGroups);
  $('#drawerClose').addEventListener('click',closeDrawer);$('#drawerBackdrop').addEventListener('click',closeDrawer);addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();});
  let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(renderScatter,120);});
  // The chart card stretches to the leaders column; redraw when its box actually changes size.
  if('ResizeObserver' in window){let last='';new ResizeObserver(([e])=>{const k=`${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`;if(k!==last){last=k;clearTimeout(timer);timer=setTimeout(renderScatter,60);}}).observe($('#scatterChart'));}
}

// Optional 20-session score history; the page works without it.
async function loadHistory(asof){
  try{
    const res=await fetch(`./etf_history.json?v=${asof}`,{cache:'no-store'}); if(!res.ok)return;
    const h=await res.json(); if(h.asof!==asof)return;
    state.history=h;
    state.data.forEach(x=>{const t=h.tickers[x.ticker]; if(!t)return; const r=t.rank, n=r.length;
      x.rank_now=r[n-1]; if(n>=6)x.rank_chg5=r[n-6]-r[n-1]; if(n>=1)x.rank_first=r[0];});
  }catch{}
}
let starred;
try { starred=new Set(JSON.parse(localStorage.getItem('orbit-etf-watchlist')||'[]')); } catch { starred=new Set(); }
function toggleStar(t){ starred.has(t)?starred.delete(t):starred.add(t); try{localStorage.setItem('orbit-etf-watchlist',JSON.stringify([...starred]));}catch{} applyFilters(); }
const peersOf = t => (state.history&&state.history.peers&&state.history.peers[t])||[];
const peerTag = (x,above) => { const p=peersOf(x.ticker).find(([q])=>above.has(q)); return p?`<span class="peer-tag" title="120日相关 ${p[1]}">≈ ${p[0]}</span>`:''; };
const rankChange = v => !Number.isFinite(v)?'—':v>0?`↑${v}`:v<0?`↓${-v}`:'=';
function sparkline(values){
  if(!values||values.length<2)return '';
  const w=260,h=56,p=4,min=Math.min(...values),max=Math.max(...values),span=max-min||1;
  const pts=values.map((v,i)=>`${(p+i*(w-2*p)/(values.length-1)).toFixed(1)},${(h-p-(v-min)/span*(h-2*p)).toFixed(1)}`).join(' ');
  const last=pts.split(' ').pop().split(',');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="评分走势"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="currentColor"/></svg>`;
}
function historyBlock(x){
  const t=state.history&&state.history.tickers[x.ticker]; if(!t)return '';
  const r=t.rank,n=r.length,s=state.history.sessions;
  const peers=peersOf(x.ticker);
  const peerLine=peers.length?`<p class="detail-meta">高度相关：${peers.map(([q,c])=>`${q} ${c.toFixed(2)}`).join(' · ')}</p>`:'';
  return `<div class="history-block"><h3>评分走势（${n}日）</h3>${sparkline(t.score)}<p class="detail-meta">${s[0]} → ${s[n-1]} · 排名 #${r[n-1]}${n>=6?` · 5日前 #${r[n-6]}`:''} · ${n}日前 #${r[0]}</p>${peerLine}</div>`;
}

async function init(){
  try{
    const metaRes=await fetch('./snapshot_meta.json',{cache:'no-store'}); if(!metaRes.ok)throw new Error(`快照信息 HTTP ${metaRes.status}`);
    const meta=await metaRes.json();
    const res=await fetch(`./etf_momentum_latest.csv?v=${meta.sha256}`,{cache:'no-store'}); if(!res.ok)throw new Error(`HTTP ${res.status}`);
    const csv=await res.text();
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(csv)))).map(b=>b.toString(16).padStart(2,'0')).join('');
    if(digest!==meta.sha256)throw new Error('页面正在更新，请刷新后重试');
    state.data=parseCSV(csv); state.filtered=[...state.data];
    state.data.forEach(x=>{x.rot_rank={Leading:4,Improving:3,Weakening:2,Lagging:1}[x.rot_quadrant]??NaN;});
    if(state.data.length!==meta.count||state.data.some(r=>r.date!==meta.asof))throw new Error('快照日期或数量不一致');
    await loadHistory(meta.asof);
    $('#asOf').textContent=`数据截止 ${meta.asof}，`;
    const generated=new Date(meta.generated_at).toLocaleString('zh-CN',{timeZone:'Asia/Tokyo',hour12:false});
    const stale=Date.now()-Date.parse(meta.generated_at)>4*86400000;
    $('#dataQuality').textContent=`${meta.count}/${meta.expected_count} 只完整${stale?'。已超过4天未更新，请查看运行记录':''}`;
    $('#dataSource').textContent=`${meta.source} 日线。最近成功快照 ${generated} 东京时间。${meta.source==='Yahoo Finance'?'分红/拆股复权，美股交易日次日东京07:00起更新，Yahoo数据未定稿时15:00补抓':meta.source==='Stooq'?'Yahoo 不可用，已使用备用数据源 Stooq':'本地快照'}`;
    $('#dataQuality').classList.toggle('stale',stale);
    const groups=[...new Set(state.data.map(x=>x.group))];$('#groupSelect').innerHTML+=[...groups].map(g=>`<option value="${g}">${groupNames[g]||g}</option>`).join('');
    $('#mapToggle').hidden=!state.data.some(x=>x.rot_quadrant);
    renderKPIs();renderGroups();renderOpportunities();bind();applyFilters();openFromHash();
    addEventListener('hashchange',openFromHash);
  }catch(err){document.querySelector('#etfView').innerHTML=`<div class="error-state"><h2>数据载入失败</h2><p>${err.message}</p></div>`;}
}
init();
