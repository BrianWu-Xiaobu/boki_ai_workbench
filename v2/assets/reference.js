const originalCSS="*{box-sizing:border-box}\n:root{font-family:MiSans,-apple-system,\"PingFang SC\",sans-serif;background:#f6f7fb;color:#202238;font-size:15px;--violet:#5d50d9;--muted:#697084;--line:#e6e7ef}\nbody{margin:0}button,input{font:inherit}button{cursor:pointer;background:none;color:inherit}button:disabled{cursor:default;opacity:.54}button:hover:not(:disabled){color:var(--violet)}\nh1,h2,h3,h4,b,strong{font-weight:600}h1,h2,h3,p{margin:0}p{line-height:1.75;color:var(--muted)}small,.hint,.sub{color:var(--muted);font-size:13px;line-height:1.65}\nheader,.line,.actions,.link,.action,.notice,.urlbox,.drop,.auth,.format,.seg,.status,.rh,.finding{display:flex;align-items:center}\nheader{height:72px;background:white;border-bottom:1px solid var(--line);padding:0 4.5vw;gap:20px;font-size:15px;color:#575b70}\n.brand{color:#1b1c2c;font-weight:600;font-size:22px}.split{height:17px;width:1px;background:#dddfe8}.grow{flex:1}.status{font-size:13px;gap:9px}.status:before{content:\"\";height:7px;width:7px;background:#29a781;border-radius:50%;box-shadow:0 0 0 4px #e4f7ef}\nmain{width:min(1096px,92%);margin:0 auto;padding:48px 0 72px}\n#home{max-width:1010px;margin:auto}.intro{margin-bottom:28px}h1{font-size:32px;letter-spacing:-.7px;line-height:1.45}.intro p{margin-top:7px}\n.grid{display:grid;grid-template-columns:minmax(0,1.73fr) minmax(0,1fr);gap:26px}\n.panel,.paper{background:white;border:1px solid var(--line);border-radius:21px;box-shadow:0 6px 28px #34326406;overflow:hidden}.form{padding:30px 34px 32px}\n.line{justify-content:space-between}.line b,h2{font-size:20px}.sub{font-size:12px;background:#f6f6fa;border-radius:6px;padding:3px 9px}\n.form>label:not(.auth){display:block;margin:26px 0 10px;font-weight:500}.form label small{margin-left:5px;font-weight:400}\n.urlbox{border:1px solid #d8dbe7;border-radius:11px;padding:0 16px;gap:12px;height:52px;color:#9699ae}.urlbox:focus-within{outline:3px solid #e7e5ff;border-color:var(--violet)}\n.urlbox input{color:#292a3a;flex:1;min-width:0;border:0;outline:none;padding:0;background:transparent}.urlbox input::placeholder{color:#979bad}\n[data-icon]{display:inline-flex;flex:none}.link{padding:0;color:var(--violet);gap:6px;white-space:nowrap;font-weight:500}.hint{margin-top:8px}\n.drop{border:1px dashed #c7c9de;justify-content:center;gap:13px;background:#fafaff;border-radius:12px;height:100px;position:relative;padding:12px}\n.drop:hover,.over{background:#f1f0ff;border-color:var(--violet)}\n.drop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.drop>span{color:var(--violet);background:#eeebff;padding:11px;border-radius:12px}.drop small{display:block;margin-top:4px}.drop strong{font-size:14px;font-weight:500;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.drop>div{min-width:0}.drop button{position:relative;padding:6px}\n.format{margin:22px 0}.seg{border-radius:9px;padding:3px;background:#f0f1f6;gap:3px}.seg input{position:absolute;opacity:0;width:1px;height:1px}.seg span{display:block;text-align:center;font-size:13px;cursor:pointer;padding:7px 16px;border-radius:7px;color:#75778c}.seg input:checked+span{background:#fff;color:#4840af;box-shadow:0 1px 4px #27234619;font-weight:600}.seg input:focus-visible+span,.drop:focus-within{outline:2px solid var(--violet)}\n.auth{gap:9px;color:#515568;border-top:1px solid var(--line);padding:20px 0;font-size:14px;cursor:pointer}.auth input{margin:0;accent-color:var(--violet);flex:none}\n.action,.actions button.chosen{background:var(--violet);color:#fff}.action{width:100%;justify-content:center;height:51px;border-radius:12px;gap:10px;font-size:16px;font-weight:500}.action:hover:not(:disabled),.actions .chosen:hover:not(:disabled){background:#4c3fb9;color:#fff}.action:disabled{background:#8d83d8;opacity:.68}#error:not(:empty){color:#ae394f;margin:0 0 14px;font-size:14px}\n.illus{background:radial-gradient(ellipse at 15% 95%,#d9f0ff,transparent 65%),linear-gradient(125deg,#edebff,#c6c3ff);overflow:hidden;height:188px;display:flex;justify-content:center}.illus svg{height:100%;filter:drop-shadow(0 9px 14px #3524a61f)}\n.previewcopy{padding:25px 27px}.previewcopy p,.notice p{margin:10px 0 20px;font-size:14px}.notice{align-items:flex-start;gap:12px;padding:26px 15px}.notice>span{color:#7770c0}.notice p{margin:7px 0 0;font-size:13px}\n.center{max-width:600px;margin:10vh auto;text-align:center;padding:65px 24px}.center>span{color:var(--violet);margin-bottom:16px}.center svg{width:44px;height:44px}.center p{margin:18px 0}.center progress{width:80%;margin-top:24px;accent-color:var(--violet)}.actions{justify-content:center;gap:10px;flex-wrap:wrap}.actions button{background:white;border:1px solid var(--line);padding:10px 15px;font-size:14px;border-radius:10px;display:flex;gap:6px;align-items:center}.tools{margin-bottom:18px}\n.paper{padding:38px 44px;overflow:visible;overflow-wrap:anywhere}.paper .rh{flex-wrap:wrap;gap:12px}.rh h1,.rh p,.rh>small:last-child{flex-basis:100%}.rh p{font-size:17px;color:#393951}.pill,.chip{display:inline-block;border-radius:7px;padding:5px 10px;background:#edebff;color:#5144bb;font-size:13px}\n.paper nav{position:sticky;top:0;display:flex;gap:26px;margin-top:28px;background:#fff;border-bottom:1px solid var(--line);overflow:auto;z-index:3}\n.paper nav a{font-size:14px;padding:15px 0;color:#5a6074;white-space:nowrap}.paper nav a:hover{color:var(--violet)}\n.paper h2{margin:36px 0 17px;scroll-margin-top:76px}.paper em{font-style:normal;font-size:14px;color:var(--violet);margin-right:12px}.paper h3{font-size:16px;margin:21px 0 10px}\n.metrics,.charts,.pairs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(192px,100%),1fr));gap:14px}.metrics>div,.chart,.pairs>div{background:#f6f7fc;border-radius:13px;padding:18px;min-width:0}.metrics b{display:block;font-size:clamp(20px,1.85vw,27px);margin:8px 0;letter-spacing:-.6px;font-variant-numeric:tabular-nums}.metrics span{font-size:14px;color:#565874}\nsummary{cursor:pointer;color:var(--violet);font-size:13px;line-height:1.7}.basis,.note{font-size:13px;margin-top:8px}.chart{border:1px solid var(--line);background:#fff}.chart .line{margin:16px 0 6px;font-size:13px}.track{height:8px;background:#eff0f6;border-radius:5px;overflow:hidden;margin-bottom:13px}.track div{height:100%;background:#8276ed;border-radius:5px}.chart:nth-child(2) .track div{background:#4eb5ac}.chart:nth-child(3) .track div{background:#739be8}\n.finding,.question,.excerpt,.sources>details{padding:17px 0;border-bottom:1px solid var(--line);line-height:1.7}.finding{align-items:flex-start;gap:15px}.finding p,.excerpt p{font-size:14px;margin-top:5px}.chip{flex:none;line-height:1.5}.neutral{background:#eff1f7;color:#636980}.good,.pairs>div:first-child{background:#ebf8f4;color:#1d715c}.warn,.pairs>div:nth-child(2){background:#fff5e7;color:#965911}.bad{background:#fff0f2;color:#b83751}ul{padding-left:20px;line-height:2;margin:8px 0}.question details{margin:8px 0 0}.sources>details>summary{font-size:15px}.scroll{overflow:auto;margin:12px 0}table{width:100%;border-collapse:collapse;font-size:13px;text-align:left}td,th{padding:8px 10px;border-bottom:1px solid var(--line);min-width:66px}th{background:#f4f5fa}footer{margin-top:28px;color:#72788c;font-size:13px;line-height:1.75}#toast{position:fixed;bottom:25px;left:50%;transform:translateX(-50%);color:white;background:#28283e;border-radius:12px;padding:12px 18px;z-index:12}\n[hidden]{display:none!important}\n@media(max-width:820px){main{padding:26px 0}.grid{grid-template-columns:1fr;gap:18px}header{height:60px;font-size:13px;gap:10px}.brand{font-size:18px}.intro h1,.rh h1{font-size:25px}.intro p{font-size:14px}.intro{margin-bottom:18px}.form,.paper{padding:22px 18px}.form>label:not(.auth){margin-top:20px}.auth{font-size:13px}.hint{font-size:12px}.urlbox{padding:0 10px;gap:8px}.actions{justify-content:start;gap:5px}.tools .grow{display:none}.actions button{font-size:12px;padding:8px}.paper nav{gap:18px}.paper h2{font-size:18px}.metrics{grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr))}.metrics>div{padding:13px}.metrics b{font-size:19px}.charts,.pairs{grid-template-columns:1fr}.paper .finding{gap:9px}.notice{padding:22px 10px}.status{font-size:12px}}\n@media print{body,:root{background:white;font-size:12px;print-color-adjust:exact}main{width:100%;padding:0}.paper{padding:0;border:none;box-shadow:none}.paper h2,.paper h3,h4,summary{break-after:avoid}.paper h2{margin:20px 0 8px;font-size:17px}.paper h1{font-size:22px}.finding,.question,.chart,.metrics>div,.pairs>div,tr,.excerpt{break-inside:avoid}.metrics,.charts,.pairs{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.metrics b{font-size:18px}.finding,.question{padding:9px 0}.finding p,.basis,small,.note{font-size:11px}.scroll{overflow:visible}td,th{font-size:11px;padding:5px}.rh p{font-size:14px}.paper nav,.tools,#copy{display:none}}\n.alertline{flex-basis:100%;border-radius:9px;padding:12px 14px;background:#fff6e7;font-size:13px;color:#84591f}.alertline a{color:#6b45b0;text-decoration:underline}.alertline a:hover{color:#443595}\n@media print{.alertline a{display:none}thead{display:table-header-group}}\n\n/* Report v2 · adapted from the supplied HTML */\n.lx{--bg: #ffffff; --surface: #f5f5f7; --card: #ffffff; --fg: #1d1d1f; --muted: #6e6e73; --faint: #86868b; --line: #e3e3e8; --accent: #0071e3; --accent2: #00a3b4; --good: #1a9e55; --bad: #e2412d; --warn: #c77700; --bar: #d2d2d7; --nav: rgba(255,255,255,.72); --font: -apple-system,BlinkMacSystemFont,\"SF Pro Display\",\"SF Pro Text\",\"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",\"Helvetica Neue\",Arial,sans-serif; --mono: \"SF Mono\",ui-monospace,Menlo,Consolas,monospace;}\n@media (prefers-color-scheme: dark){\n.lx:not([data-theme=\"light\"]){--bg: #000000; --surface: #0f0f11; --card: #1c1c1e; --fg: #f5f5f7; --muted: #a1a1a6; --faint: #86868b; --line: #2c2c2e; --accent: #2997ff; --accent2: #40c8e0; --good: #30d158; --bad: #ff6961; --warn: #ffb340; --bar: #3a3a3c; --nav: rgba(22,22,23,.72); color-scheme: dark;}\n}\n.lx[data-theme=\"dark\"]{--bg: #000000; --surface: #0f0f11; --card: #1c1c1e; --fg: #f5f5f7; --muted: #a1a1a6; --faint: #86868b; --line: #2c2c2e; --accent: #2997ff; --accent2: #40c8e0; --good: #30d158; --bad: #ff6961; --warn: #ffb340; --bar: #3a3a3c; --nav: rgba(22,22,23,.72); color-scheme: dark;}\n.lx *{box-sizing: border-box;}\n.lx{scroll-behavior: smooth;}\n@media (prefers-reduced-motion: reduce){\n.lx{scroll-behavior: auto;}\n.lx *{transition: none !important; animation: auto ease 0s 1 normal none running none !important;}\n}\n.lx{background: var(--bg); color: var(--fg); font-family: var(--font); font-size: 17px; line-height: 1.5; -webkit-font-smoothing: antialiased; letter-spacing: -0.003em;}\n.lx .gut{padding-left: max(20px,env(safe-area-inset-left,0px)); padding-right: max(20px,env(safe-area-inset-right,0px));}\n.lx .in{max-width: 1080px; margin: 0px auto;}\n.lx nav{position: sticky; top: env(safe-area-inset-top,0px); z-index: 10; background: var(--nav); backdrop-filter: saturate(180%) blur(20px); border-bottom: 1px solid var(--line);}\n.lx nav .in{display: flex; align-items: center; justify-content: space-between; height: 48px; gap: 16px;}\n.lx nav b{font-size: 15px; font-weight: 600; white-space: nowrap;}\n.lx nav .links{display: flex; gap: 22px; font-size: 13px; overflow-x: auto; scrollbar-width: none;}\n.lx nav .links::-webkit-scrollbar{display: none;}\n.lx nav a{color: var(--muted); text-decoration: none; white-space: nowrap;}\n.lx nav a:hover,.lx nav a:focus-visible{color: var(--fg);}\n.lx a:focus-visible{outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 4px;}\n.lx .hero{padding-block: 96px 72px; text-align: center;}\n.lx .lx-eyebrow{font-size: 15px; font-weight: 600; color: var(--accent); letter-spacing: 0.04em;}\n.lx h1{font-size: clamp(48px, 9vw, 104px); line-height: 1.02; font-weight: 700; letter-spacing: -0.035em; margin: 14px 0px 0px;}\n.lx .grad{color:var(--accent)}\n@supports (background-clip:text){.lx .grad{background:linear-gradient(100deg,var(--accent) 10%,var(--accent2) 90%);-webkit-background-clip:text;background-clip:text;color:transparent}}\n.lx .lx-sub{font-size: clamp(17px, 2vw, 21px); color: var(--muted); margin-top: 14px;}\n.lx .verdict{max-width: 760px; margin: 44px auto 0px; font-size: clamp(21px, 2.6vw, 28px); line-height: 1.42; font-weight: 600; letter-spacing: -0.015em; text-wrap: balance;}\n.lx .verdict .pos{color: var(--good);}\n.lx .verdict .neg{color: var(--bad);}\n.lx .src{margin-top: 26px; font-size: 13px; color: var(--faint); text-wrap: balance;}\n.lx section{padding-block: 56px;}\n.lx .sh{display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 24px; margin-bottom: 28px;}\n.lx h2{font-size: clamp(32px, 4.6vw, 52px); line-height: 1.08; font-weight: 700; letter-spacing: -0.03em; margin: 0px;}\n.lx .sh p{margin: 0px; color: var(--muted); font-size: 15px; max-width: 30em;}\n.lx .bento{display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px;}\n.lx .card{background: var(--surface); border-radius: 28px; padding: 30px 30px 28px; min-width: 0px; display: flex; flex-direction: column; gap: 18px; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);}\n.lx .card:hover{transform: translateY(-3px);}\n.lx .s6{grid-column: span 6;}\n.lx .s4{grid-column: span 4;}\n.lx .s3{grid-column: span 3;}\n.lx .s2{grid-column: span 2;}\n.lx .k{display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--muted);}\n.lx .k i{font-style: normal; font-family: var(--mono); font-size: 11px; font-weight: 500; color: var(--accent); border: 1px solid; border-radius: 6px; padding: 1px 6px; opacity: 0.9;}\n.lx .big{font-size: clamp(44px, 6vw, 72px); line-height: 1; font-weight: 700; letter-spacing: -0.04em; font-variant-numeric: tabular-nums;}\n.lx .big small{font-size: 0.38em; font-weight: 600; letter-spacing: 0px; margin-left: 4px; color: var(--muted);}\n.lx .big.neg{color: var(--bad);}\n.lx .big.pos{color: var(--good);}\n.lx .claim{font-size: 21px; line-height: 1.3; font-weight: 600; letter-spacing: -0.015em; text-wrap: balance;}\n.lx .claim + .claim{margin-top: -6px;}\n.lx .lx-basis{font-size: 13.5px; color: var(--muted); line-height: 1.55; margin-top: auto; font-variant-numeric: tabular-nums;}\n.lx .calc{font-family: var(--mono); font-size: 10.5px; color: var(--accent); margin-left: 3px; vertical-align: 1px;}\n.lx .lx-chart{display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; align-items: end; height: 200px; padding-top: 8px;}\n.lx .b{display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 8px; height: 100%; min-width: 0px;}\n.lx .b .v{font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums;}\n.lx .b .bar{width: 100%; max-width: 92px; border-radius: 12px 12px 4px 4px; background: var(--bar);}\n.lx .b.hot .bar{background: linear-gradient(180deg,var(--bad),color-mix(in srgb,var(--bad) 55%,transparent));}\n.lx .b.hot .v{color: var(--bad);}\n.lx .b .l{font-size: 12px; color: var(--muted); text-align: center; line-height: 1.3;}\n.lx .lx-split{display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: start;}\n.lx .chips{display: flex; flex-wrap: wrap; gap: 8px;}\n.lx .lx-chip{font-size: 13px; font-weight: 600; background: var(--card); border-radius: 999px; padding: 6px 12px; font-variant-numeric: tabular-nums;}\n.lx .lx-chip.neg{color: var(--bad);}\n.lx .stack{display: flex; height: 44px; border-radius: 12px; overflow: hidden; gap: 3px;}\n.lx .stack span{display: block; height: 100%;}\n.lx .legend{display: grid; gap: 8px; font-size: 13px;}\n.lx .legend div{display: grid; grid-template-columns: 12px 1fr auto; gap: 10px; align-items: center;}\n.lx .legend em{width: 10px; height: 10px; border-radius: 3px; display: block;}\n.lx .legend b{font-weight: 600; font-variant-numeric: tabular-nums;}\n.lx .legend span{color: var(--muted); min-width: 0px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;}\n.lx .zeros{display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;}\n.lx .z{background: var(--card); border-radius: 14px; padding: 12px 10px; text-align: center; min-width: 0px;}\n.lx .z b{display: block; font-size: 24px; font-weight: 700; color: var(--good); font-variant-numeric: tabular-nums;}\n.lx .z span{font-size: 11.5px; color: var(--muted);}\n.lx .grade{display: flex; align-items: baseline; gap: 12px;}\n.lx .grade .big{color: var(--good);}\n.lx .tl{position: relative; display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; padding-top: 28px;}\n.lx .tl::before{content: \"\"; position: absolute; left: 0px; right: 0px; top: 34px; height: 2px; background: var(--bar); border-radius: 2px;}\n.lx .ev{position: relative; min-width: 0px; padding-top: 26px;}\n.lx .ev::before{content: \"\"; position: absolute; top: 0px; left: 0px; width: 14px; height: 14px; border-radius: 50%; background: var(--bg); border: 3px solid var(--faint);}\n.lx .ev.key::before{border-color: var(--accent); background: var(--accent);}\n.lx .ev time{display: block; font-family: var(--mono); font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums;}\n.lx .ev p{margin: 6px 0px 0px; font-size: 14px; line-height: 1.4; font-weight: 500;}\n.lx .unknown{display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; background: var(--card); border-radius: 18px; padding: 16px 20px; font-size: 15px;}\n.lx .unknown .q{font-size: 22px; font-weight: 700; color: var(--warn); line-height: 1;}\n.lx .chain{display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px;}\n.lx .node{background: var(--surface); border-radius: 10px; padding: 6px 10px; font-weight: 500;}\n.lx .node.dash{border: 1.5px dashed var(--warn); background: none; color: var(--warn);}\n.lx .arr{color: var(--faint);}\n.lx .ledger{display: grid; grid-template-columns: 1fr 1fr; gap: 16px;}\n.lx .side{border-radius: 28px; padding: 30px; min-width: 0px; background: var(--surface);}\n.lx .side h3{margin: 0px 0px 6px; font-size: 15px; font-weight: 600; color: var(--muted);}\n.lx .side .count{font-size: 56px; font-weight: 700; letter-spacing: -0.04em; line-height: 1; font-variant-numeric: tabular-nums;}\n.lx .side.good .count{color: var(--good);}\n.lx .side.bad .count{color: var(--bad);}\n.lx .side ul{list-style: none; margin: 22px 0px 0px; padding: 0px; display: flex; flex-direction: column;}\n.lx .side li{padding: 13px 0px; border-top: 1px solid var(--line); font-size: 15.5px; display: grid; grid-template-columns: 22px 1fr; gap: 8px;}\n.lx .side li::before{font-weight: 700;}\n.lx .side.good li::before{content: \"+\"; color: var(--good);}\n.lx .side.bad li::before{content: \"−\"; color: var(--bad);}\n.lx .checks{display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;}\n.lx .ck{border-radius: 24px; padding: 26px 24px; min-width: 0px; background: linear-gradient(160deg,color-mix(in srgb,var(--accent) 9%,var(--surface)),var(--surface)); display: flex; flex-direction: column; gap: 30px;}\n.lx .ck span{font-family: var(--mono); font-size: 12px; color: var(--accent);}\n.lx .ck p{margin: 0px; font-size: 19px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3;}\n.lx footer{padding-block: 40px 64px; color: var(--faint); font-size: 12px; border-top: 1px solid var(--line); margin-top: 40px;}\n@media (max-width: 900px){\n.lx .s4,.lx .s3,.lx .s2{grid-column: span 6;}\n.lx .checks{grid-template-columns: 1fr 1fr;}\n.lx .tl{grid-template-columns: 1fr; gap: 18px; padding-top: 0px; padding-left: 28px;}\n.lx .tl::before{inset: 4px auto 4px 6px; width: 2px; height: auto;}\n.lx .ev{padding-top: 0px;}\n.lx .ev::before{left: -28px; top: 2px;}\n}\n@media (max-width: 620px){\n.lx .lx-split,.lx .ledger{grid-template-columns: 1fr;}\n.lx .checks{grid-template-columns: 1fr;}\n.lx .zeros{grid-template-columns: repeat(2, 1fr);}\n.lx .card{padding: 24px 22px; border-radius: 24px;}\n.lx .hero{padding-block: 64px 40px;}\n.lx .lx-chart{height: 170px; gap: 8px;}\n.lx nav .links{display: none;}\n}\nmain:has(.lx){width:100%;padding:0;max-width:none}body:has(.lx)>header{display:none}body:has(.lx){background:#fff}\n#result .tools{max-width:1120px;padding:12px 20px;margin:0 auto}\n.lx{min-width:0;overflow-wrap:anywhere}.lx section{scroll-margin-top:45px}\n.lx p{color:inherit;line-height:inherit}.lx small,.lx .dim{color:var(--muted)}\n.lx .hero .src{color:var(--muted)}.lx .hero .verdict{font-weight:600;line-height:1.42}\n.lx .lx-sub{display:block;background:none;padding:0}\n.lx .lx-chip{display:inline-block;line-height:1.45}.lx .lx-chip.pos,.lx .pos,.lx .z b.pos{color:var(--good)}\n.lx .neg,.lx .z b.neg{color:var(--bad)}.lx .amber,.lx .grade .big.amber{color:var(--warn)}\n.lx .opcopy{display:flex;flex-direction:column;gap:14px;min-width:0}.lx .opchart{min-width:0}.lx .lx-chart{height:auto;padding-top:12px}.lx .b{height:185px}.lx .b .bar{flex-shrink:1;max-height:135px}.lx .b .l,.lx .b .v{flex:none}.lx .b.hot .bar{background:linear-gradient(180deg,var(--accent),color-mix(in srgb,var(--accent) 50%,transparent))}.lx .b.hot .v{color:var(--accent)}\n.lx .z b.unknownval,.lx .nodata{color:var(--muted)}.lx .nodata{font-size:26px;font-weight:600}\n.lx .big{font-size:clamp(36px,5vw,68px)}.lx .long{font-size:clamp(36px,5vw,72px)}\n.lx .tl{grid-template-columns:repeat(var(--events),minmax(0,1fr))}\n.lx .tl:has(.ev:only-child){display:flex;padding:0}.lx .tl:has(.ev:only-child)::before{display:none}\n.lx .ev p{font-size:14px}.lx .side ul{line-height:1.55}.lx .side{color:var(--fg)}\n.lx .lx-basis details{margin-top:10px}.lx summary,.lx .link{color:var(--accent);font-size:13px;font-weight:500}\n.lx .lx-basis ul{line-height:1.65;font-size:13px}\n.lx .ck{gap:20px}.lx .ck details{margin-top:auto}.lx .ck details p{font-size:14px;line-height:1.6;font-weight:400;margin-top:7px}\n.lx .appendix>details{border-top:1px solid var(--line);padding:18px 0}.lx .appendix>details>summary{font-size:18px;color:var(--fg);font-weight:600}\n.lx .appendix,.lx .appendix p{font-size:15px}.lx .appendix details[open]>summary{margin-bottom:15px}.lx .appendix details details summary{margin-top:18px;font-size:15px}\n.lx .question p{font-size:13px;color:var(--muted)}.lx .appendix h3{margin:18px 0 8px;font-size:16px}\n.lx th{background:var(--surface)}.lx h1{overflow-wrap:anywhere}.lx nav b{overflow:hidden;text-overflow:ellipsis}\n@media(max-width:900px){.lx .tl{grid-template-columns:1fr}.lx .tl:has(.ev:only-child){padding-left:28px}.lx .ev time{font-size:13px}.lx .ev{margin-left:0}.lx .big{font-size:50px}}\n@media(max-width:620px){.lx h1{font-size:clamp(30px,10.7vw,49px)}.lx .hero .verdict{font-size:20px}.lx .b{height:148px}.lx .b .v{font-size:12px}.lx .lx-chart{gap:6px}.lx .claim{font-size:19px}.lx .big{font-size:42px}.lx .side{padding:24px 22px}.lx .lx-basis{font-size:14px}.lx .legend div{grid-template-columns:10px minmax(0,1fr) auto}.lx .legend span{white-space:normal}.lx section{padding-block:32px}.lx .sh h2{font-size:32px}.lx .card{gap:14px}#result .tools{padding:9px}.lx .gut{padding-inline:16px}}\n@media print{\n.lx nav,.lx .link,#result .tools{display:none}\n.lx{font-size:12px;line-height:1.4}.lx .hero{padding:14px 0}.lx h1,.lx h1.long{font-size:46px}.lx .hero .verdict{font-size:18px;margin-top:16px}.lx .lx-sub{font-size:14px}.lx .hero .src{margin-top:9px}\n.lx .gut{padding-inline:0}.lx section{padding-block:15px}.lx .sh{margin-bottom:13px}.lx .sh h2{font-size:26px}.lx .sh p{font-size:12px}.lx .card,.lx .side,.lx .ck{border-radius:16px;padding:15px;gap:9px;transform:none}.lx .bento,.lx .ledger,.lx .checks{gap:10px}.lx .s3,.lx .s2,.lx .s4{grid-column:span 3}.lx .zeros{grid-template-columns:repeat(4,1fr)}.lx .z{padding:5px 2px}.lx .z span{font-size:10px}.lx .claim,.lx .ck p{font-size:15px}.lx .lx-basis,.lx .lx-basis ul,.lx .appendix p,.lx summary,.lx .side li,.lx .legend,.lx .lx-chip,.lx .ck details p{font-size:11px}.lx .big,.lx .side .count{font-size:34px}.lx .stack{height:24px}.lx .lx-split,.lx .ledger,.lx .checks{grid-template-columns:repeat(2,minmax(0,1fr))}.lx .b{height:142px}.lx .b .v{font-size:12px}.lx .lx-chart{gap:6px}.lx .card,.lx .side,.lx .ck,.lx .question,.lx .ev,.lx .sh,.lx tr{break-inside:avoid}.lx .sh, .lx summary{break-after:avoid}.lx .appendix .question{padding-block:7px}.lx .appendix{font-size:12px}.lx .scroll{overflow:visible}.lx footer{padding-bottom:0}.lx .appendix>details{padding:10px 0}.lx .legend span{white-space:normal}.lx .tl{gap:10px}.lx .k{font-size:12px}\n}\n\n.lx .b .bar{max-height:none;height:calc(var(--fraction) * (100% - 54px));flex-shrink:0}\n.lx .b.cool .bar{background:linear-gradient(180deg,var(--bad),color-mix(in srgb,var(--bad) 55%,transparent))}.lx .b.cool .v{color:var(--bad)}\n.lx .tl:has(.ev:only-child){padding-left:24px}.lx .tl:has(.ev:only-child) .ev{padding-top:0}.lx .tl:has(.ev:only-child) .ev:before{top:2px;left:-24px}\n.lx .lx-basis{font-size:14px}.lx .hero .verdict{text-wrap:balance}\n@media print{.lx .lx-basis{font-size:11px}.lx .grad{background:none;color:var(--accent)}}\n";
const sampleInput={"sample":true,"tabs":[{"tab":"基本信息","fields":[["报告创建时间","2026-12-10"],["企业名称","星汀精密制造有限公司（虚构）"],["成立日期","2018-04-12"],["行业分类","通用设备制造业"],["注册资金","1200万"],["法人占股比例","65%"],["银税互动授权记录","无"]],"tables":[[["股东名称","参股比例"],["示例股东甲","65%"],["示例股东乙","35%"]]]},{"tab":"纳税信息","fields":[["纳税信用等级","A"],["近12月欠税记录次数","0"],["当前欠税余额（元）","无"],["近12月完税总额(元)","476000"],["资产金额（去年年报）(元)","32500000"],["负债率（去年年报）","52.40%"],["营业利润额（去年年报）(元)","2910000"],["营业净利率（去年年报）","5.1%"],["税务处罚","无"]],"tables":[[["月份","2024","2025","2026"],["1月","21000","25600","30700"],["2月","17200","20500","24500"],["3月","28200","29500","35100"],["4月","24500","32000","37600"],["5月","27300","40500","40500"],["6月","30800","44800","42300"],["7月","32200","44000","47500"],["8月","35900","47000","49800"],["9月","30500","42100","40300"],["10月","32000","48200","45100"],["11月","36900","42800","45900"],["12月","37500","36700","--"],["年度汇总","354000","453700","439300"]]]},{"tab":"发票信息","fields":[["近1个月开票金额(元)","4590000"],["近3个月开票金额(元)","13130000"],["近12个月开票金额(元)","47600000"],["近12月开票环比增长率","7.91%"],["近12个月红冲金额占比","3.20%"],["近12月下游客户数量(家)","42"],["近12个月最大连续未开票间隔天数（销项）","19"]],"tables":[[["月份","2024","2025","2026"],["1月","2100000","2560000","3070000"],["2月","1720000","2050000","2450000"],["3月","2820000","2950000","3510000"],["4月","2450000","3200000","3760000"],["5月","2730000","4050000","4050000"],["6月","3080000","4480000","4230000"],["7月","3220000","4400000","4750000"],["8月","3590000","4700000","4980000"],["9月","3050000","4210000","4030000"],["10月","3200000","4820000","4510000"],["11月","3690000","4280000","4590000"],["12月","3750000","3670000","--"],["年度汇总","35400000","45370000","43930000"]]]},{"tab":"供应商信息","fields":[],"tables":[[["排名","供应商名称","采购额(元)","金额占比(%)","是否关联方"],["1","示例供应商 A","4617600","14.8","否"],["2","示例供应商 B","3463200","11.1","否"],["3","示例供应商 C","2870400","9.2","否"],["4","示例供应商 D","2714400","8.7","否"],["5","示例供应商 E","1622400","5.2","否"],["6","示例供应商 F","1435200","4.6","否"],["7","示例供应商 G","1279200","4.1","否"],["8","示例供应商 H","1216800","3.9","否"],["9","示例供应商 I","1029600","3.3","否"],["10","示例供应商 J","904800","2.9","否"]],[["排名","客户名称","销售额(元)","金额占比(%)","是否关联方"],["1","示例客户 A","14946400","31.4","否"],["2","示例客户 B","8806000","18.5","否"],["3","示例客户 C","6045200","12.7","否"],["4","示例客户 D","3808000","8","否"],["5","示例客户 E","3617600","7.6","否"],["6","示例客户 F","2522800","5.3","否"],["7","示例客户 G","1904000","4","否"],["8","示例客户 H","1618400","3.4","否"],["9","示例客户 I","1380400","2.9","否"],["10","示例客户 J","1190000","2.5","否"]]]}]};
const originalBuild=(()=>{const fail=message=>{throw new Error(message)};
const num = (v) => {
  const s = String(v ?? "")
    .replace(/[,，\s]/g, "")
    .replace(/%$/, "");
  return /^[-+]?\d+(\.\d+)?$/.test(s) && Number.isFinite(+s) ? +s : null;
};
const fmt = (v) => v.toLocaleString("zh-CN", { maximumFractionDigits: 4 });
const total = (arr) => Math.round(arr.reduce((s, x) => s + x, 0) * 1e6) / 1e6;
const valid = (v) =>
  v != null && v !== "" && !/^(--|—|暂无|未提供|未知)/.test(v);
const std = (s) => s.replace(/（/g, "(").replace(/）/g, ")").replace(/\s/g, "");
function build({ tabs = [], pdf = null, sample = false, only = false }) {
  const findings = [],
    questions = [],
    gaps = [],
    conflicts = [],
    metrics = [],
    charts = [],
    advantages = [],
    attention = [];
  const facts = tabs.flatMap((t) =>
    t.fields.map(([key, val]) => ({
      key,
      val,
      tab: t.tab,
      ref: t.tab + " › " + key + " · " + val,
    })),
  );
  const get = (pattern) =>
    facts.find((f) => pattern.test(f.key) && valid(f.val));
  const value = (pattern) => get(pattern)?.val || "";
  const name = value(/^企业名称$/),
    code = value(/统一.*信用代码/)
      .replace(/\s/g, "")
      .toUpperCase(),
    date = value(/报告创建时间/);
  if (tabs.length && !name) fail("水母报告中没有可核实的企业全称。");
  if (
    new Set(
      facts
        .filter((f) => valid(f.val) && /^企业名称$/.test(f.key))
        .map((f) => std(f.val)),
    ).size > 1 ||
    new Set(
      facts
        .filter((f) => /统一.*信用代码/.test(f.key) && valid(f.val))
        .map((f) => std(f.val)),
    ).size > 1
  )
    fail("资料包含多个主体标识，请核对后再试。");
  let match = "";
  if (pdf && tabs.length) {
    if (/^[A-Z0-9]{18}$/.test(code) && pdf.code) {
      if (code !== pdf.code)
        fail(
          "两份报告的统一社会信用代码不同，已停止合并。请更换同一家企业的资料。",
        );
      match = "统一社会信用代码一致";
      if (name && pdf.name && std(name) !== std(pdf.name))
        conflicts.push(
          "两份资料名称不同。水母 › " +
            name +
            "，企查查第 " +
            pdf.namePage +
            " 页 › " +
            pdf.name +
            "。请核对更名时间。",
        );
    } else if (name && pdf.name && std(name) === std(pdf.name))
      match = "企业名称一致，代码未能双向核验";
    else
      fail(
        "无法核对两份报告的企业主体，请确认企业名称和信用代码。未进行合并。",
      );
  }
  for (const f of facts) {
    const other = facts.find(
      (g) => g.key === f.key && valid(f.val) && valid(g.val) && g.val !== f.val,
    );
    if (other && !conflicts.some((s) => s.includes(f.key))) {
      conflicts.push(
        f.ref + " 与 " + other.ref + "。同名字段存在差异，暂不参与计算。",
      );
    }
  }
  const original = facts.filter((f) =>
    conflicts.some((s) => s.includes("同名字段") && s.includes(f.key)),
  );
  for (const f of original) f.val = null;
  const add = (
    theme,
    title,
    basis,
    tone = "neutral",
    q = "",
    target = "财务负责人",
  ) => {
    findings.push({ theme, title, basis, tone });
    if (q) questions.push({ theme, target, q, basis });
    if (tone === "good") advantages.push(title);
    if (["warn", "bad"].includes(tone)) attention.push(title);
  };
  const metric = (label, v, unit, ref) => metrics.push({ label, v, unit, ref });
  const money = (f) => {
    if (f == null || num(f.val) == null) return null;
    if (/万元/.test(f.key)) return num(f.val);
    if (/[（(]元[)）]/.test(f.key)) return num(f.val) / 10000;
    return null;
  };
  const invoice = (n) => get(new RegExp("近" + n + "个?月开票金额"));
  const inv = invoice(12),
    annual = money(inv),
    growth = get(/近12个?月开票环比增长率/),
    rate = get(/负债率/);
  const gp = num(growth?.val),
    ratio = num(rate?.val);
  if (annual != null) {
    const basis =
      inv.ref +
      "。不含本月。月均开票＝" +
      fmt(annual) +
      " 万元 ÷ 12＝" +
      fmt(annual / 12) +
      " 万元。";
    metric("近 12 个月开票", fmt(annual), "万元", basis);
    add(
      "经营",
      "近 12 个月月均开票 " + fmt(annual / 12) + " 万元",
      basis,
      "neutral",
      "开票到实际收款通常间隔多久？哪些订单仍未回款？",
    );
  } else gaps.push("缺少可核实的近 12 个月开票金额，无法核算月均规模。");
  if (gp != null) {
    metric("开票环比", fmt(gp), "%", growth.ref);
    add(
      "经营",
      "近 12 个月开票" +
        (gp === 0
          ? "环比持平"
          : (gp > 0 ? "环比增长 " : "环比下降 ") + fmt(Math.abs(gp)) + "%"),
      growth.ref + "。采用来源标注的环比口径，不含本月。",
      gp > 0 ? "good" : gp < 0 ? "bad" : "neutral",
      "哪些客户或订单对开票变化影响最大？能否提供对应合同？",
      "实控人",
    );
  }
  const bars = [12, 3, 1]
    .map((n) => [n, invoice(n)])
    .filter(([, f]) => money(f) != null)
    .map(([n, f]) => ({
      label: "近 " + n + " 个月",
      v: money(f) / n,
      ref: f.ref + " → " + fmt(money(f)) + " 万元 ÷ " + n,
    }));
  if (bars.length) charts.push({ title: "月均开票", unit: "万元/月", bars });
  const cust = get(/近12个?月下游客户数量/);
  if (cust && num(cust.val) != null)
    add(
      "客户",
      "近 12 个月有 " + num(cust.val) + " 家下游客户",
      cust.ref,
      "neutral",
      "其中有多少家持续采购？主要客户的结算周期有何变化？",
      "实控人",
    );
  const list = tabs.find((t) => t.tab === "供应商信息")?.tables || [];
  for (const isClient of [true, false]) {
    const topic = isClient ? "客户" : "供应商",
      n = isClient ? 3 : 10;
    const table = list.find((t) =>
        t[0].some((s) => s.includes(topic + "名称")),
      ),
      rows = table?.slice(1) || [];
    const pct = table?.[0].findIndex((k) => k.includes("金额占比")),
      rank = table?.[0].findIndex((k) => k.includes("排名"));
    const top = rows.slice(0, n),
      values = top.map((r) => num(r[pct]));
    const nameIndex = table?.[0].findIndex((x) => x.includes(topic + "名称"));
    const names = top.map((r) => std(r[nameIndex] || ""));
    const allNames = rows.map((r) => std(r[nameIndex] || "")).filter(valid);
    if (new Set(allNames).size !== allNames.length) {
      gaps.push(topic + "明细存在同名记录，请核对结算主体。");
      continue;
    }
    if (
      names.some((x) => !valid(x)) ||
      top.length !== n ||
      values.some(
        (v, i) => v == null || v < 0 || v > 100 || num(top[i][rank]) !== i + 1,
      ) ||
      total(values) > 100
    ) {
      gaps.push(
        topic + "排名、行数或占比不完整，无法计算前 " + n + " 大占比。",
      );
      continue;
    }
    const sum = total(values),
      basis =
        "供应商信息 › 近一年" +
        topic +
        "表 › 金额占比，第 1–" +
        n +
        " 行。" +
        values.join("% + ") +
        "% ≈ " +
        fmt(sum) +
        "%（按展示精度求和）。";
    if (isClient) {
      metric("前三大客户占比", fmt(sum), "%", basis);
      charts.push({
        title: "前三大客户",
        unit: "%",
        bars: values.map((v, i) => ({
          label: "第 " + (i + 1) + " 名",
          v,
          ref: top[i][1] + " · 金额占比 " + v + "%",
        })),
      });
    }
    add(
      topic,
      "前 " +
        n +
        " 大" +
        topic +
        (isClient ? "销售" : "采购") +
        "占比 " +
        fmt(sum) +
        "%",
      basis,
      sum >= 50 ? "warn" : "neutral",
      isClient
        ? "第一大客户的合作期限、在手订单和应收账款分别是多少？"
        : "主要供应商的付款条件是什么？有哪些替代采购渠道？",
      "实控人",
    );
    if (isClient && values[0] > 0)
      add(
        "客户",
        "第一大客户销售占比 " + fmt(values[0]) + "%",
        "供应商信息 › 销售客户第 1 行 · " +
          top[0][1] +
          "，占比 " +
          values[0] +
          "%。",
        "neutral",
      );
  }
  if (ratio != null) {
    metric("资产负债率", fmt(ratio), "%", rate.ref);
    add(
      "财务",
      "年报资产负债率为 " +
        fmt(ratio) +
        "%" +
        (ratio > 100 || ratio < 0 ? "，需核对原表" : ""),
      rate.ref,
      ratio > 100 || ratio < 0 ? "warn" : "neutral",
      "请提供对应年报的资产负债表，核对资产、负债及所有者权益。",
    );
  }
  const asset = get(/资产金额|资产总额/),
    profit = get(/营业利润额/),
    A = money(asset);
  if (asset && A == null)
    gaps.push(
      "资产金额的单位或数值待确认，暂停计算负债总额、所有者权益和营收负债比。",
    );
  if (profit && money(profit) == null)
    gaps.push("营业利润额的金额单位或数值待确认，暂不计算负债与利润倍数。");
  if (
    A != null &&
    A > 0 &&
    ratio != null &&
    ratio >= 0 &&
    ratio <= 100 &&
    asset.key.includes("去年年报") &&
    rate.key.includes("去年年报")
  ) {
    const debt = (A * ratio) / 100,
      eq = A - debt,
      ref =
        asset.ref +
        "；" +
        rate.ref +
        "。负债总额＝" +
        fmt(A) +
        " × " +
        ratio +
        "%＝" +
        fmt(debt) +
        " 万元。所有者权益＝" +
        fmt(A) +
        " − " +
        fmt(debt) +
        "＝" +
        fmt(eq) +
        " 万元。";
    charts.push({
      title: "年报资产构成",
      unit: "万元",
      bars: [
        { label: "负债", v: debt, ref },
        { label: "权益", v: eq, ref },
      ],
    });
    add(
      "财务",
      "按年报比率推算负债约 " + fmt(debt) + " 万元",
      ref +
        (annual > 0
          ? " 按本产品口径，营收负债比＝年报时点负债 ÷ 近 12 个月开票额＝" +
            fmt(debt) +
            " ÷ " +
            fmt(annual) +
            " ≈ " +
            fmt((100 * debt) / annual) +
            "%。时点和期间不同。"
          : ""),
      "neutral",
      "当前有息负债有多少？未来三个月有哪些贷款到期？",
    );
  }
  const tax = get(/纳税信用等级/),
    late = get(/近12个?月滞纳金金额/),
    owed = get(/欠税记录次数/),
    red = get(/近12个?月红冲金额占比/);
  if (tax)
    add(
      "信用",
      "纳税信用等级为 " + tax.val,
      tax.ref,
      tax.val === "A" ? "good" : "neutral",
      "该等级对应哪个年度？近期是否有更新的评级记录？",
    );
  if (owed && num(owed.val) != null)
    add(
      "信用",
      "近 12 个月欠税记录 " + owed.val + " 次",
      owed.ref,
      num(owed.val) > 0 ? "warn" : "good",
      "请核对当前欠税余额，历史欠税如已结清，能否提供凭证？",
    );
  if (late && num(late.val) > 0)
    add(
      "税务",
      "近 12 个月有滞纳金记录",
      late.ref + "。汇总不含本月，明细须按相同期间核对。",
      "warn",
      "滞纳金对应的税种、发生日期和缴清日期分别是什么？",
    );
  if (red && num(red.val) != null)
    add(
      "税务",
      "近 12 个月红冲金额占比 " + red.val,
      red.ref,
      "neutral",
      "红冲主要涉及哪些订单？能否与原发票逐笔对应？",
    );
  const stake = get(/法人占股比例/);
  if (stake)
    add(
      "治理",
      "报告列示法人占股 " + stake.val,
      stake.ref + "。该字段无法单独确认实际控制人。",
      "neutral",
      "表决权与持股比例是否一致？是否存在代持或一致行动安排？",
      "实控人",
    );
  if (pdf) {
    if (!tabs.length)
      add(
        "治理",
        "已定位企查查报告主体",
        pdf.name
          ? "企查查第 " + pdf.namePage + " 页 · " + pdf.name
          : "企查查第 " + pdf.codePage + " 页 · " + pdf.code,
        "neutral",
        "企业名称或实际控制人近期是否发生变更？",
        "实控人",
      );
    for (const topic of [...new Set(pdf.extracts.map((e) => e.topic))]) {
      const e = pdf.extracts.find((x) => x.topic === topic);
      const basis = "企查查第 " + e.page + " 页 · " + e.text;
      if (findings.length < 14)
        add(
          topic === "股权与治理" ? "治理" : "信用",
          topic + "栏目已定位，具体记录待人工确认",
          basis,
          "neutral",
        );
      questions.push({
        target: "实控人",
        theme: topic,
        q: "请核实“" + topic + "”栏目是否有需要更新或补充说明的记录。",
        basis,
      });
    }
  } else gaps.push("未提供企查查 PDF，司法、执行与股权变更情况待核实。");
  gaps.push(
    "缺少最新贷款余额与还款计划。",
    "实际回款、应收账龄及还款来源尚未核实。",
  );
  if (!asset && tabs.length)
    gaps.push("未找到资产金额，无法计算负债总额与权益。");
  if (ratio != null && (ratio > 100 || ratio < 0) && A != null)
    gaps.push("负债率超出常规资产构成图的显示区间，先核对原文。");
  const placeholders = facts
    .filter((f) => /^--|^—/.test(f.val || ""))
    .map((f) => f.tab + " · " + f.key);
  for (const t of tabs)
    for (const matrix of t.tables) {
      matrix.slice(1).forEach((r, i) =>
        r.forEach((v, j) => {
          if (/^--|^—/.test(v))
            placeholders.push(
              t.tab +
                " · " +
                (matrix[0][j] || "未命名列") +
                " · " +
                (r[0] || "数据行 " + (i + 1)),
            );
        }),
      );
    }
  const count = tabs.reduce(
    (s, t) =>
      s +
      t.fields.length +
      t.tables.reduce(
        (a, m) => a + m.slice(1).reduce((z, row) => z + row.length, 0),
        0,
      ),
    0,
  );
  const summary = [
    annual != null ? "近 12 个月开票 " + fmt(annual) + " 万元" : "",
    gp != null
      ? "环比" +
        (gp > 0 ? "增长 " : gp < 0 ? "下降 " : "持平") +
        (gp ? fmt(Math.abs(gp)) + "%" : "")
      : "",
    findings.find((f) => f.title.includes("大客户销售占比"))?.title,
  ]
    .filter(Boolean)
    .join("，");
  return {
    name: name || pdf?.name || pdf?.code || "企业预调",
    date,
    match,
    summary: summary
      ? summary + "。"
      : "已定位企业主体，可用经营数据不足，需结合原始资料核实。",
    tabs,
    pdf,
    sample,
    only,
    metrics,
    charts,
    findings,
    questions: questions.slice(0, 10),
    gaps: gaps.slice(0, 5),
    conflicts,
    advantages,
    attention,
    placeholders,
    count,
    created: new Date().toLocaleString("zh-CN", { hour12: false }),
  };
}
return build;
})();