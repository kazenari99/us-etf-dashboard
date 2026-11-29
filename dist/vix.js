/* VIX Watch: Cboe official close cross-checked against Yahoo ^VIX.
   The position status (OUT/IN) lives only in this browser; the site stores none. */
(() => {
  const $ = id => document.getElementById(id);
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = x => typeof x === 'number' && Number.isFinite(x);
  const fix = (x, d=2) => num(x) ? x.toLocaleString('en-US', {minimumFractionDigits:d, maximumFractionDigits:d}) : '—';
  const pct = (x, d=1) => num(x) ? `${x>=0?'+':''}${(x*100).toFixed(d)}%` : '—';
  const KEY = 'orbit-vix-position';
  const REASONS = {cboe_missing:'Cboe 缺少该交易日收盘', yahoo_missing:'Yahoo ^VIX 缺少该交易日收盘', spx_missing:'标普500缺少该交易日收盘', vix_mismatch:'两个来源的VIX差值超过0.10'};
  let data = null;
  let pos = {status:'OUT', entry_date:'', entry_spx:'', max_dd:20};
  try { pos = {...pos, ...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch {}
  if (!['OUT','IN'].includes(pos.status)) pos.status = 'OUT';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch {} };

  function signal() {
    if (!data) return null;
    if (data.check !== 'ok') return 'DATA_MISMATCH_HALT';
    if (pos.status === 'OUT' && data.vix_cboe > data.rules.buy_above) return 'BUY SIGNAL';
    if (pos.status === 'IN' && data.vix_cboe < data.rules.sell_below) return 'SELL SIGNAL';
    return 'NO SIGNAL';
  }

  function chart(rows, rules) {
    if (!rows?.length) return '';
    const W = 760, H = 220, L = 34, R = 10, T = 10, B = 24;
    const vals = rows.map(r => r[1]), max = Math.max(40, ...vals) * 1.05, min = Math.min(10, ...vals);
    const x = i => L + i * (W - L - R) / Math.max(1, rows.length - 1);
    const y = v => T + (max - v) * (H - T - B) / (max - min);
    const line = rows.map((r, i) => `${x(i).toFixed(1)},${y(r[1]).toFixed(1)}`).join(' ');
    const level = (v, cls) => `<line class="vix-level ${cls}" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-label" x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
    const spikes = rows.map((r, i) => r[1] > rules.buy_above ? `<circle class="vix-spike" cx="${x(i)}" cy="${y(r[1])}" r="2.5"><title>${esc(r[0])} · ${fix(r[1])}</title></circle>` : '').join('');
    const ticks = [0, Math.floor(rows.length / 2), rows.length - 1].map(i => `<text class="axis-label" x="${x(i)}" y="${H-6}" text-anchor="${i===0?'start':i===rows.length-1?'end':'middle'}">${esc(rows[i][0])}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="VIX 收盘走势（近一年）">${level(rules.buy_above,'buy')}${level(rules.sell_below,'sell')}<polyline points="${line}" fill="none" class="vix-line"/>${spikes}${ticks}</svg>`;
  }

  function render() {
    const host = $('vixBody');
    if (!data) return;
    const sig = signal(), rules = data.rules, cap = Number(pos.max_dd) / (rules.stress_drawdown * 100);
    const statusLine = `${data.session} | VIX: ${fix(data.vix_cboe)} | SPX: ${fix(data.spx)} | STATUS: ${pos.status} | ${sig}`;
    let detail = '';
    if (sig === 'DATA_MISMATCH_HALT') {
      detail = `<p>立刻停止信号判定 · 原始数值：Cboe ${fix(data.vix_cboe)} · Yahoo ${fix(data.vix_yahoo)} · 标普500 ${fix(data.spx)}</p><ul>${data.halt_reasons.map(r => `<li>${esc(REASONS[r] || r)}</li>`).join('')}</ul>`;
    } else if (sig === 'BUY SIGNAL') {
      detail = `<ul><li>战术仓位上限 ${num(cap) ? (cap*100).toFixed(1) + '%' : '—'}（账户最大可承受回撤 ${esc(pos.max_dd)}% ÷ 历史极值回撤 ${rules.stress_drawdown*100}%）</li><li>建议分批建仓核对项：例如分3批执行</li><li>手动成交后，请在下方把状态改为 IN 并填写入场日期与入场标普点位，作为12个月复盘基线。</li></ul>`;
    } else if (sig === 'SELL SIGNAL') {
      const entry = Number(pos.entry_spx), days = pos.entry_date ? Math.round((Date.parse(data.session) - Date.parse(pos.entry_date)) / 864e5) : null;
      detail = `<ul><li>自入场标普 ${entry ? fix(entry) : '—'} 起的价格变动 ${entry && num(data.spx) ? pct(data.spx / entry - 1) : '—'}</li><li>持仓天数 ${num(days) ? days : '—'}</li><li>手动处理后，请在下方把状态改回 OUT。</li></ul>`;
    } else if (pos.status === 'IN' && Number(pos.entry_spx) && num(data.spx)) {
      detail = `<p>自入场标普 ${fix(Number(pos.entry_spx))} 起的价格变动 ${pct(data.spx / Number(pos.entry_spx) - 1)}</p>`;
    }
    const bt = data.backtest;
    const btSummary = bt ? `回测区间 ${esc(bt.start)} ~ ${esc(bt.end)} · 完整信号 ${bt.closed} · 盈利 ${bt.wins} · 平均收益 ${pct(bt.mean_ret)} · 最差期间回撤 ${pct(bt.worst_dd)} · 持仓时间占比 ${pct(bt.time_in_market, 0).replace('+','')} · 策略年化 ${pct(bt.cagr_strategy)} · 一直持有标普年化 ${pct(bt.cagr_buy_hold)}` : '回测数据不足';
    const btRows = bt ? bt.trades.slice().reverse().map(t => `<tr><td>${esc(t.signal_date)}</td><td class="num">${fix(t.signal_vix)}</td><td>${esc(t.entry_date || '—')}</td><td class="num">${fix(t.entry_spx)}</td><td>${t.open ? '<span class="table-chip wait">持有中</span>' : esc(t.exit_date)}</td><td class="num">${fix(t.exit_spx)}</td><td class="num ${num(t.ret)&&t.ret>=0?'stock-up':'stock-down'}">${pct(t.ret)}</td><td class="num stock-down">${pct(t.max_dd)}</td><td class="num">${num(t.days) ? t.days : '—'}</td></tr>`).join('') : '';
    host.innerHTML = `
      <article class="vix-signal ${sig.split(' ')[0].toLowerCase()}" aria-live="polite">
        <p class="section-kicker">SIGNAL</p>
        <h2 class="vix-signal-name" data-source-text>${esc(sig)}</h2>
        <code class="vix-line-out" data-source-text>${esc(statusLine)}</code>
        ${detail}
      </article>
      <section class="kpi-grid vix-kpis">
        <article class="kpi-card"><p class="kpi-label">VIX · Cboe 官方</p><div class="kpi-value">${fix(data.vix_cboe)}</div><p class="kpi-foot">信号判定以此为准</p></article>
        <article class="kpi-card"><p class="kpi-label">VIX · Yahoo ^VIX</p><div class="kpi-value">${fix(data.vix_yahoo)}</div><p class="kpi-foot">交叉核对</p></article>
        <article class="kpi-card"><p class="kpi-label">两源差值</p><div class="kpi-value">${fix(data.diff)}</div><p class="kpi-foot">容差 ≤ ${fix(rules.tolerance)}</p></article>
        <article class="kpi-card"><p class="kpi-label">标普500 收盘</p><div class="kpi-value">${fix(data.spx)}</div><p class="kpi-foot">价格指数 · 上下文参考</p></article>
      </section>
      <section class="panel vix-position" aria-label="我的状态">
        <div class="panel-head"><div><p class="section-kicker">MY STATUS</p><h2>我的状态</h2></div><span class="badge">仅保存在本浏览器</span></div>
        <div class="vix-form">
          <div class="segmented" id="vixStatusToggle"><button type="button" data-status="OUT" class="${pos.status==='OUT'?'active':''}" aria-pressed="${pos.status==='OUT'}">OUT · 空仓</button><button type="button" data-status="IN" class="${pos.status==='IN'?'active':''}" aria-pressed="${pos.status==='IN'}">IN · 持有战术仓</button></div>
          <label class="select-wrap"><span>入场日期</span><input type="date" id="vixEntryDate" value="${esc(pos.entry_date)}" ${pos.status==='IN'?'':'disabled'}></label>
          <label class="select-wrap"><span>入场标普点位</span><input type="number" step="0.01" min="0" id="vixEntrySpx" value="${esc(pos.entry_spx)}" ${pos.status==='IN'?'':'disabled'}></label>
          <label class="select-wrap"><span>账户最大可承受回撤 %</span><input type="number" step="1" min="1" max="100" id="vixMaxDd" value="${esc(pos.max_dd)}"></label>
        </div>
        <p class="refresh-note">状态只在你手动成交后自己修改，网站不会假设已成交，也不会记录任何持仓。</p>
        <p class="refresh-note">战术仓位上限 = 账户最大可承受回撤 ÷ ${rules.stress_drawdown*100}% = ${num(cap) ? (cap*100).toFixed(1) + '%' : '—'}</p>
      </section>
      <article class="panel">
        <div class="panel-head"><div><p class="section-kicker">LAST 12 MONTHS</p><h2>VIX 收盘走势</h2></div><div class="legend"><span><i class="vix-key buy"></i>&gt; ${rules.buy_above} 买入线</span><span><i class="vix-key sell"></i>&lt; ${rules.sell_below} 卖出线</span></div></div>
        <div class="chart-wrap vix-chart">${chart(data.chart, rules)}</div>
      </article>
      <section class="table-section">
        <div class="section-title-row"><div><p class="section-kicker">BACKTEST</p><h2>历史信号回测</h2></div></div>
        <p class="refresh-note">${btSummary}</p>
        <div class="table-wrap"><table class="vix-table"><thead><tr><th>信号日</th><th class="num">信号VIX</th><th>入场日</th><th class="num">入场标普</th><th>离场日</th><th class="num">离场标普</th><th class="num">区间收益</th><th class="num">期间最大回撤</th><th class="num">持有天数</th></tr></thead><tbody>${btRows || '<tr><td colspan="9">回测数据不足</td></tr>'}</tbody></table></div>
        <p class="refresh-note">信号次日以标普500收盘价成交，价格指数口径，不含分红与交易成本。样本很少，历史结果不代表未来。</p>
      </section>`;
    host.querySelectorAll('[data-status]').forEach(b => b.addEventListener('click', () => { pos.status = b.dataset.status; save(); render(); }));
    [['vixEntryDate','entry_date'],['vixEntrySpx','entry_spx'],['vixMaxDd','max_dd']].forEach(([id, key]) => $(id).addEventListener('change', e => {
      const v = e.target.value;
      if (key === 'max_dd' && !(Number(v) > 0 && Number(v) <= 100)) { e.target.value = pos.max_dd; return; }
      pos[key] = v; save(); render();
    }));
  }

  (async () => {
    try {
      const response = await fetch('./vix.json', {cache:'no-store'});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const payload = await response.json();
      if (!['ok','halt'].includes(payload.check) || !payload.rules || !Array.isArray(payload.chart)) throw new Error('未通过数据完整性检查');
      data = payload;
      const retrieved = payload.fetched_at ? new Date(payload.fetched_at).toLocaleString('zh-CN', {timeZone:'Asia/Tokyo', hour12:false}) : '—';
      const stale = payload.fetch_status !== 'ok', halted = payload.check !== 'ok';
      $('vixStatus').textContent = `数据交易日 ${payload.session} · 抓取时间 ${retrieved} 东京时间 · ${halted ? 'DATA_MISMATCH_HALT' : '双源核对通过'}${stale ? ' · 本次抓取失败，保留上次数据' : ''}${payload.non_session_rows?.length ? ' · 已剔除非交易日行 ' + payload.non_session_rows.slice(-3).join(', ') : ''}`;
      $('vixStatus').classList.toggle('stale', halted || stale);
      render();
    } catch (e) {
      $('vixStatus').textContent = '暂无数据 · ' + e.message;
      $('vixStatus').classList.add('stale');
    }
  })();
})();
