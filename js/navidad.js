/* Silvia Crea · Modo Navidad V80
   Nieve dibujada con Canvas2D (CPU, sin WebGL ni aceleración GPU obligatoria).
   Temporizador moderado, partículas lentas y decoración estática de fondo. */
(()=>{
 "use strict";
 const DATA_URL=new URL("/datos.json",location.origin).href;
 const REDUCED=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
 let enabled=null,canvas=null,ctx=null,timer=0,flakes=[],width=0,height=0,last=0,garland=null;
 const MAX_FLAKES=()=>Math.min(38,Math.max(22,Math.round((innerWidth||900)/30)));
 const rand=(a,b)=>a+Math.random()*(b-a);

 function svgEl(name,attrs={}){
  const el=document.createElementNS("http://www.w3.org/2000/svg",name);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
  return el;
 }
 function makeGarland(){
  if(garland)return;
  const header=document.querySelector("header.site-header");
  if(!header)return;
  garland=document.createElement("div");garland.className="sc-xmas-garland";
  garland.setAttribute("aria-hidden","true");
  const svg=svgEl("svg",{viewBox:"0 0 1200 76",preserveAspectRatio:"none",focusable:"false"});
  // Guirnalda principal con caída suave.
  svg.appendChild(svgEl("path",{d:"M-8 9 Q300 91 600 43 Q900 -5 1208 9",fill:"none",stroke:"#294c39","stroke-width":4,"stroke-linecap":"round"}));
  svg.appendChild(svgEl("path",{d:"M-8 7 Q300 89 600 41 Q900 -7 1208 7",fill:"none",stroke:"#6f8e65","stroke-width":1.5,"stroke-linecap":"round",opacity:.9}));
  // Ramitas de abeto a ambos lados del cable.
  for(let x=14;x<=1186;x+=19){
   const y=9+82*Math.sin(Math.PI*x/1200);
   const g=svgEl("g",{stroke:x%2?"#315c3f":"#47744d","stroke-width":2.8,"stroke-linecap":"round",fill:"none"});
   const dir=x<600?1:-1;
   g.appendChild(svgEl("path",{d:`M${x} ${y} q${-dir*9} -8 ${-dir*17} -16 M${x} ${y} q${-dir*11} 3 ${-dir*20} 1 M${x} ${y} q${-dir*7} 10 ${-dir*15} 17`}));
   g.appendChild(svgEl("path",{d:`M${x} ${y} q${dir*8} -8 ${dir*16} -15 M${x} ${y} q${dir*10} 4 ${dir*19} 2 M${x} ${y} q${dir*7} 10 ${dir*14} 16`}));
   svg.appendChild(g);
  }
  // Pequeños conos, bayas rojas y adornos colgantes.
  for(let x=65;x<1200;x+=130){
   const y=9+82*Math.sin(Math.PI*x/1200);
   const berry=svgEl("g",{fill:"#b94358",stroke:"#7f293b","stroke-width":1});
   berry.appendChild(svgEl("circle",{cx:x-7,cy:y-7,r:4}));berry.appendChild(svgEl("circle",{cx:x,cy:y-10,r:4.2}));berry.appendChild(svgEl("circle",{cx:x+7,cy:y-6,r:3.8}));svg.appendChild(berry);
  }
  const colors=["#d94c55","#e8c86b","#6cae82","#9b8bc7","#e8a9bf"];
  for(let i=0;i<17;i++){
   const x=35+i*70.5,y=9+82*Math.sin(Math.PI*x/1200),color=colors[i%colors.length];
   svg.appendChild(svgEl("path",{d:`M${x} ${y+1} v${10+(i%3)*2}`,stroke:"#49634b","stroke-width":1.5,fill:"none"}));
   const bulb=svgEl("g",{class:"sc-xmas-garland-bulb",style:`--bulb-delay:${-(i%6)*.31}s`});
   bulb.appendChild(svgEl("path",{d:`M${x-3.5} ${y+10} h7 l-1.2 3 h-4.6 z`,fill:"#456148"}));
   bulb.appendChild(svgEl("ellipse",{cx:x,cy:y+18,rx:4.2,ry:6.2,fill:color,stroke:"#fff4d8","stroke-width":1.1}));
   bulb.appendChild(svgEl("ellipse",{cx:x-1.3,cy:y+15.5,rx:1.2,ry:2,fill:"#fff","fill-opacity":.7}));svg.appendChild(bulb);
  }
  // Adornos colgantes en forma de pequeñas bolas navideñas.
  for(let i=0;i<8;i++){
   const x=105+i*142,y=9+82*Math.sin(Math.PI*x/1200),cy=y+28+(i%2)*3;
   svg.appendChild(svgEl("path",{d:`M${x} ${y+1} v${cy-y-7}`,stroke:"#8a6c58","stroke-width":1.4,fill:"none"}));
   svg.appendChild(svgEl("circle",{cx:x,cy, r:6.3,fill:i%2?"#d7b6cf":"#d8a85e",stroke:"#fff0d6","stroke-width":1.2}));
   svg.appendChild(svgEl("path",{d:`M${x-2.5} ${cy-2.5} q2 -2 4.5 0`,stroke:"#fff","stroke-width":1.1,fill:"none","stroke-linecap":"round"}));
  }
  garland.appendChild(svg);header.insertAdjacentElement("afterend",garland);
 }
 function removeGarland(){if(garland){garland.remove();garland=null;}}

 function makeSnow(){
  if(canvas)return;
  canvas=document.createElement("canvas");canvas.className="sc-xmas-snow";canvas.setAttribute("aria-hidden","true");
  canvas.setAttribute("role","presentation");document.body.appendChild(canvas);
  // Alpha y resolución 1: Canvas2D se ejecuta también por CPU sin GPU.
  ctx=canvas.getContext("2d",{alpha:true,desynchronized:true});
  if(!ctx){canvas.remove();canvas=null;return;}
  resize();
  const count=MAX_FLAKES();
  flakes=Array.from({length:count},()=>({x:rand(0,width),y:rand(-height,height),size:rand(3.2,8.4),speed:rand(8,15),drift:rand(-7,7),phase:rand(0,Math.PI*2),rotation:rand(0,Math.PI*2),spin:rand(-.22,.22),alpha:rand(.48,.88),arm:rand(.68,1.08)}));
  drawSnow();
  if(!REDUCED&&!document.hidden)start();
 }
 function resize(){
  if(!canvas||!ctx)return;
  width=Math.max(1,innerWidth||document.documentElement.clientWidth);height=Math.max(1,innerHeight||document.documentElement.clientHeight);
  canvas.width=width;canvas.height=height;canvas.style.width=width+"px";canvas.style.height=height+"px";
 }
 function snowflake(f){
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rotation);ctx.globalAlpha=f.alpha;
  ctx.strokeStyle="#fff";ctx.lineWidth=Math.max(.75,f.size*.13);ctx.lineCap="round";ctx.lineJoin="round";
  const arm=f.size*f.arm;
  for(let a=0;a<6;a++){
   ctx.save();ctx.rotate(a*Math.PI/3);
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-arm);
   const branch=arm*.34,tip=-arm*.68,side=arm*.23;
   ctx.moveTo(0,tip);ctx.lineTo(-side,tip+branch*.55);
   ctx.moveTo(0,tip);ctx.lineTo(side,tip+branch*.55);
   ctx.moveTo(0,-arm*.36);ctx.lineTo(-side*.65,-arm*.53);
   ctx.moveTo(0,-arm*.36);ctx.lineTo(side*.65,-arm*.53);
   ctx.stroke();ctx.restore();
  }
  ctx.beginPath();ctx.arc(0,0,Math.max(.45,f.size*.09),0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.restore();
 }
 function drawSnow(){
  if(!ctx||!enabled)return;
  ctx.clearRect(0,0,width,height);
  for(const f of flakes)snowflake(f);
 }
 function tick(){
  timer=0;if(!enabled||document.hidden||REDUCED||!ctx)return;
  const now=Date.now(),dt=Math.min(.09,Math.max(.025,(now-(last||now))/1000));last=now;
  for(const f of flakes){
   f.y+=f.speed*dt;f.x+=Math.sin(now*.00032+f.phase)*f.drift*dt;f.rotation+=f.spin*dt;
   if(f.y>height+f.size*3){f.y=-f.size*rand(2,10);f.x=rand(0,width);}
   if(f.x>width+12)f.x=-12;else if(f.x< -12)f.x=width+12;
  }
  drawSnow();
  // Temporizador CPU moderado: no depende de requestAnimationFrame/GPU.
  timer=window.setTimeout(tick,48);
 }
 function start(){if(!timer&&enabled&&!document.hidden&&!REDUCED&&ctx){last=Date.now();timer=window.setTimeout(tick,48);}}
 function stop(){if(timer){clearTimeout(timer);timer=0;}}
 function activate(value){
  value=!!value;if(value===enabled)return;enabled=value;
  document.documentElement.classList.toggle("sc-navidad",value);
  if(value){makeGarland();makeSnow();drawSnow();start();}
  else{stop();if(canvas){canvas.remove();canvas=null;ctx=null;flakes=[];}removeGarland();}
 }
 async function refresh(){
  if(document.hidden)return;
  try{const r=await fetch(DATA_URL+"?navidad="+Date.now(),{cache:"no-store"});if(!r.ok)return;const d=await r.json();activate(d.navidad===true);}
  catch(e){/* Si falla la red, se conserva el último estado aplicado. */}
 }
 window.addEventListener("resize",()=>{if(canvas){resize();drawSnow();}},{passive:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else{drawSnow();start();refresh();}});
 refresh();
 // Mantiene la misma cadencia de comprobación que la publicación automática H4.
 setInterval(refresh,300000);
})();
