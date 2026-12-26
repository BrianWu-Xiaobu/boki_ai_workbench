// Same renderer for the workspace, offline HTML and A4 export.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderReport(d,print=false){
 const fmt=(n,k=2)=>n==null?'—':n.toLocaleString('zh-CN',{maximumFractionDigits:k});
 const number=v=>{const s=String(v??'').replace(/[,，\s]/g,'').replace(/%$/,'');return /^[-+]?\d+(\.\d+)?$/.test(s)&&isFinite(+s)?+s:null};
 const T=d.tabs,raw=T.flatMap(t=>t.fields.map(([k,v])=>({k,v,t:t.tab})));
 const field=re=>raw.find(f=>re.test(f.k)&&!d.conflicts.some(s=>s.includes(f.k))&&!/^(--|—|未知|暂无)/.test(f.v));
 const val=re=>field(re)?.v, n=re=>number(val(re));
 const ref=re=>{let f=field(re);return f&&f.t+' › '+f.k+' · '+f.v};
 const money=re=>{const f=field(re);if(!f||number(f.v)==null)return null;return /万元/.test(f.k)?number(f.v):/[(（]元[)）]/.test(f.k)?number(f.v)/10000:null};
 const tableOf=(tab,re)=>T.find(t=>t.tab===tab)?.tables.find(t=>t[0].some(c=>re.test(c)))||[];
 const present=arr=>arr.filter(Boolean).join('。');
 const htmlList=arr=>arr.length?'<ul>'+arr.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'<p class="dim">暂无可确认的项目</p>';
 const details=(title,body)=>'<details'+(print===true?' open':'')+'><summary>'+esc(title)+'</summary>'+body+'</details>';
 const basis=(text,refs=[])=>'<div class="lx-basis">'+esc(text)+(refs.some(Boolean)?details('来源与计算',htmlList(refs.filter(Boolean))):'')+'</div>';
 const claim=(str,tone='')=>'<div class="claim '+tone+'">'+esc(str)+'</div>';
 const big=(v,u='',tone='')=>v==null?'<div class="nodata">待核实</div>':'<div class="big '+tone+'">'+esc(v)+'<small>'+esc(u)+'</small></div>';
 const chips=items=>'<div class="chips">'+items.filter(Boolean).map(([s,c])=>'<span class="lx-chip '+(c||'')+'">'+esc(s)+'</span>').join('')+'</div>';
 const calc='<span class="calc">计算</span>';
 let seq=0;
 const ids=q=>Array.from({length:q},()=>'<i>'+String(++seq).padStart(2,'0')+'</i>').join('');
 const card=(size,name,q,body)=>'<article class="card s'+size+'"><div class="k">'+ids(q)+name+'</div>'+body+'</article>';
 const section=(id,title,subtitle,body)=>'<section class="gut" id="'+id+'"><div class="in"><div class="sh"><h2>'+title+'</h2><p>'+subtitle+'</p></div>'+body+'</div></section>';
 const table=rows=>'<div class="scroll"><table>'+rows.map((row,i)=>(i?'':'<thead>')+'<tr>'+row.map(c=>i?'<td>'+esc(c)+'</td>':'<th>'+esc(c)+'</th>').join('')+'</tr>'+(i?'':'</thead>')).join('')+'</table></div>';
 const short=d.name.replace(/（虚构）$/,'').replace(/(股份有限|有限责任|有限)公司$/,'')||d.name;
 const suffix=short.match(/供应链科技$|供应链$|精密制造$|制造$|生物科技$|信息技术$|科技$|贸易$|工业$/)?.[0];
 const cut=suffix&&short.length>suffix.length?short.length-suffix.length:Math.max(1,Math.floor(short.length/2));
 const dateYear=parseInt(d.date,10);
 function annual(tab){
  const rows=tableOf(tab,/^月份$/),sums=rows.find(r=>r[0]==='年度汇总');
  if(!sums||!dateYear)return [];
  return rows[0].map((year,i)=>({year:parseInt(year,10),v:number(sums[i]),i})).filter(x=>x.year>=1900&&x.year<dateYear&&x.v!=null&&Array.from({length:12},(_,i)=>number(rows.find(r=>r[0]===i+1+'月')?.[x.i])).every(v=>v!=null)).sort((a,b)=>a.year-b.year).slice(-2);
 }
 const years=annual('发票信息'),taxYears=annual('纳税信息');
 const inv=i=>new RegExp('近'+i+'个?月开票金额'),amount=money(inv(12));
 const changes=[12,6,3].map(m=>[m,n(new RegExp('近'+m+'(?:个?月)?开票环比增长率'))]).filter(x=>x[1]!=null);
 const latest=changes.at(-1);
 const ops=years.map(x=>[x.year+' 年',x.v/120000,x.v+' 元 ÷ 10000 ÷ 12']);
 for(const i of [...(years.length?[]:[12]),3,1]){
  let v=money(inv(i));if(v!=null)ops.push(['近 '+i+' 个月',v/i,ref(inv(i))+'，'+fmt(v,4)+' 万元 ÷ '+i]);
 }
 const ceiling=Math.max(1,...ops.map(x=>Math.abs(x[1])));
 const chart='<div class="opchart"><div class="k">月均开票（万元）'+calc+'</div><div class="lx-chart" style="grid-template-columns:repeat('+Math.max(1,ops.length)+',minmax(0,1fr))">'+ops.map(([l,v])=>'<div class="b '+(l.startsWith('近')?(latest?.[1]<0?'cool':'hot'):'')+'"><span class="v">'+fmt(v,1)+'</span><span class="bar" style="--fraction:'+Math.abs(v)/ceiling+'"></span><span class="l">'+l+'</span></div>').join('')+'</div></div>';
 const trend=latest?'近 '+latest[0]+' 个月开票环比'+(latest[1]===0?'持平':(latest[1]<0?'下降 ':'增长 ')+fmt(Math.abs(latest[1]))+'%'):'';
 const opClaim=years.length===2&&years.every(y=>y.v>0)?'连续两个完整年度均有开票记录。':amount!=null?'近 12 个月开票 '+fmt(amount)+' 万元。':'缺少可核实的完整开票期间。';
 let cards=card(6,'经营规模与趋势',Number(years.length>0||amount!=null)+Number(!!latest),
 '<div class="lx-split"><div class="opcopy">'+claim(opClaim)+(trend?claim(trend+'。',latest[1]<0?'neg':latest[1]>0?'pos':''):'')+
 chips(changes.map(([m,v])=>['近 '+m+' 月 '+(v>0?'+':'')+fmt(v)+'%',v<0?'neg':v>0?'pos':'']))+
 basis(present([...years.map(x=>x.year+' 年开票 '+fmt(x.v/10000)+' 万元'),amount!=null&&'近 12 个月开票 '+fmt(amount)+' 万元',n(/最大连续未开票/)!=null&&'最长未开票间隔 '+n(/最大连续未开票/)+' 天',n(/参保人数/)!=null&&'参保 '+n(/参保人数/)+' 人']),[...ops.map(([l,v,r])=>l+' · '+r+' ≈ '+fmt(v,1)+' 万元/月'),ref(/最大连续未开票/),ref(/参保人数/),...raw.filter(x=>x.k.includes('环比增长率')).map(x=>x.t+' › '+x.k+' '+x.v)])+'</div>'+(ops.length?chart:'')+'</div>');
 const stack=items=>'<div class="stack" role="img" aria-label="'+esc(items.map(i=>i[0]+' '+i[3]).join('，'))+'">'+items.map(([,v,c])=>'<span style="width:'+v+'%;background:'+c+'"></span>').join('')+'</div><div class="legend">'+items.map(([l,,c,s])=>'<div><em style="background:'+c+'"></em><span title="'+esc(l)+'">'+esc(l)+'</span><b>'+esc(s)+'</b></div>').join('')+'</div>';
 const parties=[];
 for(const client of [true,false]){
  const who=client?'客户':'供应商',k=client?3:10,tab=tableOf('供应商信息',new RegExp(who+'名称'));
  const idx=key=>tab[0]?.findIndex(x=>x.includes(key)),rows=tab.slice(1,k+1);
  const names=rows.map(r=>r[idx(who+'名称')]),v=rows.map(r=>number(r[idx('金额占比')]));
  const allNames=tab.slice(1).map(r=>r[idx(who+'名称')]).filter(x=>x&&!/^(--|—|暂无|未知|未提供)/.test(x));
  const same=new Set(allNames.map(x=>String(x||'').replace(/\s/g,'').replace(/（/g,'(').replace(/）/g,')'))).size!==allNames.length;
  const sum=Math.round(v.reduce((a,b)=>a+b,0)*1e6)/1e6;
  const ok=rows.length===k&&!same&&names.every(x=>x&&!/^(--|—|暂无|未知|未提供)/.test(x))&&v.every((x,i)=>x!=null&&x>=0&&x<=100&&number(rows[i][idx('排名')])===i+1)&&sum<=100;
  const top=ok?sum:null;parties.push(top);
  const tone=client&&top>=50?'neg':'';
  const shade=tone?'var(--bad)':'var(--accent)';
  const graphic=client&&ok?stack([...names.map((name,i)=>[name,v[i],i?'color-mix(in srgb,'+shade+' '+(i===1?65:40)+'%,var(--bar))':shade,fmt(v[i])+'%']),['其他客户',100-sum,'var(--bar)',fmt(100-sum)+'%']]):'';
  const count=n(/近12个?月下游客户数量/),quarter=n(/近3个?月下游客户统计/);
  const note=client?present([count!=null&&'近 12 个月下游客户 '+count+' 家',quarter!=null&&'近 3 个月 '+quarter+' 家']):'当前列表可见 '+Math.max(0,tab.length-1)+' 行';
  cards+=card(client?4:2,who,Number(ok)+Number(client&&count!=null),big(ok?fmt(sum):null,'%',tone)+
   claim(ok?(client?'前三大客户贡献':'前十大供应商占')+(sum>50?'超过一半':sum===50?'一半':'不到一半')+(client?'的销售额。':'的采购额。'):same?'明细存在同名记录，需核对交易主体。':'排名或占比不完整，暂不合计。')+graphic+
   basis(present([ok&&'第一大'+who+'占 '+fmt(v[0])+'%',note]),[ok&&'供应商信息 › '+who+'表第 1–'+k+' 行，展示值相加 '+v.join('% + ')+'% ≈ '+fmt(sum)+'%',client&&ref(/近12个?月下游客户数量/),client&&ref(/近3个?月下游客户统计/)]));
 }
 const [cust,sup]=parties,ratio=n(/负债率/),profit=money(/营业利润额/),margin=n(/营业净利率/);
 const debt=d.charts.find(c=>c.title==='年报资产构成')?.bars;
 const debtRatio=debt&&amount>0?debt[0].v/amount*100:null;
 const times=debt&&profit>0&&field(/营业利润额/)?.k.includes('去年年报')?debt[0].v/profit:null;
 const debtText=ratio==null?'缺少年报负债率。':ratio>100||ratio<0?'负债率超出 0–100%，先核对年报。':ratio>50?'负债占资产的一半以上。':'负债占资产的比例未超过一半。';
 cards+=card(3,'负债',Number(ratio!=null),big(ratio==null?null:fmt(ratio),'%',ratio>100||ratio<0?'amber':ratio>50?'neg':'')+claim(debtText)+
 (debt?stack([['负债总额',ratio,'var(--bad)',fmt(debt[0].v)+' 万'],['所有者权益',100-ratio,'var(--good)',fmt(debt[1].v)+' 万']]):'')+
 basis(present([debtRatio!=null&&'年报负债约为近 12 个月开票额的 '+fmt(debtRatio)+'%',times!=null&&'约为同年营业利润的 '+fmt(times,1)+' 倍',!debt&&(val(/资产金额|资产总额/)!=null&&money(/资产金额|资产总额/)==null?'资产单位或数值待核实，未推算负债':'缺少同口径可计算数据')]),[ref(/负债率/),ref(/资产金额|资产总额/),debt?.[0].ref,debtRatio!=null&&fmt(debt[0].v,4)+' ÷ '+fmt(amount,4)+' × 100%（年末时点与滚动期间）',times!=null&&fmt(debt[0].v,4)+' ÷ '+fmt(profit,4)+' ≈ '+fmt(times,1)]));
 cards+=card(3,'盈利',Number(margin!=null||profit!=null),big(margin==null?null:fmt(margin),'%',margin<0?'neg':'')+
 claim(profit!=null?'上年营业利润'+(profit>0?'为正。':profit<0?'为负。':'为零。'):margin==null?'未取得完整利润数据。':'年报列示的营业净利率为 '+fmt(margin)+'%。')+
 basis(profit!=null?'营业利润 '+fmt(profit)+' 万元。':val(/营业利润额/)?'营业利润原值 '+val(/营业利润额/)+'，金额单位待核实。':'营业利润未提供。',[ref(/营业利润额/),ref(/营业净利率/)]));
 const grade=val(/纳税信用等级/),owed=n(/欠税记录次数/),late=n(/近12个?月滞纳金金额/);
 const flags=['失信','被执行','限制高消费','终本案件','股权冻结','经营异常','行政处罚','惩戒名单'];
 const riskGrid=flags.map(k=>{const hit=d.pdf?.extracts.find(e=>e.text.match(new RegExp('^'+k+'(?:信息|被执行人|人)?[（(]([0-9]+)[）)]')));const v=hit?.text.match(/[（(](\d+)[）)]/)?.[1];return '<div class="z"><b class="'+(v==null?'unknownval':+v?'neg':'pos')+'">'+(v??'—')+'</b><span>'+k+(hit?' · p'+hit.page:'')+'</span></div>'}).join('');
 cards+=card(3,'信用与合规',Number(!!grade||owed!=null),'<div class="grade">'+big(grade,'级',grade==='A'?'pos':'')+'<small>纳税信用</small></div>'+
 claim(owed>0?'近 12 个月有 '+owed+' 次欠税记录。':owed===0?'近 12 个月未列欠税记录。':'欠税记录次数待核实。')+'<div class="zeros">'+riskGrid+'</div>'+
 basis('“—”表示未核验。'+(d.pdf?'数字仅为原文栏目标题数量，具体事件待核实。':'')+''+present([ref(/当前欠税余额/),ref(/税务处罚/),late!=null&&'近 12 个月滞纳金 '+fmt(late)+' 元']),[ref(/纳税信用等级/),ref(/欠税记录次数/),ref(/近12个?月滞纳金金额/)]));
 const ty=taxYears.filter(x=>years.some(y=>y.year===x.year)).at(-1);
 const paid=ty?ty.v:money(/近12个?月完税总额/)!=null?money(/近12个?月完税总额/)*10000:null;
 const sameInvoice=ty?years.find(x=>x.year===ty.year).v/10000:amount;
 const period=ty?ty.year+' 年':'近 12 个月',red=n(/红冲金额占比/),redCount=n(/红冲发票张数占比/);
 cards+=card(3,'税务与发票',Number(paid!=null)+Number(red!=null||redCount!=null),big(paid==null?null:fmt(paid),'元')+
 claim(paid==null?'完税金额待核实。':period+'完税额'+(sameInvoice!=null?'，同期开票 '+fmt(sameInvoice)+' 万元。':'。'))+
 (red>0?claim('需核对红冲涉及的订单。','amber'):'')+chips([red!=null&&['红冲金额占比 '+fmt(red)+'%'],redCount!=null&&['红冲张数占比 '+fmt(redCount)+'%']])+
 basis(ref(/近12个?月增税应纳额/)||'增值税应纳额未提供。',[ty?'纳税信息和发票信息 › 三年表 › '+period+'年度汇总（元）':ref(/近12个?月完税总额/),ref(/红冲金额占比/),ref(/红冲发票张数占比/)]));
 const owners=tableOf('基本信息',/股东名称/),changesTable=tableOf('基本信息',/变更时间/);
 const pick=(t,r,key)=>r[t[0]?.findIndex(x=>x.includes(key))];
 const events=changesTable.slice(1).map(r=>({date:pick(changesTable,r,'变更时间'),type:pick(changesTable,r,'变更类型'),before:pick(changesTable,r,'变更前'),after:pick(changesTable,r,'变更后')})).filter(e=>/^\d{4}-\d\d-\d\d$/.test(e.date)&&e.type);
 const formed=val(/成立日期/);
 if(formed)events.push({type:'企业成立',date:formed});
 events.sort((a,b)=>a.date.localeCompare(b.date));
 const shareholders=owners.slice(1).map(r=>[pick(owners,r,'股东名称'),r[owners[0].findIndex(x=>/比例|占比/.test(x))]]).filter(pair=>pair[0]&&pair[1]);
 const control=val(/^最终实际控制人$/);
 const timeline=events.length?'<div class="tl" style="--events:'+Math.min(7,events.length)+'">'+events.map(e=>'<div class="ev '+(/负责人|法定代表人|股东/.test(e.type)?'key':'')+'"><time>'+esc(e.date)+'</time><p>'+esc(e.type)+'<br>'+[e.before,e.after].filter(Boolean).map(esc).join(' → ')+'</p></div>').join('')+'</div>':'<p>未提取到带日期的变更记录。</p>';
 const ownership='<div class="unknown"><span class="q">?</span><div class="chain"><span class="node dash">'+(control?'最终实控人 · '+esc(control):'最终实际控制人待核实')+'</span></div>'+
 (shareholders.length?shareholders.map(([name,share])=>'<div class="chain"><span class="node">'+esc(name)+'</span><span class="arr">'+esc(share)+' →</span><span class="node">'+esc(short)+'</span></div>').join(''):'<span>股东名称及持股比例未完整提供。</span>')+'</div>';
 const governance=card(6,'企业沿革与持股关系',Number(!!changesTable.length)+Number(!!shareholders.length),timeline+ownership+basis(present([ref(/法人占股比例/),ref(/当前法人姓名/),shareholders.length&&'基本信息 › 股东明细',events.length&&'基本信息 › 成立日期及变更记录'])||'资料中未提供可核实的持股关系。'));
 const plus=[],minus=[];
 if(grade==='A')plus.push('纳税信用 A 级，可提供评级记录。');
 if(owed===0)plus.push('近 12 个月欠税记录为 0 次。');
 if(years.length===2&&years.every(x=>x.v>0))plus.push(years.map(x=>x.year+' 年开票 '+fmt(x.v/10000)+' 万元').join('，')+'。');
 if(profit>0)plus.push('上年营业利润为正，金额 '+fmt(profit)+' 万元。');
 if(profit<0)minus.push('上年营业利润为负，金额 '+fmt(profit)+' 万元。');
 if(latest&&latest[1]!==0)(latest[1]>0?plus:minus).push(trend+'。');
 if(cust>50)minus.push('前三大客户占销售额 '+fmt(cust)+'%，需了解回款安排。');
 if(sup>50)minus.push('前十大供应商占采购额 '+fmt(sup)+'%，需核对主要付款条件。');
 if(owed>0)minus.push('近 12 个月有 '+owed+' 次欠税记录，需核对结清情况。');
 if(late>0)minus.push('近 12 个月滞纳金 '+fmt(late)+' 元，需核实对应期间。');
 if(ratio>50&&ratio<=100)minus.push('资产负债率 '+fmt(ratio)+'%，需结合债务结构评估还款安排。');
 const ledger=(good,items)=>'<div class="side '+(good?'good':'bad')+'"><h3>'+(good?'有利因素':'不利因素')+'</h3><div class="count">'+items.length+'</div>'+htmlList(items)+'</div>';
 const priorities=[];
 const check=(title,target,q,request)=>priorities.push({title,target,q,request});
 if(d.conflicts.length)check('两份资料的差异','财务负责人',d.conflicts[0],'同一期间的原始记录');
 if(ratio>100||ratio<0||val(/资产金额/) && money(/资产金额/)==null)check('核对资产负债表','财务负责人','请核实年报金额单位及负债率'+(ratio!=null?' '+fmt(ratio)+'%':'')+'的原始口径。','对应年份资产负债表');
 if(!control)check('最终实际控制人','实控人','目前谁能决定公司重大事项？持股与表决权是否一致？','最新股权结构图及表决权协议');
 if(latest&&latest[1]<0)check('开票下降的原因','实控人',trend+'，哪些订单变化影响最大？','同期订单和开票明细');
 if(owed>0||late>0)check('历史税款的结清情况','财务负责人','欠税与滞纳金涉及哪些期间，是否已结清？','缴款凭证及欠税明细');
 if(ratio!=null)check('负债构成与到期安排','财务负责人','年报资产负债率 '+fmt(ratio)+'%，其中有息负债是多少？','存量借款及未来三个月到期清单');
 if(cust!=null)check('主要客户的合作与账期','实控人','前三大客户占销售额 '+fmt(cust)+'%，实际回款周期多长？','销售合同与应收账龄表');
 if(red>0)check('红冲订单与结算','财务负责人','红冲金额占比 '+fmt(red)+'%，对应哪些订单？','原发票、红字发票和结算凭证');
 if(sup!=null)check('采购付款安排','实控人','前十大供应商占采购额 '+fmt(sup)+'%，账期怎样约定？','采购合同和付款记录');
 if(!T.length)check('经营与财税信息','财务负责人','能否核实最近一年的开票规模、利润和负债？','水母报告及最近一期财务报表');
 const checks=priorities.slice(0,4).map((x,i)=>'<article class="ck"><span>核实 '+(i+1)+'</span><p>'+esc(x.title)+'</p>'+details('问'+x.target,'<p>'+esc(x.q)+'</p><p>请补充'+esc(x.request)+'。</p>')+'</article>').join('');
 const sentence=[];
 if(amount!=null)sentence.push((years.length===2&&years.every(y=>y.v>0)?'连续两年有开票记录，':'')+'近 12 个月开票 '+fmt(amount)+' 万元');
 if(grade==='A')sentence.push('<span class="pos">纳税信用 A 级</span>');
 if(latest&&latest[1]<0)sentence.push('<span class="neg">'+esc(trend)+'</span>');
 if(cust>50)sentence.push('<span class="neg">销售集中于前三大客户（'+fmt(cust)+'%）</span>');
 if(ratio>100||ratio<0)sentence.push('<span class="amber">负债率 '+fmt(ratio)+'% 待核实</span>');
 else if(owed>0)sentence.push('近一年有 '+owed+' 次欠税记录');
 else if(ratio!=null&&sentence.length<4)sentence.push('年报资产负债率 '+fmt(ratio)+'%');
 if(!sentence.length)sentence.push('已识别企业主体，现有资料不足以判断经营规模与负债情况');
 const sources=[d.pdf?'企查查企业报告（'+d.pdf.count+' 页，'+(d.pdf.date||'日期未识别')+'）':'',T.length?'水母报告'+(d.date?'（'+d.date+'）':''):''].filter(Boolean).join('、');
 const scope=!T.length?'未包含水母报告数据。':!d.pdf?'未包含企查查报告，司法信息未核验。':'';
 const intro='<div class="hero gut"><div class="in"><div class="lx-eyebrow">初步尽职调查'+(d.sample?' · 虚构示例':'')+'</div><h1 class="'+(short.length>10?'long':'')+'">'+esc(short.slice(0,cut))+'<span class="grad">'+esc(short.slice(cut))+'</span></h1><div class="lx-sub">'+esc(d.name)+' · '+esc(d.created.split(' ')[0])+'</div><p class="verdict">'+sentence.join('，')+'。</p><p class="src">依据'+esc(sources)+'。'+scope+esc(d.match)+'</p></div></div>';
 const nav='<nav class="gut"><div class="in"><b>'+esc(short)+' · 尽调结论</b><div class="links"><a href="#findings">关键发现</a><a href="#governance">股权与治理</a><a href="#financing">融资影响</a><a href="#next">优先核实</a></div></div></nav>';
 const qs=['实控人','财务负责人'].map(target=>{
  const items=d.questions.filter(x=>x.target===target);
  return items.length?'<h3>问'+target+'</h3>'+items.map(q=>'<div class="question"><b>'+esc(q.theme)+'</b>　'+esc(q.q)+'<p>'+esc(q.basis)+'</p></div>').join(''):'';
 }).join('');
 const requests=d.requests?.length?details('补件清单 · '+d.requests.length+' 项',table([['编号','提供人','资料及期间','用途','关联问题'],...d.requests])):'';
 const rawTables=T.map(t=>details(t.tab+'　'+t.fields.length+' 个字段 · '+t.tables.length+' 张表 · '+t.tables.reduce((s,r)=>s+r.length-1,0)+' 行明细及合计',(t.fields.length?table([['指标','原值'],...t.fields]):'')+t.tables.map((rows,i)=>'<h4>'+esc(rows[0][0]==='月份'?(t.tab==='发票信息'?'三年开票表（元）':'三年完税表（元）'):'表 '+(i+1))+'</h4>'+table(rows)).join(''))).join('');
 const pdf=d.pdf?details('企查查报告 · '+d.pdf.count+' 页','<p>'+esc(d.pdf.name)+' '+esc(d.pdf.code)+'。关键词摘录仅用于定位栏目。</p>'+d.pdf.extracts.map(x=>'<p>第 '+x.page+' 页 · '+esc(x.topic)+'　'+esc(x.text)+'</p>').join('')):'';
 const appendix='<div class="gut"><div class="in appendix">'+details('访谈提纲 · '+d.questions.length+' 题',(!print&&qs?'<button class="link" id="copy">复制访谈提纲</button>':'')+qs)+requests+
 details('待核实事项 · '+d.conflicts.length+' 项已识别冲突','<h3>资料冲突</h3>'+htmlList(d.conflicts)+'<h3>资料缺口</h3>'+htmlList(d.gaps)+(d.placeholders.length?'<h3>原文占位符</h3>'+htmlList(d.placeholders):''))+
 details('原始依据'+(T.length?' · '+d.count+' 个可见数据项':''),(T.length?'<p>仅列出页面可见内容，上下游名单总量未核实。</p>':'')+rawTables+pdf)+'</div></div>';
 return '<div class="lx">'+nav+intro+
 section('findings','关键发现','按主题列示判断与数据依据。'+calc+' 表示由原始数据算得。','<div class="bento">'+cards+'</div>')+
 section('governance','股权与治理',control?'按资料披露的控制关系展示。':'现有持股信息不足以认定最终实际控制人。','<div class="bento">'+governance+'</div>')+
 section('financing','对融资的影响','','<div class="ledger">'+ledger(true,plus)+ledger(false,minus)+'</div>')+
 section('next','进入下一步前<br>需优先核实','','<div class="checks">'+checks+'</div>')+appendix+
 '<footer class="gut"><div class="in">依据'+esc(sources)+'。月均开票、集中度、负债及权益等计算项按展示精度舍入。报告由规则核算生成，未经企业访谈核实，不构成授信意见或融资承诺。</div></footer></div>';
}
