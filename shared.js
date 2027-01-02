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
 async function dlSample(url,maxMs,maxBytes){
  const c=new AbortController();let bytes=0;const t0=performance.now();
  const timer=setTimeout(()=>c.abort(),maxMs);
  try{const r=await fetch(url,{cache:"no-store",signal:c.signal});
   if(!r.ok||!r.body)throw new Error("HTTP "+r.status);
   const rd=r.body.getReader();
   for(;;){const{done,value}=await rd.read();if(done)break;
    bytes+=value.length;
    if(bytes>=maxBytes||performance.now()-t0>=maxMs){try{await rd.cancel()}catch(e){}break}}
  }catch(e){if(!bytes)throw e}
  finally{clearTimeout(timer)}
  const sec=(performance.now()-t0)/1000;
  if(bytes<150000||sec<.15)throw new Error("sample too small");
  return bytes*8/sec/1e6; /* Mbps */}
 async function measureBw(onProg){
  const eps=["https://speed.cloudflare.com/__down?bytes=25000000",
             "https://cachefly.cachefly.net/10mb.test"];
  let best=null;
  for(const ep of eps){
   try{onProg&&onProg("测速中…");
    let mbps=await dlSample(ep,3500,4000000); /* warm-up segment */
    if(mbps>8){const m2=await dlSample(ep,4500,16000000);mbps=Math.max(mbps,m2)}
    best=mbps;break;
   }catch(e){/* try next endpoint */}}
  if(best==null)throw new Error("all endpoints failed");
  return best;}
 document.querySelectorAll("[data-yt]").forEach(card=>{
  const bwEl=card.querySelector(".ytbw .n"),rowsEl=card.querySelector(".ytrows"),
        btn=card.querySelector(".ytbtn"),note=card.querySelector(".ytnote");
  rowsEl.innerHTML=YT_Q.map(([q,need])=>
   `<div class="ytrow"><span class="ytq">${q} <small>${need}M</small></span>`+
   `<span class="ytbar"><i></i></span><span class="ytv" style="color:var(--mut)">待测</span></div>`).join("");
  let running=false;
  async function run(){if(running)return;running=true;btn.disabled=true;btn.textContent="测速中…";
   try{const mbps=await measureBw();
    num(bwEl,mbps,{dec:mbps<10?1:0,dur:900});
    [...rowsEl.children].forEach((row,i)=>{
     const[score,label,color]=ytVerdict(mbps/YT_Q[i][1]);
     const bar=row.querySelector(".ytbar i"),v=row.querySelector(".ytv");
     bar.style.background=color;
     requestAnimationFrame(()=>setTimeout(()=>{bar.style.width=score+"%"},i*55));
     v.textContent=score+"分 · "+label;v.style.color=color;});
    const top=[...YT_Q].reverse().find(([,need])=>mbps/need>=1.5);
    note.textContent="估算带宽约 "+mbps.toFixed(1)+" Mbps（分段下载实测，非 YouTube 官方数据）。"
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
