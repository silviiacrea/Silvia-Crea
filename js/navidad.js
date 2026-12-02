/* Silvia Crea · Modo Navidad V81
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
  const svg=svgEl("svg",{viewBox:"0 0 1200 150",preserveAspectRatio:"none",focusable:"false"});
  // Guirnalda nueva: composición completa dentro del lienzo, sin recortes en móvil.
  const curve=x=>28+38*Math.sin(Math.PI*x/1200);
  // Cable de luces y estructura principal de la guirnalda.
  svg.appendChild(svgEl("path",{d:"M0 25 Q300 112 600 66 Q900 20 1200 25",fill:"none",stroke:"#5b4034","stroke-width":3.2,"stroke-linecap":"round"}));
  svg.appendChild(svgEl("path",{d:"M0 21 Q300 108 600 62 Q900 16 1200 21",fill:"none",stroke:"#b58a54","stroke-width":1.2,"stroke-linecap":"round",opacity:.85}));
  // Follaje de abeto: hojas individuales en dos direcciones y varias capas.
  for(let x=10;x<=1190;x+=13){
   const y=curve(x),phase=(x%26===0)?1:-1;
   const g=svgEl("g",{fill:"none",strokeLinecap:"round",opacity:.98});
   g.appendChild(svgEl("path",{d:`M${x} ${y} q${-phase*9} -8 ${-phase*20} -13 M${x} ${y} q${-phase*11} 0 ${-phase*22} 5 M${x} ${y} q${-phase*8} 9 ${-phase*17} 17`,stroke:x%3===0?"#244c36":"#356b43","stroke-width":3.1}));
   g.appendChild(svgEl("path",{d:`M${x} ${y} q${phase*9} -8 ${phase*20} -13 M${x} ${y} q${phase*11} 0 ${phase*22} 5 M${x} ${y} q${phase*8} 9 ${phase*17} 17`,stroke:x%4===0?"#477e4c":"#2c5b3b","stroke-width":3.1}));
   svg.appendChild(g);
  }
  // Racimos de acebo con hojas y bayas rojas.
  for(let i=0;i<10;i++){
   const x=55+i*121,y=curve(x)+3;
   const leaf=svgEl("g",{fill:i%2?"#28563a":"#386e45",stroke:"#1e482f","stroke-width":1.1});
   leaf.appendChild(svgEl("path",{d:`M${x-4} ${y} q-24 -22 -31 -3 q12 17 31 3 M${x+4} ${y} q24 -22 31 -3 q-12 17 -31 3`}));
   leaf.appendChild(svgEl("path",{d:`M${x-4} ${y} q-17 -5 -25 -3 M${x+4} ${y} q17 -5 25 -3`,fill:"none",stroke:"#a6bd82","stroke-width":1}));
   svg.appendChild(leaf);
   for(let b=0;b<3;b++)svg.appendChild(svgEl("circle",{cx:x+(b-1)*7,cy:y+7+(b%2)*4,r:4.3,fill:b===1?"#c83e4b":"#a92d3b",stroke:"#f2c5bd","stroke-width":.8}));
  }
  // Lazos dorados y rojos, situados en puntos alternos.
  for(let i=0;i<5;i++){
   const x=120+i*240,y=curve(x)+10,c=i%2?"#c94b55":"#d9b66d";
   const bow=svgEl("g",{fill:"none",stroke:c,"stroke-width":4,"stroke-linecap":"round","stroke-linejoin":"round"});
   bow.appendChild(svgEl("path",{d:`M${x} ${y} q-23 -22 -30 -5 q-5 15 30 5 q23 -22 30 -5 q5 15 -30 5 M${x} ${y+1} l-12 22 M${x} ${y+1} l13 22`}));
   bow.appendChild(svgEl("circle",{cx:x,cy:y,r:4,fill:"#f1d89b",stroke:"#a57b45","stroke-width":1}));svg.appendChild(bow);
  }
  // Bombillas cálidas y de colores, todas dentro del área visible.
  const colors=["#e7bd58","#d84e59","#6ca77a","#a78ac6","#e8a7bd"];
  for(let i=0;i<23;i++){
   const x=24+i*52.3,y=curve(x)+2,color=colors[i%colors.length];
   svg.appendChild(svgEl("path",{d:`M${x} ${y} q${i%2?2: -2} 7 0 12`,stroke:"#334b37","stroke-width":1.5,fill:"none"}));
   const bulb=svgEl("g",{class:"sc-xmas-garland-bulb",style:`--bulb-delay:${-(i%7)*.27}s`});
   bulb.appendChild(svgEl("rect",{x:x-3.5,y:y+9,width:7,height:4,rx:1.5,fill:"#405b3e"}));
   bulb.appendChild(svgEl("path",{d:`M${x} ${y+12} C${x-10} ${y+17} ${x-6} ${y+29} ${x} ${y+29} C${x+7} ${y+29} ${x+10} ${y+17} ${x} ${y+12}Z`,fill:color,stroke:"#fff1d2","stroke-width":1.1}));
   bulb.appendChild(svgEl("path",{d:`M${x-2} ${y+17} q-2 4 0 6`,stroke:"#fff","stroke-width":1.4,opacity:.8,fill:"none","stroke-linecap":"round"}));svg.appendChild(bulb);
  }
  // Adornos colgantes con bolas, campanas y pequeños destellos.
  for(let i=0;i<9;i++){
   const x=78+i*130,y=curve(x)+20,drop=18+(i%3)*7,cy=y+drop;
   svg.appendChild(svgEl("path",{d:`M${x} ${y} v${drop}`,stroke:"#9b7955","stroke-width":1.5,fill:"none"}));
   if(i%3===1){
    svg.appendChild(svgEl("path",{d:`M${x-8} ${cy-5} q8 -5 16 0 l-2 14 q-6 7 -12 0 z`,fill:"#d8b45e",stroke:"#9a743c","stroke-width":1.2}));
    svg.appendChild(svgEl("path",{d:`M${x-3} ${cy-7} q3 -5 6 0`,stroke:"#9a743c","stroke-width":2,fill:"none"}));
   }else{
    const col=i%2?"#c84755":"#d7b45d";
    svg.appendChild(svgEl("circle",{cx:x,cy:cy+4,r:9,fill:col,stroke:"#fff0d6","stroke-width":1.5}));
    svg.appendChild(svgEl("path",{d:`M${x-4} ${cy+1} q3 -4 6 0`,stroke:"#fff","stroke-width":1.5,fill:"none","stroke-linecap":"round"}));
    svg.appendChild(svgEl("rect",{x:x-3,y:cy-7,width:6,height:4,rx:1,fill:"#c9a65d"}));
   }
  }
  // Estrellitas discretas para rematar la composición.
  for(let i=0;i<18;i++){
   const x=35+i*66,y=curve(x)-12;
   svg.appendChild(svgEl("path",{d:`M${x} ${y-4} l1.4 3 3.2 1 -3.2 1 -1.4 3 -1.3 -3 -3.2 -1 3.2 -1 z`,fill:"#f0d58b",opacity:.95}));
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
