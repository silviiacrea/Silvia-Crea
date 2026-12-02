/* Silvia Crea · Modo Navidad V79
   Efectos ligeros: un único canvas, pocas partículas y pausa en pestañas ocultas. */
(()=>{
 "use strict";
 const DATA_URL=new URL("/datos.json",location.origin).href;
 const REDUCED=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 let enabled=null,canvas=null,ctx=null,raf=0,last=0,flakes=[],width=0,height=0,dpr=1,lights=null;
 const MAX_FLAKES=()=>Math.min(38,Math.max(16,Math.round((innerWidth||900)/28)));
 function makeLights(){
  if(lights)return;
  lights=document.createElement("div");lights.className="sc-xmas-lights";lights.setAttribute("aria-hidden","true");
  for(let i=0;i<13;i++){const bulb=document.createElement("i");bulb.className="sc-xmas-bulb";bulb.style.setProperty("--i",i);lights.appendChild(bulb);}
  document.body.appendChild(lights);
 }
 function removeLights(){if(lights){lights.remove();lights=null;}}
 function makeSnow(){
  if(canvas||REDUCED)return;
  canvas=document.createElement("canvas");canvas.className="sc-xmas-snow";canvas.setAttribute("aria-hidden","true");
  document.body.appendChild(canvas);ctx=canvas.getContext("2d",{alpha:true});resize();
  const count=MAX_FLAKES();flakes=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,r:.7+Math.random()*2.1,v:.35+Math.random()*.8,dr:(Math.random()-.5)*.35,phase:Math.random()*6.28,alpha:.35+Math.random()*.5}));
  if(!document.hidden)start();
 }
 function resize(){
  if(!canvas)return;
  dpr=Math.min(window.devicePixelRatio||1,1.25);width=innerWidth;height=innerHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  canvas.style.width=width+"px";canvas.style.height=height+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function draw(now){
  if(!ctx||document.hidden||!enabled){raf=0;return;}
  if(now-last<30){raf=requestAnimationFrame(draw);return;}last=now;
  ctx.clearRect(0,0,width,height);
  for(const f of flakes){
   f.y+=f.v;f.x+=f.dr+Math.sin(now*.00045+f.phase)*.24;
   if(f.y>height+5){f.y=-5;f.x=Math.random()*width;}
   if(f.x>width+5)f.x=-5;else if(f.x< -5)f.x=width+5;
   ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,"+f.alpha+")";ctx.fill();
  }
  raf=requestAnimationFrame(draw);
 }
 function start(){if(!REDUCED&&!raf&&enabled&&!document.hidden)raf=requestAnimationFrame(draw);}
 function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 function activate(value){
  value=!!value;if(value===enabled)return;enabled=value;
  document.documentElement.classList.toggle("sc-navidad",value);
  if(value){makeLights();makeSnow();start();}
  else{stop();if(canvas){canvas.remove();canvas=null;ctx=null;flakes=[];}removeLights();}
 }
 async function refresh(){
  if(document.hidden)return;
  try{
   const r=await fetch(DATA_URL+"?navidad="+Date.now(),{cache:"no-store"});
   if(!r.ok)return;const d=await r.json();activate(d.navidad===true);
  }catch(e){/* Si falla la red, se conserva el último estado aplicado. */}
 }
 window.addEventListener("resize",()=>{if(canvas)resize();},{passive:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else{start();refresh();}});
 refresh();
 // Comprobación alineada con H4: no crear un ciclo más frecuente que la publicación automática.
 setInterval(refresh,300000);
})();