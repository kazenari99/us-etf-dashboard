/* UI translations only. Market values, identifiers and source disclosures stay intact. */
(() => {
  const entries = [
    ['VIX 观察','VIX Watch','VIX ウォッチ'],['Cboe 缺少该交易日收盘','Cboe has no close for this session','Cboe にこの取引日の終値なし'],['Yahoo ^VIX 缺少该交易日收盘','Yahoo ^VIX has no close for this session','Yahoo ^VIX にこの取引日の終値なし'],['标普500缺少该交易日收盘','S&P 500 has no close for this session','S&P 500 にこの取引日の終値なし'],['两个来源的VIX差值超过0.10','The two VIX sources differ by more than 0.10','2つのVIXソースの差が0.10超'],['立刻停止信号判定','Signal evaluation halted','シグナル判定を停止'],['原始数值：','Raw values: ','元の数値：'],['标普500','S&P 500','S&P 500'],['战术仓位上限','Tactical position cap','戦術ポジション上限'],['账户最大可承受回撤','Max tolerable account drawdown','口座の許容最大ドローダウン'],['历史极值回撤','historical extreme drawdown','過去最大ドローダウン'],['建议分批建仓核对项：例如分3批执行','Scale-in checklist: e.g. execute in 3 tranches','分割エントリーの確認：例として3回に分けて執行'],['手动成交后，请在下方把状态改为 IN 并填写入场日期与入场标普点位，作为12个月复盘基线。','After your manual fill, set the status below to IN and enter the entry date and S&P 500 level as the 12-month review baseline.','手動で約定したら、下で状態を IN に変更し、エントリー日とS&P 500水準を入力してください（12か月レビューの基準）。'],['自入场标普','Since entry S&P 500','エントリー時S&P 500'],['起的价格变动','price change','からの価格変化'],['持仓天数','Days held','保有日数'],['手动处理后，请在下方把状态改回 OUT。','After handling it manually, set the status below back to OUT.','手動で処理したら、下で状態を OUT に戻してください。'],['回测区间','Backtest period','バックテスト期間'],['完整信号','Completed signals','完了シグナル'],['盈利','Winners','勝ち'],['平均收益','Mean return','平均リターン'],['最差期间回撤','Worst in-trade drawdown','保有中の最大ドローダウン'],['持仓时间占比','Time in market','保有期間の比率'],['策略年化','Strategy CAGR','戦略の年率'],['一直持有标普年化','Buy-and-hold S&P 500 CAGR','S&P 500 保有継続の年率'],['回测数据不足','Not enough data to backtest','バックテストのデータ不足'],['持有中','Open','保有中'],['Cboe 官方','Cboe official','Cboe 公式'],['信号判定以此为准','Used for the signal','シグナル判定に使用'],['交叉核对','Cross-check','照合用'],['两源差值','Source difference','ソース間の差'],['容差','Tolerance','許容差'],['价格指数','Price index','価格指数'],['上下文参考','context only','参考値'],['我的状态','My status','自分の状態'],['仅保存在本浏览器','Saved in this browser only','このブラウザにのみ保存'],['空仓','Flat','ノーポジション'],['持有战术仓','Holding tactical position','戦術ポジション保有中'],['入场日期','Entry date','エントリー日'],['入场标普点位','Entry S&P 500 level','エントリー時S&P 500'],['状态只在你手动成交后自己修改，网站不会假设已成交，也不会记录任何持仓。','Change the status yourself only after a manual fill. The site never assumes a trade happened and stores no positions.','状態は手動で約定した後にご自身で変更してください。サイトは約定を仮定せず、ポジションも記録しません。'],['VIX 收盘走势（近一年）','VIX closes (last 12 months)','VIX終値の推移（直近1年）'],['VIX 收盘走势','VIX closes','VIX終値の推移'],['买入线','buy line','買いライン'],['卖出线','sell line','売りライン'],['历史信号回测','Historical signal backtest','過去シグナルのバックテスト'],['信号日','Signal date','シグナル日'],['信号VIX','Signal VIX','シグナル時VIX'],['入场日','Entry','エントリー日'],['入场标普','Entry S&P','エントリーS&P'],['离场日','Exit','エグジット日'],['离场标普','Exit S&P','エグジットS&P'],['区间收益','Return','リターン'],['期间最大回撤','Max drawdown','最大ドローダウン'],['持有天数','Days','日数'],['信号次日以标普500收盘价成交，价格指数口径，不含分红与交易成本。样本很少，历史结果不代表未来。','Fills at the S&P 500 close on the session after each signal; price index, excluding dividends and costs. The sample is tiny and past results do not predict the future.','シグナル翌営業日のS&P 500終値で約定、価格指数ベースで配当・コストは含みません。サンプルは非常に少なく、過去の結果は将来を示しません。'],['双源核对通过','Two-source check passed','2ソース照合済み'],['本次抓取失败，保留上次数据','Fetch failed; previous data retained','取得失敗・前回データを保持'],['已剔除非交易日行','Dropped non-session rows','非取引日の行を除外'],['每个美股交易日收盘后随ETF数据一起更新。只报告信号，下单永远由你自己手动完成；仅供参考，不构成投资建议。','Updated with the ETF data after each US trading day. It only reports signals — orders are always placed manually by you. For reference only; not investment advice.','米国の各取引日の後、ETFデータと一緒に更新します。シグナルを知らせるだけで、注文は常にご自身で手動で行います。参考情報であり、投資助言ではありません。'],
    ['TradingView 日线图 ↗','TradingView daily chart ↗','TradingView 日足チャート ↗'],
    ['ETF 动量','ETF Momentum','ETFモメンタム'],['强势股筛选','Stock Screener','強い銘柄の絞り込み'],
    ['全部候选','All Candidates','すべての候補'],['距高点5%内','Within 5% High','高値から5%以内'],['放量1.5倍','Volume Expansion (1.5×+)','出来高1.5倍以上'],['仅自选','Watchlist Only','ウォッチリスト'],
    ['最低RS','Min RS','最低RS'],['距52周高点','From 52W High','52週高値から'],['最低量比','Min Volume','最低出来高比'],['导出CSV','Export CSV','CSV出力'],
    ['搜索股票代码或公司','Search ticker or company','銘柄コード・会社名で検索'],['量比','Vol Ratio','出来高比'],['日涨跌','Day %','前日比'],['对50日均线','vs 50 SMA','50日線比'],['对200日均线','vs 200 SMA','200日線比'],['图表','Chart','チャート'],
    ['候选数量','Candidates','候補数'],['数据交易日','Data session','データ取引日'],['抓取时间','Retrieved','取得日時'],['暂无数据','No data','データなし'],
    ['源站尚未更新至ETF交易日','Source has not reached the ETF session','配信元はETFの取引日まで未更新'],['源站抓取失败，保留上次快照','Source fetch failed; previous snapshot retained','取得失敗・前回データを保持'],['源站快照已同步','Source snapshot synchronized','配信元と同期済み'],
    ['未通过数据完整性检查','Data integrity check failed','データ整合性チェック失敗'],['没有符合条件的股票','No matching stocks','該当する銘柄なし'],['按列标题排序；点击行打开TradingView日线图','Sort by column; click a row for TradingView daily chart','列で並べ替え・行を選ぶとTradingViewの日足を表示'],
    ['来源为VCPScanner公开快照，最多300只预筛选候选，非全市场扫描；RS由源站提供。','Source: VCPScanner public snapshot, capped at 300 pre-screened candidates; not a full-market scan. RS is provided by the source.','VCPScanner公開データ・事前選別された最大300銘柄。全市場スキャンではなく、RSは配信元の値です。'],
    ['数据源与许可','Source & license','データソース・ライセンス'],['Sector来源：Yahoo Finance；缺失显示“—”。','Sector: Yahoo Finance; unavailable values shown as —.','セクター：Yahoo Finance。未取得は — と表示。'],['板块','Sector','セクター'],['收盘价','Close','終値'],['待图表核验：150日均线排列、200日均线斜率及VCP形态。','Chart review required: 150-day MA alignment, 200-day MA slope and VCP pattern.','要チャート確認：150日線の配列、200日線の傾き、VCPパターン。'],
    ['预筛选条件','Pre-screen checks','事前スクリーニング条件'],['未通过','Fail','不適合'],['通过','Pass','適合'],['未知','Unknown','不明'],
    ['载入数据中','Loading data','データを読み込み中'],
    ['正在核对快照日期与来源…','Checking snapshot date and source…','日付とデータソースを確認中…'],
    ['筛选工具','Filters','絞り込み'],
    ['搜索代码或名称，如 CIBR、网络安全…','Search ticker or name, e.g. CIBR, cybersecurity…','銘柄コード・名称を検索（例：CIBR、サイバーセキュリティ）'],
    ['全部资产组','All asset groups','すべての資産分類'],
    ['资产组','Asset group','資産分類'],
    ['交易状态筛选','Filter by setup','取引状態で絞り込み'],
    ['全部','All','すべて'],['可交易','Actionable','取引候補'],['等待确认','Watch','確認待ち'],['趋势破坏','Broken trend','トレンド崩れ'],['条件不足','Mixed','条件未達'],
    ['动量成立：三个周期都上涨、多头排列、60日跑赢SPY。强势·等回踩：同上，但偏离20日均线过远。等待确认：60日和120日上涨且在50日均线之上，其他条件未齐。趋势破坏：同时跌破50日和120日均线。条件不足：以上都不符合。','Momentum: up over all three periods, averages in bullish order and ahead of SPY over 60 days. Strong · wait for pullback: the same, but stretched far above the 20-day average. Watch: up over 60 and 120 days and above the 50-day average, with other conditions missing. Broken trend: below both the 50- and 120-day averages. Mixed: none of the above.','モメンタム成立：3期間とも上昇、移動平均が上昇配列、60日でSPYを上回る。強い・押し目待ち：同条件だが20日平均から離れすぎ。確認待ち：60日と120日で上昇し50日平均より上だが、他の条件が未達。トレンド崩れ：50日平均と120日平均の両方を下回る。条件未達：いずれにも該当しない。'],
    ['市场宽度概览','Market breadth overview','市場の広がり'],
    ['长趋势仍在，短线动量收缩','Long-term gains, weaker short-term momentum','長期上昇を維持、短期モメンタムは縮小'],
    ['正在分析市场宽度…','Analyzing market breadth…','市場の広がりを分析中…'],
    ['上涨比例','Share of ETFs with positive returns','上昇しているETFの割合'],
    ['20日 × 60日动量象限','20-day × 60-day momentum','20日 × 60日モメンタム'],
    ['120日弱','Weak 120D','120日・弱'],['120日强','Strong 120D','120日・強'],
    ['ETF 20日和60日收益散点图','ETF 20-day and 60-day return scatterplot','ETFの20日・60日リターン散布図'],
    ['右上角代表短中期同步上涨；圆点越大，20日平均成交额越高。点击圆点查看交易参数。','Upper right: positive short- and medium-term returns. Larger dots indicate higher 20-day average dollar volume. Select a dot for trade levels.','右上は短期・中期ともに上昇。点が大きいほど20日平均売買代金が多くなります。点を選ぶと取引の参考水準を表示します。'],
    ['综合动量排名','Composite momentum ranking','総合モメンタム順位'],
    ['评分主要比相对强弱，趋势只占几分，所以“条件不足”或“趋势破坏”的也可能排在前面。','The score mostly measures relative strength; trend adds only a few points, so ETFs marked “Mixed” or “Broken trend” can still rank high.','スコアは主に相対的な強さを測り、トレンドの加点はわずかです。そのため「条件未達」や「トレンド崩れ」でも上位に入ることがあります。'],
    ['回测年化9.7%，低于SPY的14.6%，仅供观察','Backtest 9.7% a year, SPY 14.6%. Not a signal','検証は年率9.7%、SPYは14.6%。観察用です'],
    ['回测2012–2026年：按这个评分每周持有前10名，对比一直持有SPY。这个页面适合观察市场强弱，不是买卖信号。','2012–2026 backtest: the top 10 by this score, held week by week, against simply holding SPY. Use this page to read market strength, not as a buy or sell signal.','2012–2026年の検証：このスコアの上位10本を毎週入れ替えて保有した場合と、SPYを持ち続けた場合の比較です。相場の強弱を見るためのページであり、売買シグナルではありません。'],
    ['金丝雀看EEM与AGG的13612W动量：','The canaries are the 13612W momentum of EEM and AGG: ','カナリアは EEM と AGG の13612Wモメンタムです：'],['0个为负是进攻，1个是半防守，2个是防守。','None negative is offensive, one is half defensive, two is defensive.','マイナスが0本なら攻め、1本なら半分守り、2本なら守り。'],
    ['价位只作观察参考。','Price levels are for observation only.','価格水準は観察用の目安です。'],['怎么看','How to read this','見方'],
    ['当前交易机会','Current trade setups','現在の取引候補'],
    ['回踩优先，突破确认；过热品种等待均值回归。','Watch pullbacks and confirm breakouts. Wait for extended ETFs to cool down.','押し目を観察し、ブレイクアウトを確認。過熱したETFは落ち着くまで待ちます。'],
    ['ETF 扫描明细','ETF scan results','ETFスキャン詳細'],
    ['代码','Ticker','銘柄コード'],['收盘','Close','終値'],['相对SPY','vs. SPY','対SPY'],['评分','Score','スコア'],['12-1动量','12-1M momentum','12-1Mモメンタム'],['Yahoo 不可用，已使用备用数据源 Stooq','Yahoo unavailable; using backup source Stooq','Yahoo が利用できないため予備ソース Stooq を使用'],['市场状态','Market regime','市場の状態'],['★ 自选','★ Watchlist','★ ウォッチリスト'],['ETF 详情','ETF details','ETF 詳細'],['显示全部列','Show all columns','すべての列を表示'],['只看主要列','Key columns only','主要な列のみ'],['各列含义','What the columns mean','各列の意味'],['百分位加权评分加减趋势分，可超过100','Percentile-weighted score plus trend adjustments; can exceed 100','パーセンタイル加重スコアにトレンド調整を加減。100を超えることがあります'],['5个交易日前到今天的名次变化','Rank change from 5 sessions ago to today','5営業日前から今日までの順位変化'],['12个月前到1个月前的涨跌幅，仅供参考','Return from 12 months ago to 1 month ago; reference only','12か月前から1か月前までの騰落率（参考）'],['按收益÷波动重算的评分排名，#1最好，仅供参考','Score rank recomputed with return ÷ volatility; #1 is best; reference only','リターン÷ボラティリティで再計算した順位。#1が最上位（参考）'],['14日平均真实波幅÷价格','14-day average true range ÷ price','14日ATR÷価格'],['60日收益减SPY的60日收益','60-day return minus SPY\'s 60-day return','60日リターン−SPYの60日リターン'],['20/60/120日收益在全部ETF中的百分位排名加权（0–100），再加减趋势分：多头排列+5、60日跑赢SPY+3、偏离均线过远−8，所以可能超过100。','Weighted percentile ranks of 20/60/120-day returns across all ETFs (0–100), plus trend adjustments: bullish alignment +5, beating SPY over 60 days +3, far above the 20-day average −8 — so it can exceed 100.','全ETF内での20/60/120日リターンのパーセンタイル順位の加重（0–100）に、上昇配列+5、60日でSPY超過+3、平均線からの乖離過大−8を加減するため、100を超えることがあります。'],['按评分排名，5个交易日前到今天的名次变化：↑上升、↓下降、=不变。','Change in score rank from 5 sessions ago to today: ↑ up, ↓ down, = unchanged.','スコア順位の5営業日前から今日までの変化：↑上昇、↓下降、=変化なし。'],['12个月前到1个月前的涨跌幅（跳过最近一个月）。仅供参考，不影响评分。','Return from 12 months ago to 1 month ago (skipping the latest month). Reference only; not part of the score.','12か月前から1か月前までの騰落率（直近1か月を除く）。参考値で、スコアには含みません。'],['同一套评分方法，但每段收益先除以同期波动；#1最好。仅供参考。','Same scoring, but each return is divided by its volatility first; #1 is best. Reference only.','同じスコア計算で、各リターンを同期間のボラティリティで割ったもの。#1が最上位（参考）。'],['14日平均真实波幅占价格的比例，衡量日常波动大小。','14-day average true range as a share of price — how much it typically moves in a day.','14日平均真の値幅の価格比。日々の値動きの大きさ。'],['60日收益减去SPY的60日收益。','60-day return minus SPY\'s 60-day return.','60日リターンからSPYの60日リターンを引いた値。'],['趋势向上，参与面广','Uptrend with broad participation','上昇トレンド・参加銘柄が広い'],['大盘在长期均线上方，但参与面偏窄','Index above its long-term average, but participation is narrow','指数は長期平均線の上だが参加銘柄は限定的'],['大盘跌破长期均线，防守为主','Index below its long-term average; defensive','指数は長期平均線を下回り、守り優先'],['多空分歧，趋势不明','Mixed signals; no clear trend','強弱が交錯し、方向感なし'],['短线动量扩散','Short-term momentum broadening','短期モメンタムが拡大'],['轮动为主','Rotation-driven','ローテーション中心'],['SPY 较200日均线','SPY vs. 200-day average','SPYの200日平均線比'],['站上200日均线','above their 200-day average','が200日平均線の上'],['站上50日均线','above their 50-day average','が50日平均線の上'],['高度相关：','Highly correlated: ','高い相関：'],['120日相关','120D correlation','120日相関'],['5日排名变化','5D rank change','5日間の順位変化'],['评分走势','Score trend','スコア推移'],['5日前','5D ago','5日前'],['20日前','20D ago','20日前'],['排名','Rank','順位'],['评分走势（20日）','Score trend (20D)','スコア推移（20日）'],['波动调整排名','Risk-adj. rank','リスク調整順位'],['状态','Setup','状態'],
    ['关闭详情','Close details','詳細を閉じる'],
    ['宽基','Broad market','市場全体'],['行业板块','Sectors','セクター'],['细分行业','Industries','業種'],['实物资产','Real assets','実物資産'],['主题','Thematic','テーマ'],['资源股','Resource equities','資源株'],['商品与另类','Commodities & alternatives','商品・オルタナティブ'],['因子','Factors','ファクター'],['债券','Bonds','債券'],['国际市场','International','海外市場'],
    ['动量成立','Momentum','モメンタム成立'],['强势·等回踩','Strong · wait for pullback','強い・押し目待ち'],
    ['扫描范围','Universe','対象銘柄'],['只 ETF','ETFs','本のETF'],['非杠杆代表性资产','Representative unleveraged assets','非レバレッジ型の代表的資産'],
    ['20日上涨','Up over 20 days','20日で上昇'],['120日上涨','Up over 120 days','120日で上昇'],['60日上涨','Up over 60 days','60日で上昇'],['短线宽度','short-term breadth','短期の上昇比率'],['中期宽度','medium-term breadth','中期の上昇比率'],['多头排列','Bullish alignment','上昇配列'],
    ['多数资产仍保留120日涨幅，但短线参与度不足，当前更像结构性轮动。','Most assets retain their 120-day gains, but short-term participation is limited, suggesting selective rotation.','多くの資産は120日間の上昇を維持していますが、短期の上昇銘柄は限られ、選別的な資金移動が見られます。'],
    ['不同周期宽度较为接近，趋势扩散相对均衡。','Breadth is relatively similar across periods, with a more balanced spread of trends.','期間ごとの上昇比率は比較的近く、トレンドの広がりは均衡しています。'],
    ['没有符合条件的 ETF','No matching ETFs','条件に合うETFはありません'],
    ['回踩区','Pullback zone','押し目ゾーン'],['突破触发','Breakout trigger','ブレイク水準'],['失效参考','Invalidation level','無効化の参考水準'],
    ['综合动量评分','Composite momentum score','総合モメンタムスコア'],
    ['60日相对SPY','60-day return vs. SPY','60日リターン（対SPY）'],['ATR / 价格','ATR / price','ATR / 価格'],['距120日高点','From 120-day high','120日高値からの乖離'],
    ['等待价格进入回踩观察区 ','Watch for price to enter the pullback zone ','価格が押し目ゾーン '],['，观察是否止跌。',', then look for stabilization.',' に入り、下げ止まるかを確認します。'],
    ['趋势延续的突破触发参考为 ','The breakout reference for trend continuation is ','トレンド継続のブレイク参考水準は '],
    ['结构失效参考 ','Structural invalidation reference: ','トレンド構造の無効化参考水準：'],['；当前至该位置约 ','; distance from current price: ','。現在値からの距離：'],
    ['快照信息 HTTP','Snapshot metadata HTTP','スナップショット情報 HTTP'],
    ['页面正在更新，请刷新后重试','The page is updating. Please refresh and try again.','ページを更新中です。再読み込みしてください。'],
    ['快照日期或数量不一致','Snapshot date or record count mismatch','スナップショットの日付または件数が一致しません'],
    ['数据截止','Data through','データ基準日'],['日线','daily bars','日足'],['只完整','complete','件・完全'],['更新时间','Updated','更新日時'],['更新 ','Updated ','更新 '],['东京时间','Tokyo time (UTC+9)','東京時間（UTC+9）'],
    ['最近成功快照','Last successful snapshot','最終成功スナップショット'],
    ['分红/拆股复权，美股交易日次日东京07:00起更新，Yahoo数据未定稿时15:00补抓','Dividend/split adjusted; updated from 07:00 Tokyo after each US trading day; retried at 15:00 if Yahoo has not settled the bar','配当・株式分割調整済み。米国取引日の翌日東京07:00から更新（Yahooのデータ未確定時は15:00に再取得）'],['本地快照','Imported local snapshot','ローカル取込スナップショット'],
    ['已超过4天未更新，请查看运行记录','No update for over 4 days. Check the run history.','4日以上更新されていません。実行履歴を確認してください。'],['数据载入失败','Unable to load data','データを読み込めませんでした'],
    ['基金介绍与持仓','Fund profile and holdings','ファンド概要と保有銘柄'],['暂无可核验资料。','No verifiable information available.','確認可能な情報がありません。'],['正在读取基金资料…','Loading fund information…','ファンド情報を読み込み中…'],
    ['本次获取未成功，保留此前资料','Refresh failed; previously retrieved information retained','取得に失敗したため、以前の情報を表示しています'],['来源标注日期','Source-reported date','情報元の記載日'],
    ['来源未披露持仓日期，无法确认是否为最新持仓','The source does not disclose a holdings date; freshness cannot be confirmed.','情報元が保有銘柄の基準日を公開していないため、最新情報かは確認できません。'],
    ['此类产品可能通过实物、期货或抵押资产提供敞口，不能把股票持仓表视为完整风险敞口。','These products may hold physical assets, futures or collateral. An equity holdings table does not represent their full exposure.','現物資産、先物、担保資産などを通じて投資する商品です。株式の保有一覧だけではリスク全体を把握できません。'],
    ['债券ETF的主要风险还包括久期和信用质量，前十大证券不足以代表完整组合。','Bond ETF risks also depend on duration and credit quality. The top ten securities do not describe the entire portfolio.','債券ETFのリスクにはデュレーションや信用力も関係します。上位10銘柄だけでは全体像を把握できません。'],
    ['持仓权重反映披露时点，不能从权重变化直接推断基金主动买卖。','Weights reflect the disclosure date. Changes in weights alone do not establish that the fund bought or sold a holding.','比率は開示時点のものです。比率の変化だけでファンドの売買を判断することはできません。'],
    ['基金介绍来源','Fund profile source','ファンド概要の情報元'],['基金介绍','Fund profile','ファンド概要'],['管理机构待补充','Manager unavailable','運用会社の情報なし'],['分类待补充','Category unavailable','分類情報なし'],
    ['查看基金策略说明（英文原文）','Read the fund strategy (English source text)','運用方針を読む（英語原文）'],['策略说明暂缺。','Strategy description unavailable.','運用方針の説明は未取得です。'],['资料获取','Profile retrieved','概要の取得日'],
    ['最多展示10项','Up to 10 holdings','最大10件'],['主要持仓','Major holdings','主な保有銘柄'],['获取已超过7天','Retrieved over 7 days ago','取得から7日以上経過'],['获取日期','Retrieved','取得日'],['持仓来源','Holdings source','保有銘柄の情報元'],['ARK 官方','ARK official','ARK公式'],
    ['权重以整个基金为分母，未将前十大重新归一化。','Weights are percentages of the entire fund; the top holdings have not been rescaled to 100%.','比率の分母はファンド全体です。表示銘柄の合計を100%に換算していません。'],
    ['当前来源未提供可用持仓明细，不代表基金没有持仓。','This source provides no usable holdings data. This does not mean the fund has no holdings.','情報元から利用可能な保有明細を取得できません。保有資産がないという意味ではありません。'],
    ['交易前补充检查','Before trading','取引前の確認'],['20日平均成交额','20-day avg. dollar volume','20日平均売買代金'],['20日年化波动率','20-day annualized volatility','20日年率換算ボラティリティ'],
    ['成交额不等于买卖价差。实时价差、折溢价和其他持仓重叠尚未接入；模型失效位不保证成交价格。动量评分是样本内排序，不是胜率。','Dollar volume is not the bid–ask spread. Live spreads, premiums/discounts and portfolio overlap are not connected. The invalidation level is not a guaranteed execution price. The momentum score ranks this universe; it is not a win probability.','売買代金と売買スプレッドは異なります。リアルタイムのスプレッド、乖離率、保有銘柄の重複は未対応です。無効化水準での約定は保証されません。モメンタムスコアは対象銘柄内の順位であり、勝率ではありません。'],
    ['主动管理的创新主题股票ETF，关注颠覆性技术相关公司。持仓可跨行业及国家，组合集中，收益对成长股估值与经理选股较敏感。','An actively managed innovation equity ETF focused on disruptive technology companies. Holdings span industries and countries. Its concentrated portfolio is sensitive to growth-stock valuations and the manager’s stock selection.','破壊的技術に関連する企業に投資する、アクティブ運用のイノベーション株式ETFです。業種・国をまたぐ集中型ポートフォリオで、成長株の評価や運用者の銘柄選択の影響を受けやすい特徴があります。'],
    ['未提供','Not provided','未提供'],['名称待补充','Name unavailable','名称未取得'],
    ['资产组强弱','Group Strength','資産グループの強弱'],['评分中位数','Median score','スコア中央値'],['按组内评分中位数排序；收益为组内中位数。点击一组只看该组，再点一次取消。','Sorted by the median score within each group; returns are group medians. Click a group to show only it; click again to clear.','グループ内スコアの中央値順。リターンはグループ内の中央値です。クリックでそのグループのみ表示、もう一度で解除。'],
    ['相对 SPY 轮动图','Rotation vs SPY','SPY に対するローテーション'],['图表视图','Chart view','チャート表示'],['ETF 相对SPY轮动散点图','ETF rotation scatter plot versus SPY','SPY に対する ETF ローテーション散布図'],['ETF 20日和60日收益散点图','ETF 20-day vs 60-day return scatter plot','ETF 20日・60日リターン散布図'],
    ['圆心是SPY。越靠右，相对SPY的强弱比值越高于其50日均值；越靠上，10日内变强越多；离圆心越远，偏离SPY越大。尾迹是评分靠前几只过去4周的位置，每周一个点；指向任意圆点可看它的尾迹。箭头是常见的轮动方向：改善→领先→转弱→落后。','SPY is the centre. Further right: the ETF/SPY price ratio is further above its 50-day average. Higher: it strengthened more over 10 days. Further out: a bigger gap from SPY. Trails show the top-scoring names over the past 4 weeks, one point per week; point at any other dot to see its trail. The arrows mark the usual direction of rotation: Improving, Leading, Weakening, Lagging.','中心は SPY。右ほど ETF/SPY の価格比率が50日平均を上回り、上ほど10日間で強まり、外側ほど SPY からの乖離が大きくなります。軌跡はスコア上位銘柄の過去4週間の位置で週1点。他の点にカーソルを合わせるとその軌跡を表示します。矢印は一般的なローテーションの向き（改善→先行→減速→劣後）です。'],
    ['相对趋势（较50日均值）→','Relative trend (vs 50-day average) →','相対トレンド（50日平均比）→'],
    ['相对SPY的轮动象限：领先、转弱、落后、改善','Rotation quadrant versus SPY: Leading, Weakening, Lagging, Improving','SPY に対するローテーション象限：先行・減速・劣後・改善'],
    ['相对SPY的强弱比值在其50日均值之上为“强”、之下为“弱”；再看这个位置10日内是在变强还是变弱：强且变强=领先，强但变弱=转弱，弱且变弱=落后，弱但变强=改善。仅供参考，不影响评分。','The ETF/SPY price ratio is “strong” above its 50-day average and “weak” below it; then check whether that position strengthened or weakened over 10 days. Strong and strengthening = Leading, strong but weakening = Weakening, weak and weakening = Lagging, weak but strengthening = Improving. Reference only; does not affect the score.','ETF/SPY の価格比率が50日平均より上なら「強」、下なら「弱」。さらにその位置が10日間で強まったか弱まったかを見ます。強・強まる＝先行、強・弱まる＝減速、弱・弱まる＝劣後、弱・強まる＝改善。参考値でスコアには影響しません。'],
    ['(12×1个月收益 + 4×3个月 + 2×6个月 + 12个月) ÷ 4，相当于年化口径，近期权重更高。高于BIL（国库券）即“跑赢国库券”。仅供参考。','(12×1-month return + 4×3-month + 2×6-month + 12-month) ÷ 4, an annualized figure that weights recent months more. Above BIL (T-bills) counts as “beat T-bills”. Reference only.','(12×1か月リターン + 4×3か月 + 2×6か月 + 12か月) ÷ 4。年率換算に相当し、直近ほど重み大。BIL（短期国債）を上回れば「短期国債超え」。参考値です。'],['13612W动量（年化）','13612W momentum (annualized)','13612Wモメンタム（年率）'],
    ['Keller DAA：EEM与AGG的13612W动量','Keller DAA: 13612W momentum of EEM and AGG','Keller DAA：EEM と AGG の13612Wモメンタム'],['13612W动量高于BIL（1–3个月国库券）','13612W momentum above BIL (1–3 month T-bills)','13612WモメンタムがBIL（1–3か月短期国債）を上回る'],
    ['动量为负','negative','がマイナス'],['金丝雀','Canaries','カナリア'],['半防守','half defensive','半分守り'],['进攻','offensive','攻め'],['防守','defensive','守り'],
    ['跑赢国库券','beat T-bills','短期国債超え'],['高于BIL','Above BIL','BILより上'],['低于BIL','Below BIL','BILより下'],
    ['相对SPY轮动','Rotation vs SPY','対SPYローテーション'],['相对动量（10日）','Relative momentum (10D)','相対モメンタム（10日）'],['相对趋势','Relative trend','相対トレンド'],['13612W动量','13612W momentum','13612Wモメンタム'],
    ['相对SPY：','vs SPY: ','対SPY：'],['领先+改善','Leading + Improving','先行+改善'],
    ['领先','Leading','先行'],['改善','Improving','改善'],['转弱','Weakening','減速'],['落后','Lagging','劣後'],['基准','Benchmark','ベンチマーク'],
    ['收益','Returns','リターン'],['轮动','Rotation','ローテーション'],
    ['20日收益','20-day return','20日リターン'],['60日收益','60-day return','60日リターン'],['120日收益','120-day return','120日リターン'],
    ['20日','20D','20日'],['60日','60D','60日'],['120日','120D','120日']
  ];
  const names = [
    ['标普500 ETF','S&P 500 ETF','S&P 500 ETF'],['纳斯达克100 ETF','Nasdaq-100 ETF','NASDAQ 100 ETF'],['道琼斯工业平均 ETF','Dow Jones Industrial Average ETF','ダウ工業株30種 ETF'],['罗素2000 ETF','Russell 2000 ETF','ラッセル2000 ETF'],['标普中型股400 ETF','S&P MidCap 400 ETF','S&P中型株400 ETF'],['标普500等权 ETF','S&P 500 Equal Weight ETF','S&P 500 均等加重 ETF'],['美国全市场 ETF','Total US Stock Market ETF','米国株式市場全体 ETF'],
    ['科技精选行业 ETF','Technology Select Sector ETF','テクノロジー・セクター ETF'],['通信服务精选行业 ETF','Communication Services Select Sector ETF','通信サービス・セクター ETF'],['可选消费精选行业 ETF','Consumer Discretionary Select Sector ETF','一般消費財・セクター ETF'],['工业精选行业 ETF','Industrial Select Sector ETF','資本財・セクター ETF'],['金融精选行业 ETF','Financial Select Sector ETF','金融セクター ETF'],['能源精选行业 ETF','Energy Select Sector ETF','エネルギー・セクター ETF'],['材料精选行业 ETF','Materials Select Sector ETF','素材セクター ETF'],['必需消费精选行业 ETF','Consumer Staples Select Sector ETF','生活必需品セクター ETF'],['医疗保健精选行业 ETF','Health Care Select Sector ETF','ヘルスケア・セクター ETF'],['房地产精选行业 ETF','Real Estate Select Sector ETF','不動産セクター ETF'],['公用事业精选行业 ETF','Utilities Select Sector ETF','公益事業セクター ETF'],
    ['VanEck 半导体 ETF','VanEck Semiconductor ETF','VanEck 半導体 ETF'],['iShares 半导体 ETF','iShares Semiconductor ETF','iShares 半導体 ETF'],['北美科技软件 ETF','North American Tech-Software ETF','北米テクノロジー・ソフトウェア ETF'],['First Trust 网络安全 ETF','First Trust Cybersecurity ETF','First Trust サイバーセキュリティ ETF'],['First Trust 云计算 ETF','First Trust Cloud Computing ETF','First Trust クラウドコンピューティング ETF'],['全球机器人与人工智能 ETF','Global Robotics & AI ETF','世界ロボティクス・AI ETF'],['全球机器人与自动化 ETF','Global Robotics & Automation ETF','世界ロボティクス・自動化 ETF'],['ARK 创新 ETF','ARK Innovation ETF','ARK イノベーション ETF'],['iShares 生物科技 ETF','iShares Biotechnology ETF','iShares バイオテクノロジー ETF'],['标普生物科技 ETF','S&P Biotech ETF','S&P バイオテクノロジー ETF'],['标普区域银行 ETF','S&P Regional Banking ETF','S&P 地方銀行 ETF'],['标普银行 ETF','S&P Bank ETF','S&P 銀行 ETF'],['美国航空航天与国防 ETF','US Aerospace & Defense ETF','米国航空宇宙・防衛 ETF'],['Invesco 航空航天与国防 ETF','Invesco Aerospace & Defense ETF','Invesco 航空宇宙・防衛 ETF'],['标普零售 ETF','S&P Retail ETF','S&P 小売 ETF'],['美国运输业 ETF','US Transportation ETF','米国運輸 ETF'],['全球航空业 ETF','Global Airlines ETF','世界航空会社 ETF'],
    ['SPDR 黄金信托','SPDR Gold Trust','SPDR ゴールド・トラスト'],['iShares 白银信托','iShares Silver Trust','iShares シルバー・トラスト'],['VanEck 黄金矿业 ETF','VanEck Gold Miners ETF','VanEck 金鉱株 ETF'],['VanEck 小型黄金矿业 ETF','VanEck Junior Gold Miners ETF','VanEck 中小型金鉱株 ETF'],['全球铜矿 ETF','Global Copper Miners ETF','世界銅鉱株 ETF'],['全球铀产业 ETF','Global Uranium ETF','世界ウラン関連 ETF'],['Invesco 太阳能 ETF','Invesco Solar ETF','Invesco 太陽光エネルギー ETF'],['全球清洁能源 ETF','Global Clean Energy ETF','世界クリーンエネルギー ETF'],['Invesco 综合商品基金','Invesco Broad Commodity Fund','Invesco 総合商品ファンド'],['Invesco 农产品基金','Invesco Agriculture Fund','Invesco 農産物ファンド'],['美国石油基金','United States Oil Fund','米国石油ファンド'],['美国天然气基金','United States Natural Gas Fund','米国天然ガスファンド'],
    ['美国股票动量因子 ETF','US Equity Momentum Factor ETF','米国株モメンタム・ファクター ETF'],['美国股票质量因子 ETF','US Equity Quality Factor ETF','米国株クオリティ・ファクター ETF'],['美国股票低波动 ETF','US Minimum Volatility ETF','米国株低ボラティリティ ETF'],['美国股票价值因子 ETF','US Equity Value Factor ETF','米国株バリュー・ファクター ETF'],['Vanguard 成长股 ETF','Vanguard Growth ETF','Vanguard グロース ETF'],['Vanguard 价值股 ETF','Vanguard Value ETF','Vanguard バリュー ETF'],['罗素1000成长股 ETF','Russell 1000 Growth ETF','ラッセル1000 グロース ETF'],['罗素1000价值股 ETF','Russell 1000 Value ETF','ラッセル1000 バリュー ETF'],
    ['20年以上美国国债 ETF','20+ Year US Treasury ETF','米国長期国債20年超 ETF'],['7–10年美国国债 ETF','7–10 Year US Treasury ETF','米国国債7–10年 ETF'],['1–3年美国国债 ETF','1–3 Year US Treasury ETF','米国国債1–3年 ETF'],['美元高收益公司债 ETF','USD High Yield Corporate Bond ETF','米ドル建てハイイールド社債 ETF'],['美元投资级公司债 ETF','USD Investment Grade Corporate Bond ETF','米ドル建て投資適格社債 ETF'],['美国通胀保值国债 ETF','US Inflation-Protected Treasury ETF','米国物価連動国債 ETF'],
    ['发达市场（美加除外）ETF','Developed Markets ex-US/Canada ETF','先進国（米国・カナダ除く）ETF'],['新兴市场 ETF','Emerging Markets ETF','新興国市場 ETF'],['日本股票 ETF','Japan Equity ETF','日本株 ETF'],['韩国股票 ETF','South Korea Equity ETF','韓国株 ETF'],['台湾股票 ETF','Taiwan Equity ETF','台湾株 ETF'],['印度股票 ETF','India Equity ETF','インド株 ETF'],['中国股票 ETF','China Equity ETF','中国株 ETF'],['中国大型股 ETF','China Large-Cap ETF','中国大型株 ETF'],['欧洲股票 ETF','Europe Equity ETF','欧州株 ETF'],['巴西股票 ETF','Brazil Equity ETF','ブラジル株 ETF'],['First Trust 道琼斯互联网 ETF','First Trust Dow Jones Internet ETF','First Trust ダウ・ジョーンズ・インターネット ETF'],['iShares 美国医疗器械 ETF','iShares US Medical Devices ETF','iShares 米国医療機器 ETF'],['iShares 美国住宅建筑 ETF','iShares US Home Construction ETF','iShares 米国住宅建設 ETF'],['标普油气开采与生产 ETF','S&P Oil & Gas Exploration & Production ETF','S&P 石油・ガス探査・生産 ETF'],['VanEck 油服 ETF','VanEck Oil Services ETF','VanEck 石油サービス ETF'],['标普金属与采矿 ETF','S&P Metals & Mining ETF','S&P 金属・鉱業 ETF'],['美国铜指数基金','United States Copper Index Fund','米国銅インデックス・ファンド'],['iShares 比特币信托 ETF','iShares Bitcoin Trust ETF','iShares ビットコイン・トラスト ETF'],['Invesco 美元指数看涨基金','Invesco DB US Dollar Index Bullish Fund','Invesco 米ドル指数ブル・ファンド'],['Schwab 美国红利 ETF','Schwab US Dividend Equity ETF','Schwab 米国配当株 ETF'],['罗素2000成长股 ETF','Russell 2000 Growth ETF','ラッセル2000 グロース ETF'],['罗素2000价值股 ETF','Russell 2000 Value ETF','ラッセル2000 バリュー ETF'],['1–3个月美国国库券 ETF','1–3 Month US Treasury Bill ETF','米国短期国債1–3カ月 ETF'],['iShares 美国综合债券 ETF','iShares Core US Aggregate Bond ETF','iShares 米国総合債券 ETF'],['美元新兴市场债 ETF','USD Emerging Markets Bond ETF','米ドル建て新興国債券 ETF'],['德国股票 ETF','Germany Equity ETF','ドイツ株 ETF'],['中国互联网 ETF','China Internet ETF','中国インターネット ETF']
  ];
  const dictionary = new Map([...entries, ...names].map(([zh,en,ja]) => [zh,{en,zh,ja}]));
  const pattern = new RegExp([...dictionary.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  let language='en';
  try { const saved=localStorage.getItem('orbit-language'); if(['en','zh','ja'].includes(saved))language=saved; } catch {}
  const records=new WeakMap();
  function translate(text, lang=language) {
    if(lang==='zh')return text;
    return text.replace(pattern,key=>dictionary.get(key)[lang]).replace(/显示 (\d+) \/ (\d+) 只/g,(_,a,b)=>lang==='en'?`Showing ${a} / ${b} ETFs`:`${b}本中${a}本を表示`)
      .replace(/已展示 (\d+) 项合计权重/g,(_,n)=>lang==='en'?`Combined weight of ${n} shown holdings`:`表示中の${n}銘柄の合計比率`)
      .replace(/(\d+)日/g,(_,n)=>lang==='en'?`${n}D`:`${n}日`)
      .replace(/。(?=\S)/g,lang==='en'?'. ':'。').replace(/。/g,lang==='en'?'.':'。')
      .replace(/，/g,lang==='en'?', ':'、').replace(/[：（）]/g,c=>lang==='en'?{'：':': ','（':' (','）':')'}[c]:c);
  }
  // Translate complete phrases before substituting numeric day labels.
  function localized(text,lang=language) {
    if(lang==='zh')return text;
    return translate(text,lang);
  }
  function update(node,key,get,set) {
    let slots=records.get(node);if(!slots){slots={};records.set(node,slots);}
    const value=get(), prior=slots[key];
    const source=prior&&value===prior.output?prior.source:value;
    const output=localized(source);slots[key]={source,output};if(output!==value)set(output);
  }
  function walk(root) {
    if(root.nodeType===Node.TEXT_NODE){
      if(root.parentElement?.closest('script,style,[data-language-control],[data-source-text]'))return;
      update(root,'text',()=>root.nodeValue,v=>root.nodeValue=v);return;
    }
    if(root.nodeType!==Node.ELEMENT_NODE)return;
    if(root.matches('script,style,[data-language-control],[data-source-text]'))return;
    for(const attr of ['placeholder','aria-label','title'])if(root.hasAttribute(attr))update(root,attr,()=>root.getAttribute(attr),v=>root.setAttribute(attr,v));
    for(const child of root.childNodes)walk(child);
  }
  const observer=new MutationObserver(changes=>{
    observer.disconnect();
    for(const change of changes){if(change.type==='childList')change.addedNodes.forEach(walk);else walk(change.target);}
    observe();
  });
  function observe(){observer.observe(document.body,{childList:true,subtree:true,characterData:true});}
  function setLanguage(lang){
    if(!['en','zh','ja'].includes(lang))return;
    language=lang;try{localStorage.setItem('orbit-language',lang);}catch{}
    document.documentElement.lang=lang==='zh'?'zh-CN':lang;
    observer.disconnect();walk(document.body);observe();
    const names={en:'English',zh:'中文',ja:'日本語'},order=['en','zh','ja'],next=order[(order.indexOf(lang)+1)%order.length];
    const btn=document.getElementById('langCycle'),lab=document.getElementById('langLabel');
    if(lab){lab.textContent=names[lang];lab.lang=lang==='zh'?'zh-CN':lang;}
    if(btn){btn.dataset.next=next;btn.setAttribute('aria-label',`Language: ${names[lang]}. Switch to ${names[next]}`);btn.title='English → 中文 → 日本語';}
  }
  window.orbitI18n={setLanguage,localized,searchNames:source=>[source,...['en','ja'].map(l=>localized(source,l))].join(' ')};
  document.getElementById('langCycle')?.addEventListener('click',e=>setLanguage(e.currentTarget.dataset.next));
  setLanguage(language);
})();
