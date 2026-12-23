const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{randomUUID}=require('node:crypto');
const {water,pdf,launch,fail,InputError,validateLink}=require('./sources.cjs');
const {build}=require('./report.cjs');
const jobs=new Map(),port=4178,root=path.join(__dirname,'../dist');
async function run(job,form){
 const progress=(percent,message)=>Object.assign(job,{percent,message});
 try{
  const link=String(form.get('link')||'').trim(),file=form.get('file');
  if(form.get('auth')!=='yes')fail('请先确认已获得企业授权。');
  if(!link&&!file?.size)fail('请提交水母报告链接或企查查 PDF。');
  if(link)validateLink(link);
  let input={only:!link};
  if(file?.size){progress(9,'逐页解析企查查报告');input.pdf=await pdf(file)}
  if(link){
   progress(15,'正在打开水母报告');
   try{input.tabs=await water(link,progress)}catch(e){job.fallback=!!input.pdf;throw e}
  }
  progress(80,'核对企业主体与财务口径');
  const data=build(input);
  Object.assign(job,{data,state:'done',percent:100,message:'报告已生成'});
 }catch(e){job.state='error';job.message=e instanceof InputError?e.message:'分析未能完成，请检查资料后再试。'}
}
setInterval(()=>{for(const [id,j] of jobs)if(Date.now()-j.time>=86400000)jobs.delete(id)},60000).unref();
const files={'/':'demo.html','/demo.html':'demo.html','/workspace.html':'demo.html','/ui.js':'ui.js','/demo.css':'demo.css','/report-ui.js':'report-ui.js','/workspace.css':'workspace.css','/assets/logo.png':'assets/logo.png'};
for(const name of ['Regular','Medium','Demibold'])files['/assets/MiSans-'+name+'.woff2']='assets/MiSans-'+name+'.woff2';
const mime={'.html':'text/html','.png':'image/png','.css':'text/css','.js':'application/javascript','.woff2':'font/woff2'};
const example=build(require('./sample.cjs')());
let printing=false;
const app=http.createServer(async(req,res)=>{
 const send=(obj,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))};
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
 const host=req.headers.host;
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(host)||(req.headers.origin&&req.headers.origin!=='http://'+host))return send({},403);
 try{
  const url=req.url;
  if(req.method==='GET'&&Object.hasOwn(files,url)){
   const f=files[url];res.setHeader('Content-Type',mime[path.extname(f)]);return res.end(fs.readFileSync(path.join(root,f)));
  }
  if(url==='/api/health')return send({name:'boki-local'});
  if(req.headers['x-boki']!=='1')return send({},403);
  if(url==='/api/sample')return send(example);
  if(url==='/api/analyze'&&req.method==='POST'){
   if([...jobs.values()].filter(j=>j.state==='running').length>=2)return send({error:'已有两个任务正在分析，请稍后再试。'},429);
   let chunks=[],n=0;
   for await(const c of req){n+=c.length;if(n>21*1024*1024)return send({error:'文件超过大小限制。'},413);chunks.push(c)}
   const form=await new Response(Buffer.concat(chunks),{headers:{'Content-Type':req.headers['content-type']}}).formData();
   const id=randomUUID(),job={time:Date.now(),state:'running',percent:5,message:'校验资料格式'};
   jobs.set(id,job);send({id});run(job,form);return;
  }
  const match=url.match(/^\/api\/jobs\/([a-f0-9-]{36})$/);
  if(match){
   const job=jobs.get(match[1]);if(!job)return send({error:'任务已过期或服务已重启，请重新提交。'},404);
   if(req.method==='POST'&&job.state==='done'){
    const {tabs,pdf,only}=job.data;
    job.data=build({tabs,pdf,only});
   }
   if(req.method==='DELETE'){jobs.delete(match[1]);return send({ok:true})}
   return send(job);
  }
  if(url==='/api/print'&&req.method==='POST'){
   if(printing)return send({error:'正在导出，请稍后重试。'},429);
   printing=true;let browser;
   try{
    let id='';for await(const c of req){id+=c;if(id.length>64)fail('无效任务')}
    const d=id==='sample'?example:jobs.get(id)?.data;
    if(!d)fail('报告已过期，请重新生成。');
    browser=await launch();
    const page=await browser.newPage();await page.goto('http://127.0.0.1:'+port+'/');
    await page.evaluate(data=>{document.body.innerHTML=renderReport(data,true);return document.fonts.ready.then(()=>true)},d);
    const file=await page.pdf({format:'A4',printBackground:true,margin:{left:'13mm',right:'13mm',top:'14mm',bottom:'14mm'}});
    res.setHeader('Content-Type','application/pdf');res.end(file);return;
   }finally{printing=false;await browser?.close().catch(()=>{})}
  }
  send({},404);
 }catch(e){if(!res.headersSent)send({error:e instanceof InputError?e.message:'处理失败，请检查文件及本机 Chrome 后重试。'},400)}
});
app.listen(port,'127.0.0.1',()=>console.log('BOKI AI 企业预调 · http://127.0.0.1:'+port+'/'));
