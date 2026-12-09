const state = { history: null, data: [], filtered: [], sortKey: 'score', sortDir: -1, selected: null, setup: 'all', group: 'all', query: '' };
const $ = (s) => document.querySelector(s);
const svgNS = 'http://www.w3.org/2000/svg';
const groupNames = { Broad:'宽基', Sector:'行业板块', Industry:'细分行业', Thematic:'主题', Resources:'资源股', Commodity:'商品与另类', RealAsset:'实物资产', Factor:'因子', Bond:'债券', International:'国际市场' };
const setupNames = { 'Momentum':'动量成立', 'Strong / wait pullback':'强势·等回踩', 'Pullback watch':'等待确认', 'Avoid / broken':'趋势破坏' };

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
  const numeric=new Set(['close','r20','r60','r120','rs20','rs60','rs120','atr14','atr_pct','vol20_ann','dist_ema_atr','from_high120','high20_prev','breakout_trigger','pullback_low','pullback_high','stop_ref','stop_pct','adtv20','score','ema20','sma50','sma120','mom12_1','score_risk','rank_risk']);
  return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,numeric.has(h)?Number(r[i]):r[i]])));
}
const pct = v => `${v>=0?'+':''}${(v*100).toFixed(1)}%`;
const price = v => Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const cls = v => v>=0?'positive':'negative';
const statusClass = s => s==='Momentum'?'momentum':(s.includes('wait')||s==='Pullback watch')?'wait':'avoid';

function renderKPIs(){
  const d=state.data, n=d.length;
  const cards=[
    ['扫描范围',n,'只 ETF','非杠杆代表性资产'],
    ['20日上涨',d.filter(x=>x.r20>0).length,`/ ${n}`,`${Math.round(d.filter(x=>x.r20>0).length/n*100)}% 短线宽度`],
    ['60日上涨',d.filter(x=>x.r60>0).length,`/ ${n}`,`${Math.round(d.filter(x=>x.r60>0).length/n*100)}% 中期宽度`],
    ['多头排列',d.filter(x=>x.trend_aligned==='True').length,`/ ${n}`,'Close > 20EMA > 50MA > 120MA']
  ];
  $('#kpiGrid').innerHTML=cards.map(c=>`<article class="kpi-card"><p class="kpi-label">${c[0]}</p><div class="kpi-value">${c[1]} <small>${c[2]}</small></div><p class="kpi-foot">${c[3]}</p></article>`).join('');
  const periods=[20,60,120];
  $('#breadthBars').innerHTML=periods.map(p=>{const v=d.filter(x=>x[`r${p}`]>0).length/n*100;return `<div class="breadth-item"><span>${p}D</span><div class="breadth-track"><div class="breadth-fill" style="width:${v}%"></div></div><b>${Math.round(v)}%</b></div>`}).join('');
  const b20=d.filter(x=>x.r20>0).length/n, b120=d.filter(x=>x.r120>0).length/n;
  const ctx=state.history&&state.history.regime;
  let title=b120>.65&&b20<.4?'长趋势仍在，短线动量收缩':b20>.6?'短线动量扩散':'轮动为主';
  let copy=b120>.65&&b20<.4?'多数资产仍保留120日涨幅，但短线参与度不足，当前更像结构性轮动。':'不同周期宽度较为接近，趋势扩散相对均衡。';
  if(ctx){
    const up=ctx.spy_vs_sma200>0, wide=ctx.above_sma200/ctx.total;
    title=up&&wide>=.6?'趋势向上，参与面广':up?'大盘在长期均线上方，但参与面偏窄':wide<.4?'大盘跌破长期均线，防守为主':'多空分歧，趋势不明';
    copy=`SPY 较200日均线 ${pct(ctx.spy_vs_sma200)} · ${ctx.above_sma200}/${ctx.total} 站上200日均线 · ${ctx.above_sma50}/${ctx.total} 站上50日均线。 `+copy;
  }
  $('#regimeTitle').textContent=title;
  $('#regimeCopy').textContent=copy;
}

function setupMatch(x){
  if(state.setup==='all') return true;
  if(state.setup==='actionable') return x.setup==='Momentum'||x.setup==='Strong / wait pullback';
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
  const host=$('#scatterChart'); host.innerHTML='';
  const data=state.filtered.length?state.filtered:[];
  const W=Math.max(620,host.clientWidth||700),H=Math.max(300,Math.min(640,host.clientHeight||340)),m={l:48,r:22,t:18,b:42};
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
    const t=Math.max(0,Math.min(1,(x.r120+.15)/.7)); const r=5+Math.max(0,Math.min(7,Math.log10(Math.max(x.adtv20,1e6)/1e6)*1.3));
    const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('cx',xp(x.r60*100));dot.setAttribute('cy',yp(x.r20*100));dot.setAttribute('r',r);dot.style.fill=t<.5?`color-mix(in oklab, var(--red) ${Math.round((1-2*t)*100)}%, var(--faint))`:`color-mix(in oklab, var(--green) ${Math.round((2*t-1)*100)}%, var(--faint))`;dot.setAttribute('fill-opacity','.78');dot.style.stroke='var(--panel)';dot.setAttribute('class','dot');dot.setAttribute('tabindex','0');
    dot.addEventListener('click',()=>openDrawer(x)); dot.addEventListener('mouseenter',e=>showTip(e,x));dot.addEventListener('mousemove',moveTip);dot.addEventListener('mouseleave',hideTip);svg.append(dot);
    if(labels.has(x.ticker))candidates.push({x,cx:xp(x.r60*100),cy:yp(x.r20*100),r});
  });
  // Place labels best-score first; skip any that would overlap a placed label or leave the plot.
  const placed=[],cw=7.2,lh=12;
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

function renderLeaders(){
  const top=[...state.filtered].sort((a,b)=>b.score-a.score).slice(0,10),max=Math.max(...top.map(x=>x.score),1);
  const seen=new Set();
  $('#leaderList').innerHTML=top.map(x=>{const tag=peerTag(x,seen);seen.add(x.ticker);return `<div class="leader" data-code="${x.ticker}" tabindex="0" role="button"><span class="leader-identity"><span class="leader-code">${x.ticker}${tag}</span><span class="leader-name">${etfName(x.ticker)}</span></span><div class="leader-track"><div class="leader-fill" style="width:${x.score/max*100}%">${pct(x.r60)}</div></div><span class="leader-score">${x.score.toFixed(1)}</span></div>`;}).join('');
  document.querySelectorAll('.leader').forEach(el=>el.addEventListener('click',()=>openDrawer(state.data.find(x=>x.ticker===el.dataset.code))));
  document.querySelectorAll('.leader').forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDrawer(state.data.find(x=>x.ticker===el.dataset.code));}}));
}

function renderOpportunities(){
  const picks=state.data.filter(x=>x.setup==='Momentum').sort((a,b)=>b.score-a.score).slice(0,5);
  $('#opportunityGrid').innerHTML=picks.map(x=>`<article class="opp-card" data-code="${x.ticker}"><div class="opp-top"><span class="opp-identity"><span class="opp-code">${x.ticker}</span><span class="opp-name">${etfName(x.ticker)}</span></span><span class="opp-price">$${price(x.close)}</span></div><span class="status-chip">${setupNames[x.setup]}</span><div class="return-row">${[20,60,120].map(p=>`<div class="return-cell"><span>${p}日</span><strong class="${cls(x[`r${p}`])}">${pct(x[`r${p}`])}</strong></div>`).join('')}</div><div class="level-row"><span>回踩区</span><b>${price(x.pullback_low)}–${price(x.pullback_high)}</b></div><div class="level-row"><span>突破触发</span><b>${price(x.breakout_trigger)}</b></div><div class="level-row"><span>失效参考</span><b>${price(x.stop_ref)}</b></div></article>`).join('');
  document.querySelectorAll('.opp-card').forEach(el=>el.addEventListener('click',()=>openDrawer(state.data.find(x=>x.ticker===el.dataset.code))));
}

function renderTable(){
  $('#resultCount').textContent=`显示 ${state.filtered.length} / ${state.data.length} 只`;
  $('#tableBody').innerHTML=state.filtered.map(x=>`<tr data-code="${x.ticker}" tabindex="0" aria-label="${x.ticker} ${etfName(x.ticker)}"><td class="ticker-cell"><span class="ticker-code"><button type="button" class="etf-star${starred.has(x.ticker)?' selected':''}" data-star="${x.ticker}" aria-label="${x.ticker} ★" aria-pressed="${starred.has(x.ticker)}">★</button>${x.ticker}</span><span class="ticker-name">${etfName(x.ticker)}</span></td><td class="group-label">${groupNames[x.group]||x.group}</td><td class="num">${price(x.close)}</td><td class="num ${cls(x.r20)}">${pct(x.r20)}</td><td class="num ${cls(x.r60)}">${pct(x.r60)}</td><td class="num ${cls(x.r120)}">${pct(x.r120)}</td><td class="num ${cls(x.rs60)}">${pct(x.rs60)}</td><td class="num">${(x.atr_pct*100).toFixed(1)}%</td><td class="num score-cell">${x.score.toFixed(1)}</td><td class="num ${x.rank_chg5>0?'positive':x.rank_chg5<0?'negative':''}">${rankChange(x.rank_chg5)}</td><td class="num ${Number.isFinite(x.mom12_1)?cls(x.mom12_1):''}">${Number.isFinite(x.mom12_1)?pct(x.mom12_1):'—'}</td><td class="num">${Number.isFinite(x.rank_risk)?`#${x.rank_risk}`:'—'}</td><td><span class="table-chip ${statusClass(x.setup)}">${setupNames[x.setup]}</span></td></tr>`).join('');
  document.querySelectorAll('#tableBody tr').forEach(el=>el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===el){e.preventDefault();openDrawer(state.data.find(x=>x.ticker===el.dataset.code));}}));
  document.querySelectorAll('#tableBody tr').forEach(el=>el.addEventListener('click',e=>{const star=e.target.closest('[data-star]');if(star){e.stopPropagation();toggleStar(star.dataset.star);return;}openDrawer(state.data.find(x=>x.ticker===el.dataset.code));}));
}

function openDrawer(x){
  if(!x)return; state.selected=x;
  $('#drawerContent').innerHTML=`<p class="section-kicker">ETF DETAIL</p><h2 class="detail-code">${x.ticker}</h2><p class="detail-meta">${etfName(x.ticker)}</p><p class="detail-meta">${groupNames[x.group]||x.group} · ${x.date} · 收盘 $${price(x.close)}</p><div class="detail-score"><b>${x.score.toFixed(1)}</b><span>综合动量评分</span></div><div class="detail-grid">${[["20日收益",pct(x.r20),cls(x.r20)],["60日收益",pct(x.r60),cls(x.r60)],["120日收益",pct(x.r120),cls(x.r120)],["60日相对SPY",pct(x.rs60),cls(x.rs60)],["ATR / 价格",`${(x.atr_pct*100).toFixed(2)}%`,''],["距120日高点",pct(x.from_high120),cls(x.from_high120)],["12-1动量",Number.isFinite(x.mom12_1)?pct(x.mom12_1):"—",Number.isFinite(x.mom12_1)?cls(x.mom12_1):""],["波动调整排名",Number.isFinite(x.rank_risk)?`#${x.rank_risk} / ${state.data.length}`:"—",""]].map(v=>`<div class="detail-stat"><span>${v[0]}</span><b class="${v[2]}">${v[1]}</b></div>`).join('')}</div>${historyBlock(x)}<div class="trade-plan"><h3>${setupNames[x.setup]}</h3><div class="trade-step"><i>01</i><div>等待价格进入回踩观察区 <b>${price(x.pullback_low)}–${price(x.pullback_high)}</b>，观察是否止跌。</div></div><div class="trade-step"><i>02</i><div>趋势延续的突破触发参考为 <b>${price(x.breakout_trigger)}</b>。</div></div><div class="trade-step"><i>03</i><div>结构失效参考 <b>${price(x.stop_ref)}</b>；当前至该位置约 <b>${pct(x.stop_pct)}</b>。</div></div></div>`;
  $('#drawerContent').insertAdjacentHTML('beforeend',renderFundContext(x));
  $('#drawerContent').insertAdjacentHTML('afterbegin',`<button type="button" class="share-link" id="shareLink">复制链接</button>`);
  $('#shareLink').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href);b.textContent='已复制';}catch{b.textContent='复制失败，请从地址栏复制';}});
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
function showTip(e,x){$('#tooltip').innerHTML=`<b>${x.ticker}</b> · 评分 ${x.score.toFixed(1)}<br>20D ${pct(x.r20)} · 60D ${pct(x.r60)} · 120D ${pct(x.r120)}`;$('#tooltip').style.display='block';moveTip(e);}
function moveTip(e){$('#tooltip').style.left=`${Math.min(innerWidth-230,e.clientX+13)}px`;$('#tooltip').style.top=`${e.clientY+13}px`;}
function hideTip(){$('#tooltip').style.display='none';}

function bind(){
  $('#searchInput').addEventListener('input',e=>{state.query=e.target.value.trim().toLowerCase();applyFilters();});
  $('#groupSelect').addEventListener('change',e=>{state.group=e.target.value;applyFilters();});
  $('#colToggle').addEventListener('click',e=>{const on=$('.table-wrap').classList.toggle('all-cols');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'只看主要列':'显示全部列';});
  document.querySelectorAll('#setupFilter button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#setupFilter button').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.setup=b.dataset.setup;applyFilters();}));
  document.querySelectorAll('#etfView th[data-sort]').forEach(th=>th.addEventListener('click',()=>{const key=th.dataset.sort;state.sortDir=state.sortKey===key?-state.sortDir:(['ticker','group','setup','rank_risk'].includes(key)?1:-1);state.sortKey=key;applyFilters();}));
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
    if(state.data.length!==meta.count||state.data.some(r=>r.date!==meta.asof))throw new Error('快照日期或数量不一致');
    await loadHistory(meta.asof);
    $('#asOf').textContent=`数据截止 ${meta.asof} · ${meta.source} 日线`;
    const generated=new Date(meta.generated_at).toLocaleString('zh-CN',{timeZone:'Asia/Tokyo',hour12:false});
    const stale=Date.now()-Date.parse(meta.generated_at)>4*86400000;
    $('#dataQuality').textContent=`${meta.count}/${meta.expected_count} 只完整 · 最近成功快照 ${generated} 东京时间 · ${meta.source==='Yahoo Finance'?'分红/拆股复权 · 每个交易日东京07:00更新':meta.source==='Stooq'?'Yahoo 不可用，已使用备用数据源 Stooq':'本地快照'}${stale?' · 已超过4天未更新，请查看运行记录':''}`;
    $('#dataQuality').classList.toggle('stale',stale);
    const groups=[...new Set(state.data.map(x=>x.group))];$('#groupSelect').innerHTML+=[...groups].map(g=>`<option value="${g}">${groupNames[g]||g}</option>`).join('');
    renderKPIs();renderOpportunities();bind();applyFilters();openFromHash();
    addEventListener('hashchange',openFromHash);
  }catch(err){document.querySelector('#etfView').innerHTML=`<div class="error-state"><h2>数据载入失败</h2><p>${err.message}</p></div>`;}
}
init();
