const $=s=>document.querySelector(s), R=window.REELS, by=id=>R.findIndex(r=>r.id===id);
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`;
const did=r=>[].concat(r.did).map(x=>{x=x.replace(/(\d) /g,'$1\u00a0');const k=x.indexOf(": ");return `<span>${k>0&&k<15?`<b>${x.slice(0,k)}.</b> ${x[k+2].toUpperCase()+x.slice(k+3)}`:x}</span>`}).join("");

$("#grid").innerHTML=R.map(r=>`<li><button class="card" data-open="${r.id}" style="--deep:${r.deep}">
<span class="pic"><img src="p/${r.id}.jpg" alt="" loading="lazy" width="540" height="960"></span>
<span class="tx"><b>${r.t}</b><span>${r.about}</span><span class="go">смотреть ${mmss(Math.round(r.dur))}</span></span><span class="d">${did(r)}</span></button></li>`).join("");


// Плеер
const dlg=$("#player"),v=$("#vid"),line=$("#line");let cur=0,mode="posle",L=R;
const E=[["tort","торт после съёмки",40.4],["nazvanie","название компании",37.9],["mechta","нет мечты",36.3]].map(([id,t,dur])=>({...R[by(id)],t,dur,file:`s/${id}.mp4`,did:["Нарезка: паузы и оговорки вырезаны","Субтитры: один стиль на весь пакет","Зумы: крупность меняется на важных фразах","Звук: голос почищен и выровнен"]}));
$("#easy").innerHTML=E.map((r,i)=>`<button data-easy="${i}" aria-label="Смотреть простой монтаж: ${r.t}"><img src="s/${r.id}.jpg" alt="" loading="lazy"></button>`).join("");
function load(t=0){const r=L[cur];v.src=r.file||`v/${r.id}_${mode}.mp4`;v.poster=r.file?`s/${r.id}.jpg`:mode==="posle"&&!t?`p/${r.id}.jpg`:"";
 if(t)v.addEventListener("loadedmetadata",()=>{v.currentTime=Math.min(t,v.duration-.1)},{once:true});
 v.play().catch(()=>{});
 document.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===mode))}
function show(i,m){cur=(i+L.length)%L.length;mode=m||mode;const r=L[cur],d=r.dur;dlg.classList.toggle("one",L===E);
 dlg.style.setProperty("--deep",r.deep);dlg.style.setProperty("--c",r.acc);dlg.style.setProperty("--ci",r.ink);
 $("#p-title").textContent=r.t;$("#p-did").innerHTML=did(r);
 line.setAttribute("aria-valuemax",Math.round(d));load()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-open],[data-easy]");if(!b)return;L=b.dataset.easy?E:R;dlg.showModal();history.pushState({player:1},"");wd&&wd.pause();document.documentElement.style.overflow="hidden";show(L===E?+b.dataset.easy:by(b.dataset.open),b.dataset.mode||"posle")});
document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{if(b.dataset.m===mode)return;const t=v.currentTime;mode=b.dataset.m;load(t)});
$("#play").onclick=()=>v.paused?v.play():v.pause();
$("#prev").onclick=()=>show(cur-1);$("#next").onclick=()=>show(cur+1);$("#close").onclick=$("#cross").onclick=()=>dlg.close();
// Кнопка «назад» закрывает ролик, а не уводит с сайта
addEventListener("popstate",()=>dlg.open&&dlg.close());
dlg.addEventListener("close",()=>{if(history.state&&history.state.player)history.back();v.pause();v.removeAttribute("src");v.load();document.documentElement.style.overflow=""});
["play","pause"].forEach(n=>v.addEventListener(n,()=>dlg.classList.toggle("paused",v.paused)));
v.addEventListener("ended",()=>{v.currentTime=0;v.play()});
const seek=x=>{const b=line.getBoundingClientRect();v.currentTime=Math.max(0,Math.min(.998,(x-b.left)/b.width))*(v.duration||L[cur].dur)};
line.onpointerdown=e=>{line.setPointerCapture(e.pointerId);seek(e.clientX);line.onpointermove=m=>seek(m.clientX)};
line.onpointerup=line.onpointercancel=()=>line.onpointermove=null;
dlg.addEventListener("keydown",e=>{const k={ArrowLeft:-2,ArrowRight:2}[e.key];if(k){v.currentTime+=k;e.preventDefault()}
 if(e.key===" "&&e.target.tagName!=="BUTTON"){v.paused?v.play():v.pause();e.preventDefault()}});
(function tick(){if(dlg.open){const d=v.duration||L[cur].dur,t=v.currentTime,h=line.querySelector("i");
 if(h)h.style.width=t/d*100+"%";$("#time").textContent=`${mmss(t)} / ${mmss(d)}`;line.setAttribute("aria-valuenow",Math.round(t))}requestAnimationFrame(tick)})();

// Меню: раскрытие на телефоне и подсветка текущего раздела
const nav=$("#nav"),bg=$("#burger"),menu=o=>{nav.classList.toggle("open",o);bg.setAttribute("aria-expanded",o)};
bg.onclick=()=>menu(!nav.classList.contains("open"));nav.onclick=e=>e.target.tagName==="A"&&menu(false);
addEventListener("keydown",e=>e.key==="Escape"&&menu(false));
const links=[...nav.children],secs=links.map(a=>$(a.getAttribute("href")));
const mark=()=>{const y=innerHeight*.4,end=innerHeight+scrollY>=document.body.scrollHeight-4;let k=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<=y)k=i});
 // порядок разделов на странице совпадает с порядком в меню
 if(end)k=links.length-1;links.forEach((a,i)=>a.classList.toggle("on",i===k))};
addEventListener("scroll",mark,{passive:true});mark();

// Карусель на первом экране: активный ролик играет, соседние стоят обложками
const st=$("#stage"),N=R.length,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;let act=0,loud=false,vis=false,wd=null;
st.innerHTML=R.map((r,i)=>`<button class="slide" data-i="${i}" style="--deep:${r.deep};--c:${r.acc}" aria-label="${r.t}"><span class="tb"><i></i>${r.t}</span><img src="p/${r.id}_v.jpg" alt="" draggable="false"><span class="snd">включить звук</span></button>`).join("");
const S=[...st.children];
const off=(i,d=0)=>{const o=((i-act+d)%N+N)%N;return o>N/2?o-N:o};
function place(d=0){S.forEach((el,i)=>{const o=off(i,d),q=Math.abs(o),p=Math.min(q,1),v={x:o,s:1-.2*p-.1*Math.max(0,Math.min(q,2)-1),b:3*p+"px",l:1-.35*p,o:q>2.4?0:1,z:100-Math.round(q*10)};
 for(const k in v)el.style.setProperty("--"+k,v[k]);el.style.visibility=q>2.6?"hidden":"visible";
 if(!d){el.tabIndex=o?-1:0;el.setAttribute("aria-current",o===0)}})}
function playAct(){if(!wd)return;if(!vis||dlg.open)return wd.pause();const w=wd;w.play().catch(()=>{if(w!==wd||w.muted)return;w.muted=true;loud=false;S[act].classList.remove("loud");w.play().catch(()=>{})})}
function go(i){act=(i+N)%N;S.forEach(s=>s.classList.remove("loud"));if(wd){wd.pause();wd.removeAttribute("src");wd.load();wd.remove()}
 const w=wd=document.createElement("video");w.muted=!loud;w.loop=true;w.playsInline=true;w.preload=calm?"none":"auto";w.style.opacity=0;
 w.addEventListener("playing",()=>w.style.opacity=1,{once:true});w.src=`v/${R[act].id}_vmeste.mp4`;S[act].querySelector("img").after(w);
 S[act].classList.toggle("loud",loud);place();$("#c-name").textContent=R[act].t;$("#halo").style.setProperty("--g",R[act].acc);$("#halo").style.setProperty("--gd",R[act].deep);if(!calm)playAct()}
const sound=()=>{loud=!loud;if(loud&&wd.currentTime>3)wd.currentTime=0;wd.muted=!loud;S[act].classList.toggle("loud",loud);playAct()};
$("#c-prev").onclick=()=>go(act-1);$("#c-next").onclick=()=>go(act+1);
let sx=0,dx=0,down=false;
st.addEventListener("pointerdown",e=>{if(e.button)return;down=true;sx=e.clientX;dx=0});
addEventListener("pointermove",e=>{if(!down)return;dx=e.clientX-sx;if(Math.abs(dx)>6){st.classList.add("drag");place(Math.max(-1.4,Math.min(1.4,dx/(S[0].offsetWidth*.8))))}});
const up=()=>{if(!down)return;down=false;st.classList.remove("drag");const m=S[0].offsetWidth*.16;dx>m?go(act-1):dx<-m?go(act+1):place()};
addEventListener("pointerup",up);addEventListener("pointercancel",up);
st.addEventListener("click",e=>{const s=e.target.closest(".slide");if(!s||Math.abs(dx)>6){dx=0;return}const i=+s.dataset.i;i===act?sound():go(i)});
let wl=0;st.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();if(Date.now()-wl<550||Math.abs(e.deltaX)<8)return;wl=Date.now();go(act+(e.deltaX>0?1:-1))},{passive:false});
st.addEventListener("keydown",e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();go(act+k);S[act].focus({preventScroll:true})}});
new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(!calm||!vis)playAct()},{threshold:.2}).observe(st);
dlg.addEventListener("close",()=>{if(!calm)playAct()});
go(act);

// Дорожная карта: дорога проходит через остановки и закрашивается по мере прокрутки
const road=$("#road"),lis=[...road.querySelectorAll("li")],[r1,r2,r3]=road.querySelectorAll(".way path");let marks=[];
function lay(){const b=road.getBoundingClientRect(),P=lis.map(l=>{const s=l.querySelector(".stop"),r=s.parentElement.getBoundingClientRect();return [r.left-b.left+s.offsetLeft-l.offsetLeft+s.offsetWidth/2,r.top-b.top+s.offsetTop-l.offsetTop+s.offsetHeight/2]});
 const hor=Math.abs(P[1][0]-P[0][0])>Math.abs(P[1][1]-P[0][1]);let d=hor?`M-40 ${P[0][1]}L${P[0]}`:`M${P[0]}`;const cut=[d];
 for(let i=1;i<P.length;i++){const [a,q]=P[i-1],[x,y]=P[i],mx=(a+x)/2,my=(q+y)/2;d+=hor?`C${mx} ${q} ${mx} ${y} ${x} ${y}`:`C${a} ${my} ${x} ${my} ${x} ${y}`;cut.push(d)}
 const L=cut.map(c=>{r2.setAttribute("d",c);return r2.getTotalLength()});marks=L.map(v=>v/L[L.length-1]);[r1,r2,r3].forEach(p=>p.setAttribute("d",d));ride()}
function ride(){const r=road.getBoundingClientRect(),vh=innerHeight,k=calm?1:Math.max(0,Math.min(1,(vh*.72-r.top)/Math.max(vh*.42,r.height*.92)));
 r3.style.strokeDashoffset=1-k;r3.style.opacity=k?1:0;lis.forEach((l,i)=>l.classList.toggle("on",k>=marks[i]-.012&&k>0))}
addEventListener("scroll",ride,{passive:true});new ResizeObserver(lay).observe(road);document.fonts.ready.then(lay);
