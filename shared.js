/* SuIP Mirror shared layer: theme, liquid-glass reveal, number-flow, fetch helpers.
   Native hand-replica of Motion/GSAP/NumberFlow behaviour; respects reduced-motion. */
"use strict";
window.SuIP=(()=>{
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??"—").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 /* theme: single binder for all pages; head inline script pre-applies saved theme */
 const store={get(){try{return localStorage.theme}catch(e){return null}},
  set(v){try{localStorage.theme=v}catch(e){}}};
 if(store.get()==="dark"||(!store.get()&&matchMedia("(prefers-color-scheme: dark)").matches))
  document.documentElement.classList.add("dark");
 const tb=$("themeBtn");
 if(tb&&!tb.dataset.themeBound){tb.dataset.themeBound="1";
  const sync=()=>{const d=document.documentElement.classList.contains("dark");
   tb.textContent=d?"浅色":"深色";tb.setAttribute("aria-label",d?"切换浅色模式":"切换深色模式")};
  sync();
  tb.addEventListener("click",()=>{document.documentElement.classList.toggle("dark");
   store.set(document.documentElement.classList.contains("dark")?"dark":"light");sync()});}

 /* i18n: one toggle for all pages, exact dictionary + phrase fallback so
    no Chinese UI text is left behind in EN mode. Proper nouns stay. */
 const I18N={
 "网络概览":"Network Overview","重新检测":"Re-check","检测中…":"Checking…","检测中":"Checking",
 "国内探测":"Domestic probe","外部探测":"External probe","类型判定中":"Classifying",
 "家庭住宅 IP":"Residential IP","机房 IP":"Hosting IP","类型未判定":"Type unknown","未知":"Unknown",
 "IP 信誉分":"IP reputation","👑 信誉分":"👑 Reputation","👑 满分信誉":"👑 Perfect score",
 "网络连通性":"Connectivity","查看更多":"More","查看全部":"View all","更多平台":"More platforms",
 "网站分流出口":"Site split exits","包含哪些站点":"Included sites","AI 访问概览":"AI access overview",
 "抖音 IP 位置":"Douyin IP location","抖音 IP 位置 · 专项推断":"Douyin IP location",
 "推断中…":"Inferring…","无法推断":"Cannot infer","重新推断":"Re-infer","字节端点 ms":"ByteDance ms",
 "按国内出口推断抖音看到的位置":"Inferring the location Douyin sees from the domestic exit",
 "国内探测失败":"Domestic probe failed","国内探测失败 · 显示外部出口":"Domestic probe failed · showing external exit",
 "检测失败":"Check failed","超时":"Timeout","可达":"Reachable","不可达":"Unreachable",
 "YouTube 画质流畅度":"YouTube quality smoothness","估算带宽 Mbps":"Est. bandwidth Mbps",
 "开始测速":"Start test","重新测速":"Retest","测速中…":"Testing…","待测":"Pending","测速失败":"Test failed",
 "检测大全":"All checks","出口检测":"Exit IP","泄露检测":"Leak check","测速":"Speed",
 "国内平台":"CN platforms","国外平台":"Global platforms","延迟":"Latency","指南":"Guide",
 "概览":"Overview","大全":"All","国内":"CN","国外":"Global","状态":"Status","网络":"Network","浏览器":"Browser",
 "当前出口":"Current exit","公网 IP":"Public IP","国家 / 地区":"Country / region","城市 / 运营商":"City / ISP",
 "重新检测出口":"Re-check exit","搜索本页入口":"Search this page","打开检测 →":"Open →","进入 →":"Enter →",
 "选择检测类型":"Choose a check","怎么判断地区":"How to tell the region",
 "出口IP检测":"Exit IP check","DNS/WebRTC泄露检测":"DNS/WebRTC leak check","测速与延迟":"Speed & latency",
 "国内平台地区检测":"CN platform regions","国外平台地区检测":"Global platform regions",
 "IP 检测大全":"IP check directory","综合 IP 检测":"General IP checks","国内 IP 检测":"CN IP checks",
 "DNS / WebRTC 泄露":"DNS / WebRTC leaks","测速 / 延迟":"Speed / latency","国内平台地区":"CN platforms",
 "国外流媒体":"Global streaming","AI 服务":"AI services","社交 / 通讯":"Social / messaging",
 "游戏平台":"Game platforms","科技 / 购物 / 金融":"Tech / shopping / finance",
 "微信":"WeChat","字节跳动":"ByteDance","淘宝":"Taobao","抖音":"Douyin","快手":"Kuaishou",
 "哔哩哔哩":"Bilibili","小红书":"Xiaohongshu","支付宝":"Alipay","京东":"JD","优酷":"Youku",
 "拼多多":"Pinduoduo","微博":"Weibo","知乎":"Zhihu","美团":"Meituan","网易云音乐":"NetEase Music",
 "QQ音乐":"QQ Music","腾讯视频":"Tencent Video","爱奇艺":"iQIYI","百度IP":"Baidu IP","百度地图":"Baidu Maps",
 "高德地图":"Amap","测速网":"SpeedTest.cn","IP镜首页":"SuIP home","IP镜全球延迟":"SuIP global latency",
 "站长工具IP":"Chinaz IP","腾讯云IP查询":"Tencent Cloud IP","微信网页版":"WeChat Web",
 "工具岛":"ToolIsland","邮闪":"SuTemp","SuLink 速连":"SuLink","更多项目：":"More projects:",
 "测速端点暂时连不上，稍后点重新测速再试。":"Speed endpoints unreachable right now; try again later.",
 "秒开":"Instant","流畅":"Smooth","偶尔缓冲":"Occasional buffering","卡顿":"Buffering","看不了":"Unwatchable",
 "预热中…":"Warming up…","分":" pts","个站点":" sites","国内出口（推断）：":"CN exit (inferred): ",
 "外部出口（推断）：":"External exit (inferred): ","按探测数据源归类，实际以各站点为准。":"Grouped by probe source; actual results vary by site.",
 "抖音大概率显示":"Douyin likely shows","国外出口 · 抖音可能显示海外/受限":"Foreign exit · Douyin may show overseas/restricted",
 "运营商未知":"ISP unknown","检测中…":"Checking…","重新检测":"Re-check",
 "深色":"Dark","浅色":"Light","扫码打开 IP镜":"Scan to open SuIP Mirror",
 "信誉分为 IP 类型与 ASN 信号的综合估算，不构成账号可用性保证。双探测分别走国内与国外数据源，分流环境下可能显示两个出口。":
 "Reputation is an estimate from IP type and ASN signals, not an account-usability guarantee. The two probes use domestic and external sources, so split routing may show two exits.",
 "可达性为浏览器实测，地区可用性取决于上方出口 IP。":"Reachability is measured in your browser; regional availability depends on the exit IP above.",
 "分段下载实测估算带宽，按各画质所需码率算流畅度。多轮测速约消耗 10–40 MB 流量。":
 "Bandwidth is estimated from segmented downloads; smoothness uses each quality's required bitrate. Uses about 10–40 MB.",
 "按国内探测出口 IP 推断：抖音同城/推荐大概率按这个省市算。抖音实际还会结合手机定位、GPS、SIM 卡与账号历史，可能与此不同。":
 "Inferred from the domestic exit IP: Douyin local/recommendations likely use this city. Douyin also uses phone location, GPS, SIM and account history, so it may differ.",
 "全局模式所有平台看到同一出口；规则模式国内可能直连、国外走代理。打开平台看语言货币、推荐地区、版权限制提示、商店价格，多站对比最准。":
 "In global mode every platform sees the same exit; in rule mode CN sites may go direct while others use the proxy. Compare language, currency, recommendations and store prices across sites.",
 "外部链接为各平台官方入口，地区判断为参考，不构成账号可用性保证。":
 "External links are official platform entries; region hints are reference only, not an account-usability guarantee.",
 "检测结果为公开数据与浏览器本地信号的综合估算，不构成账号可用性保证。":
 "Results are estimates from public data and local browser signals, not an account-usability guarantee.",
 "综合与国内检测站对比出口归属":"Compare exit location across general and CN checkers",
 "查真实IP与DNS是否泄露":"Check whether your real IP and DNS leak",
 "下载上传与全球延迟测速入口":"Download, upload and global latency tests",
 "抖音快手B站等国内平台看到的地区":"The region CN platforms like Douyin and Bilibili see",
 "流媒体/AI/社交/游戏/金融平台地区":"Streaming / AI / social / games / finance regions",
 "共 127 个入口，分 5 页，挑一类进去测。":"127 entries across 5 pages. Pick a category.",
 "综合与国内检测站对比出口归属，共 24 个入口，一键打开对比。":"Compare exit location across 24 general and CN checkers.",
 "查真实IP与DNS是否泄露，共 8 个入口，一键打开对比。":"Check real IP and DNS leaks across 8 entries.",
 "下载上传与全球延迟测速入口，共 8 个入口，一键打开对比。":"Download, upload and latency tests, 8 entries.",
 "抖音快手B站等国内平台看到的地区，共 20 个入口，一键打开对比。":"The region 20 CN platforms see.",
 "流媒体/AI/社交/游戏/金融平台地区，共 67 个入口，一键打开对比。":"Streaming / AI / social / games / finance, 67 entries."};
 const PHRASE=[["IP镜 · SUIP MIRROR","SUIP MIRROR"],["IP镜","SuIP"],["信誉分","reputation"],["文本","text"],
 ["端口","port"],["代理","proxy"],["指纹","fingerprint"],["风险","risk"],["解锁","unlock"],["状态","status"],
 ["抖动","jitter"],["带宽","bandwidth"],["番剧","anime"],["版权","copyright"],["地址","address"],
 ["数据源","sources"],["浏览器实测","browser tests"],["推断","inferred"],["大概率按这省市算","likely uses this city"],
 ["还会结合","also uses"],["手机","phone"],["历史","history"],["可能与此不同","may differ"],
 ["等","etc. "],["端点","endpoint"],["连通性","connectivity"],["实测","measured"],["返回","response"],
 ["热门","hot "],["搜索结果","search results"],["微信","WeChat"],["抖音","Douyin"],["快手","Kuaishou"],["小红书","Xiaohongshu"],["淘宝","Taobao"],
 ["京东","JD"],["爱奇艺","iQIYI"],["腾讯视频","Tencent Video"],["优酷","Youku"],["网易云","NetEase"],
 ["百度","Baidu"],["微博","Weibo"],["知乎","Zhihu"],["字节跳动","ByteDance"],["搜狐","Sohu"],
 ["卡","card"],["与","and "],["实际","actually "],["按","by "],["这","this "],["算",""],
 ["结合","uses "],["同城","local"],["推荐","recommendations"],
 ["地区可用性提示","region availability hint"],["地区可用提示","region availability hint"],
 ["地区限制提示","region restriction hint"],["地区不支持提示","unsupported-region hint"],
 ["版权地区限制","copyright region restriction"],["歌曲版权地区限制","music copyright region"],
 ["番剧地区片单","anime regional catalog"],["地区片单","regional catalog"],["地区片库","regional library"],
 ["片库语言","library language"],["地区站跳转","regional site redirect"],["地区站选择","regional site picker"],
 ["地区站","regional site"],["地区价格","regional price"],["地区可用","region availability"],
 ["地区内容","regional content"],["地区帖","regional posts"],["地区","region"],
 ["登录风控","login risk control"],["登录地区","login region"],["安全验证","security check"],
 ["验证码","captcha"],["风控","risk control"],["同城","local"],["推荐流","recommendations"],
 ["推荐","recommendations"],["热搜","trending"],["热榜","trending"],["发现页","discover page"],
 ["商店","store"],["货币","currency"],["配送","delivery"],["语言","language"],["价格","price"],
 ["可用性","availability"],["可用","availability"],["提示","hint"],["限制","restriction"],
 ["账号国家","account country"],["账号","account"],["曲库","catalog"],["首页","home"],
 ["页脚国家","footer country"],["条款国家版本","terms country version"],["国家","country"],
 ["检测","check"],["泄露","leak"],["归属地","location"],["归属","location"],["定位","location"],
 ["运营商","ISP"],["纯净度","purity"],["风险值","risk score"],["匿名度","anonymity"],
 ["时区","timezone"],["一致性","consistency"],["真实IP","real IP"],["服务器","server"],
 ["是否","whether "],["跳转","redirect"],["差异","differences"],["功能","features"],
 ["支付","payment"],["模型版本","model version"],["版本","version"],["节点","node"],
 ["全球","global"],["国内","CN"],["国外","global"],["测速","speed test"],["延迟","latency"],
 ["下载","download"],["上传","upload"],["多地","multi-location"],["对比","compare"],
 ["出口","exit"],["综合","general"],["扩展","extended"],["安全","security"],["解析查询","lookup"],
 ["查询","lookup"],["文本版","text version"],["纯公网IP","public IP only"],["公网","public"],
 ["官方","official"],["入口","entries"],["个",""],["入口","entries"],["判断","judge"],
 ["流媒体","streaming"],["游戏","games"],["社交","social"],["通讯","messaging"],
 ["科技","tech"],["购物","shopping"],["金融","finance"],["平台","platforms"],
 ["地图","maps"],["显示的","shown "],["漂移","drift"],["城市","city"],["是否",""],
 ["英国","UK "],["美国","US "],["机房","datacenter "],["colo地区","colo region"],
 ["标记","flag"],["类型","type"],["码","code"],["值","value"],["一致","consistency"],["版","version"],
 ["库","database"],["多","multi-"],["区","region"],["流","feed"],["发现","discover"],["登录","login"],
 ["脚","footer"],["片单","catalog"],["片库","library"],["站","site"],["淘","Taobao"],["音乐","Music"],
 ["探测","probe"],["归类","grouped"],["各站点为准","each site prevails"],["以","by "],["为准","prevails"],
 ["外部","external"],["大全","directory"],["诊断","diagnostics"],["网络","network"],["地址","address"],
 ["大概率","likely"],["省市","city"],["性",""],["页"," page"],["地",""],["宝",""],
 ["歌曲","song "],["各","each "],["点",""],["趋势","trending"],["语言/","language/"],["/","/"]];
 function trText(t){
  const key=t.trim();if(!key||!/[\u4e00-\u9fff]/.test(key))return t;
  if(I18N[key])return t.replace(key,I18N[key]);
  let out=key;
  for(const[a,b]of PHRASE)out=out.split(a).join(b);
  out=out.replace(/\s+/g," ").replace(/\s+\//g,"/").replace(/\/\s+/g,"/").trim();
  return t.replace(key,out);}
 let lang="zh";try{lang=localStorage.suipLang==="en"?"en":"zh"}catch(e){}
 const orig=new WeakMap();
 function applyI18n(){
  document.documentElement.lang=lang==="en"?"en":"zh-CN";
  if(!document._zhTitle)document._zhTitle=document.title;
  document.title=lang==="en"?trText(document._zhTitle):document._zhTitle;
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  for(const n of nodes){
   if(n.parentElement&&/SCRIPT|STYLE/.test(n.parentElement.tagName))continue;
   if(!orig.has(n))orig.set(n,n.nodeValue);
   const zh=orig.get(n);
   const want=lang==="en"?trText(zh):zh;
   if(n.nodeValue!==want)n.nodeValue=want;}
  document.querySelectorAll("[placeholder]").forEach(el=>{
   if(!el.dataset.zhPh)el.dataset.zhPh=el.placeholder;
   el.placeholder=lang==="en"?trText(el.dataset.zhPh):el.dataset.zhPh;});
  const lb=$("langBtn");if(lb)lb.textContent=lang==="en"?"中文":"EN";}
 const iconrow=document.querySelector(".iconrow");
 if(iconrow&&!$("langBtn")){
  const b=document.createElement("button");b.className="iconbtn";b.id="langBtn";
  b.setAttribute("aria-label","Language / 语言");b.textContent=lang==="en"?"中文":"EN";
  b.addEventListener("click",()=>{lang=lang==="en"?"zh":"en";
   try{localStorage.suipLang=lang}catch(e){}applyI18n();});
  iconrow.insertBefore(b,iconrow.firstChild);}
 applyI18n();
 let i18nTimer=null;
 new MutationObserver(()=>{if(lang!=="en")return;
  clearTimeout(i18nTimer);i18nTimer=setTimeout(applyI18n,120);})
  .observe(document.body,{childList:true,characterData:true,subtree:true});
 /* copy buttons (skip ones index already bound) */
 document.querySelectorAll("[data-copy]").forEach(b=>{if(b.onclick)return;
  b.addEventListener("click",async()=>{const el=$(b.dataset.copy);const v=el?el.textContent.trim():"";
   const old=b.textContent;try{await navigator.clipboard.writeText(v);b.textContent="已复制"}
   catch(e){b.textContent="复制失败"}setTimeout(()=>b.textContent=old,1500)})});
 /* scroll reveal */
 if(!reduced&&"IntersectionObserver" in window){
  document.documentElement.classList.add("anim");
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){
   e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.06,rootMargin:"0px 0px -4% 0px"});
  document.querySelectorAll(".card").forEach(c=>io.observe(c));
  setTimeout(()=>document.querySelectorAll(".card").forEach(c=>c.classList.add("in")),2600); /* fail-safe */
 }
 /* Number-flow: count with spring-ish ease + digit roll for IP-like strings */
 function num(el,to,{dec=0,suffix="",dur=750}={}){if(!el)return;
  if(reduced||!isFinite(to)){el.textContent=(+to).toFixed(dec)+suffix;return}
  const from=parseFloat(String(el.dataset.v||"0"))||0;el.dataset.v=to;
  if(el._raf)cancelAnimationFrame(el._raf);
  el.dataset.animating="1";
  const t0=performance.now();
  (function frame(t){const p=Math.min(1,(t-t0)/dur);
   const e=1-Math.pow(1-p,4); /* easeOutQuart, spring feel without overshoot on data */
   el.textContent=(from+(to-from)*e).toFixed(dec)+suffix;
   if(p<1)el._raf=requestAnimationFrame(frame);
   else{el._raf=null;delete el.dataset.animating}})(t0);}
 function digits(el,text){if(!el)return;
  if(reduced||!text||text==="—"){el.textContent=text;return}
  el.innerHTML=[...String(text)].map((ch,i)=>
   `<span class="nf-digit" style="--i:${i}">${esc(ch)}</span>`).join("");}
 /* Index page enhancement: animate score + IP when inline script updates them */
 const score=$("scoreNum");
 if(score&&!reduced){let last=null;
  new MutationObserver(()=>{if(score.dataset.animating)return;
   const v=parseFloat(score.textContent);
   if(isFinite(v)&&v!==last){last=v;num(score,v)}})
   .observe(score,{childList:true,characterData:true,subtree:true});}
 ["ipv4","ipv6"].forEach(id=>{const el=$(id);if(!el||reduced)return;let seen="";
  new MutationObserver(()=>{const t=el.textContent.trim();
   if(t&&t!=="—"&&t!==seen&&!el.querySelector(".nf-digit")&&/^[0-9a-fA-F:.]+$/.test(t)){
    seen=t;digits(el,t)}}).observe(el,{childList:true,characterData:true,subtree:true});});
 /* fetch helpers */
 async function jget(url,ms=10000,headers){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
  try{const r=await fetch(url,{signal:c.signal,headers});if(!r.ok)throw new Error("HTTP "+r.status);
   return await r.json()}finally{clearTimeout(t)}}
 async function timed(url,ms=8000){const t0=performance.now(),c=new AbortController(),
  t=setTimeout(()=>c.abort(),ms);
  try{await fetch(url,{mode:"no-cors",cache:"no-store",signal:c.signal});
   return Math.round(performance.now()-t0)}catch(e){return null}finally{clearTimeout(t)}}
 const tag=(t,c="")=>`<span class="tag ${c}">${esc(t)}</span>`;
 /* YouTube quality smoothness: segmented download bandwidth estimate */
 const YT_Q=[["144p",.15],["240p",.3],["360p",.7],["480p",1.1],["720p",2.5],["720p60",3.5],
  ["1080p",5],["1080p60",7.5],["1440p",10],["1440p60",15],["2160p 4K",20],["2160p60",30]];
 function ytVerdict(r){ /* r = bandwidth / needed */
  if(r>=2.5)return[100,"秒开","var(--ok)"];
  if(r>=1.5)return[Math.round(88+12*(r-1.5)),"流畅","var(--ok)"];
  if(r>=1)return[Math.round(68+20*(r-1)/.5),"偶尔缓冲","var(--warn)"];
  if(r>=.55)return[Math.round(38+30*(r-.55)/.45),"卡顿","var(--bad)"];
  return[Math.max(5,Math.round(38*r/.55)),"看不了","var(--bad)"];}
 /* Accurate bandwidth: warm-up discarded, parallel connections, adaptive
    segment sizes, repeated rounds, outlier rejection, median of kept. */
 const YT_EPS=[
  {name:"Cloudflare",url:n=>"https://speed.cloudflare.com/__down?bytes="+n+"&r="+Math.random()},
  {name:"Cachefly",url:()=>"https://cachefly.cachefly.net/100mb.test?r="+Math.random()}];
 const median=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;
  return s.length%2?s[m]:(s[m-1]+s[m])/2;};
 async function dlAgg(ep,conns,target,maxMs){
  /* Aggregate bytes across parallel connections; counting starts only after
     warm-up bytes arrive, so TCP slow-start / first-byte latency is excluded. */
  const ctrls=[],warm=Math.min(512000,target*.15);
  let bytes=0,startT=null,startBytes=0,endT=null,finished=false;
  const finish=()=>{if(finished)return;finished=true;endT=performance.now();
   ctrls.forEach(c=>{try{c.abort()}catch(e){}});};
  const timer=setTimeout(finish,maxMs);
  const one=async()=>{const c=new AbortController();ctrls.push(c);
   const r=await fetch(ep.url(Math.ceil(target/conns)+600000),
    {cache:"no-store",signal:c.signal});
   if(!r.ok||!r.body)throw new Error("HTTP "+r.status);
   const rd=r.body.getReader();
   for(;;){const{done,value}=await rd.read();if(done)break;
    bytes+=value.length;
    if(startT==null&&bytes>=warm){startT=performance.now();startBytes=bytes}
    if(bytes>=target){finish();break}}};
  const rs=await Promise.allSettled(Array.from({length:conns},one));
  clearTimeout(timer);if(endT==null)endT=performance.now();
  if(startT==null)throw (rs.find(r=>r.status==="rejected")||{}).reason||new Error("no data");
  const counted=bytes-startBytes,sec=(endT-startT)/1000;
  if(counted<500000||sec<.3)throw new Error("sample too small");
  return counted*8/sec/1e6; /* Mbps, steady-state window only */}
 async function measureBw(onProg){
  for(const ep of YT_EPS){
   const samples=[];
   try{
    onProg&&onProg("预热中…");
    await dlAgg(ep,2,1000000,5000); /* 1MB warm-up, discarded */
    for(const size of[4000000,10000000,25000000]){
     /* adaptive: cap each round at ~2.5s worth of the current estimate */
     const est=samples.length?median(samples):0;
     const target=est?Math.min(size,Math.max(2000000,est*1e6/8*2.5)):size;
     onProg&&onProg("测速中 "+(samples.length+1)+"/3…");
     samples.push(await dlAgg(ep,4,target,6500));}
    /* unstable link: extra rounds until spread settles (max 5) */
    while(samples.length<5&&Math.max(...samples)/Math.min(...samples)>1.6){
     const est=median(samples);
     onProg&&onProg("波动大，加测 "+(samples.length+1)+"…");
     samples.push(await dlAgg(ep,4,
      Math.min(10000000,Math.max(2000000,est*1e6/8*2.5)),6500));}
   }catch(e){if(samples.length<2)continue; /* else use what we have */}
   const med0=median(samples);
   let kept=samples.filter(v=>Math.abs(v-med0)/med0<=.4); /* drop outliers */
   if(kept.length<2)kept=samples;
   return{mbps:median(kept),n:samples.length,kept:kept.length,
    lo:Math.min(...kept),hi:Math.max(...kept),ep:ep.name};}
  throw new Error("all endpoints failed");}
 document.querySelectorAll("[data-yt]").forEach(card=>{
  const bwEl=card.querySelector(".ytbw .n"),rowsEl=card.querySelector(".ytrows"),
        btn=card.querySelector(".ytbtn"),note=card.querySelector(".ytnote");
  rowsEl.innerHTML=YT_Q.map(([q,need])=>
   `<div class="ytrow"><span class="ytq">${q} <small>${need}M</small></span>`+
   `<span class="ytbar"><i></i></span><span class="ytv" style="color:var(--mut)">待测</span></div>`).join("");
  let running=false;
  async function run(){if(running)return;running=true;btn.disabled=true;btn.textContent="测速中…";
   try{const res=await measureBw(m=>{btn.textContent=m}),mbps=res.mbps;
    num(bwEl,mbps,{dec:mbps<10?1:0,dur:900});
    [...rowsEl.children].forEach((row,i)=>{
     const[score,label,color]=ytVerdict(mbps/YT_Q[i][1]);
     const bar=row.querySelector(".ytbar i"),v=row.querySelector(".ytv");
     bar.style.background=color;
     requestAnimationFrame(()=>setTimeout(()=>{bar.style.width=score+"%"},i*55));
     v.textContent=score+"分 · "+label;v.style.color=color;});
    const top=[...YT_Q].reverse().find(([,need])=>mbps/need>=1.5);
    note.textContent="稳定带宽约 "+mbps.toFixed(1)+" Mbps（预热后测 "+res.n+" 次"
     +(res.kept<res.n?"，剔除异常值后 "+res.kept+" 次":"")
     +"取中位数，波动 "+res.lo.toFixed(1)+"–"+res.hi.toFixed(1)+" Mbps，4 连接并行 · "
     +res.ep+" 端点，非 YouTube 官方数据）。"
     +(top?"推荐最高流畅画质："+top[0]+"。":"当前带宽偏低，建议 360p 以下。")
     +"实际体验还受节点延迟、YouTube 服务器与时段影响。";
   }catch(e){bwEl.textContent="—";
    note.textContent="测速端点暂时连不上，稍后点重新测速再试。";
    [...rowsEl.children].forEach(row=>{row.querySelector(".ytv").textContent="测速失败"});}
   btn.disabled=false;btn.textContent="重新测速";running=false;}
  btn.addEventListener("click",run);
  /* auto-run when card scrolls into view */
  if("IntersectionObserver" in window){
   const io2=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){io2.disconnect();run()}}),{threshold:.15});
   io2.observe(card);
  }else run();});
 return{$ ,esc,num,digits,jget,timed,tag,reduced};
})();
