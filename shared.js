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
 return{$ ,esc,num,digits,jget,timed,tag,reduced};
})();
