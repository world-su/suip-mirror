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
