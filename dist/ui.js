const icons={"ArrowLeft":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/></svg>","ArrowRight":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/></svg>","ArrowUpRight":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/></svg>","ScanLine":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M7 12h10\"/></svg>","CloudUpload":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 13v8\"/><path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"m8 17 4-4 4 4\"/></svg>","Link2":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 17H7A5 5 0 0 1 7 7h2\"/><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/></svg>","ShieldCheck":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/></svg>","X":"<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/></svg>"};
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
all('[data-icon]').forEach(el=>el.innerHTML=icons[el.dataset.icon]);
const form=$('form'),link=$('#link'),file=$('#file'),auth=$('#auth'),error=$('#error');
let attachment,report,id,online=false,active=0,only=false,timeout;
function toast(s){clearTimeout(timeout);$('#toast').textContent=s;$('#toast').hidden=false;timeout=setTimeout(()=>$('#toast').hidden=true,4500)}
async function api(url,options={}){
 const res=await fetch('/api/'+url,{...options,headers:{'X-Boki':'1'}});
 if(!res.ok)throw Error((await res.json()).error||'本机服务异常，请重新启动。');
 return url==='print'?res.blob():res.json();
}
function screen(name){
 for(let s of ['home','busy','failed','result'])$('#'+s).hidden=s!==name;
 if(name!=='result')$('#report').innerHTML='';
 location.hash&&history.replaceState(null,'',location.pathname);
 scrollTo(0,0);
}
function validate(){
 let msg='',v=link.value.trim();
 if(v&&!/^https:\/\/shuimui\.szsmjr\.com\/(?:index\.html)?#\/query\/result\?sn=[a-zA-Z0-9_-]{5,160}$/.test(v))msg='请粘贴完整的水母报告分享链接，须包含报告编号 sn。';
 if(attachment&&(!attachment.size||attachment.size>20971520||!attachment.name.toLowerCase().endsWith('.pdf')))msg='请上传非空的 PDF 文件，大小不超过 20 MB。';
 error.textContent=msg;
 $('#submit').disabled=!online||!!msg||!auth.checked||(!v&&!attachment);
}
function attach(f){attachment=f;$('#remove').hidden=!f;$('#filename').textContent=f?f.name:'点击上传或拖入 PDF';$('#size').textContent=f?(f.size/1048576).toFixed(2)+' MB · 点击替换':'仅文字版 PDF，最大 20 MB';validate()}
file.onchange=()=>attach(file.files[0]);$('#remove').onclick=()=>{file.value='';attach(null)};
const drop=$('#drop');
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');attach(e.dataTransfer.files[0])};
form.oninput=validate;
$('#paste').onclick=async()=>{try{link.value=(await navigator.clipboard.readText()).trim();validate()}catch{link.focus();toast('请在输入框中粘贴链接')}};
function display(d){
 report=d;screen('result');$('#report').innerHTML=renderReport(d);
 const selected=form.elements.format.value;
 all('[data-export]').forEach(b=>b.classList.toggle('chosen',b.dataset.export===selected));
 $('#clear').hidden=!!d.sample;
 if($('#copy'))$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(d.questions.map((x,i)=>(i+1)+'. '+x.target+' · '+x.q+'\n依据　'+x.basis).join('\n\n'));toast('已复制访谈提纲')}catch{toast('请选中访谈问题后手动复制')}};
}
function failure(msg,fallback=false){screen('failed');$('#why').textContent=msg;$('#fallback').hidden=!(fallback&&attachment)}
async function poll(ticket){
 while(ticket===active){
  const j=await api('jobs/'+id);
  if(ticket!==active)return;
  if(j.state==='done'){display(j.data);document.title='报告已生成 · BOKI AI';return}
  if(j.state==='error')return failure(j.message,j.fallback);
  $('#stage').textContent=j.message;$('progress').value=j.percent;
  await new Promise(r=>setTimeout(r,430));
 }
}
async function start(pdfOnly=false){
 const ticket=++active;
 if(!auth.checked||(!link.value.trim()&&!attachment)){screen('home');toast('请重新选择资料并确认授权');return}
 only=pdfOnly;screen('busy');$('progress').value=3;$('#stage').textContent='正在校验资料';
 try{
  const fd=new FormData(form);if(attachment)fd.set('file',attachment);if(only)fd.delete('link');
  const result=await api('analyze',{method:'POST',body:fd});
  if(ticket!==active)return;
  id=result.id;sessionStorage.setItem('bokiJob',id);await poll(ticket);
 }catch(e){if(ticket===active)failure(e.message)}
}
form.onsubmit=e=>{e.preventDefault();if(!$('#submit').disabled)start()};
$('#fallback').onclick=()=>start(true);
async function sample(){try{id='sample';display(await api('sample'))}catch{toast('请先启动本机服务')}}
$('#sample').onclick=sample;
all('[data-retry]').forEach(b=>b.onclick=async()=>{
 if(id==='sample')return sample();
 if(!auth.checked&&report&&id){
  try{const j=await api('jobs/'+id,{method:'POST'});display(j.data);toast('已使用上次提取的数据重新计算')}catch(e){failure(e.message)}
  return;
 }
 return start(only);
});
function home(reset=false){
 active++;screen('home');report=null;sessionStorage.removeItem('bokiJob');document.title='企业预调 · BOKI AI';
 if(reset){form.reset();attach(null)}
 validate();
}
$('#logo').onclick=e=>{e.preventDefault();if(!$('#busy').hidden)return;home()};
all('[data-home]').forEach(b=>b.onclick=()=>home(b.closest('#result')&&!report?.sample));
$('#clear').onclick=async()=>{try{await api('jobs/'+id,{method:'DELETE'});home(true);toast('本次结果已清除')}catch(e){toast(e.message)}};
all('[data-export]').forEach(b=>b.onclick=async()=>{
 const kind=b.dataset.export,old=b.textContent;b.disabled=true;b.textContent='导出中…';
 try{
  const title=report.sample?'企业预调报告-虚构示例':'企业预调报告';
  let blob;
  if(kind==='pdf')blob=await api('print',{method:'POST',body:id});
  else{
   const css=await(await fetch('demo.css')).text();
   blob=new Blob(['<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+css+'</style><body><main>'+renderReport(report,"offline")+'</main></body></html>'],{type:'text/html;charset=UTF-8'});
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=title+'.'+kind;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){toast(e.message)}finally{b.disabled=false;b.textContent=old}
});
(async()=>{try{
 online=(await api('health')).name==='boki-local';
 if(location.hash==='#sample'){ $('#status').textContent='本地运行';validate();return sample() }
 $('#status').textContent='本地运行';validate();id=sessionStorage.getItem('bokiJob');
 if(id){screen('busy');await poll(++active)}
}catch(e){if(online)failure(e.message);else{$('#status').textContent='服务未连接';error.textContent='请双击项目中的「启动企业预调.command」。'}}})();
