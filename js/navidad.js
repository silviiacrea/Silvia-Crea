/* Silvia Crea · Modo Navidad V87
   Decoración SVG ligera y nieve mediante animaciones CSS nativas.
   No utiliza Canvas, WebGL, requestAnimationFrame ni bucles JavaScript por fotograma. */
(()=>{
 "use strict";
 const DATA_URL=new URL("/datos.json",location.origin).href;
 let enabled=null,garland=null,snowLayer=null;
 const NS="http://www.w3.org/2000/svg";
 const rand=(a,b)=>a+Math.random()*(b-a);
 const svgEl=(name,attrs={})=>{const el=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;};

 function flower(svg,x,y,scale=1){
  const g=svgEl("g",{transform:`translate(${x} ${y}) scale(${scale})`});
  for(let i=0;i<10;i++)g.appendChild(svgEl("path",{d:"M0 0 C-12 -12 -10 -28 0 -35 C10 -28 12 -12 0 0",transform:`rotate(${i*36})`,fill:i%2?"#d83e54":"#ef6877",stroke:"#9c2445","stroke-width":1.5}));
  g.appendChild(svgEl("circle",{r:7,fill:"#e7bd58",stroke:"#fff0bd","stroke-width":2}));
  for(let i=0;i<7;i++)g.appendChild(svgEl("circle",{cx:Math.cos(i*Math.PI/3.5)*4,cy:Math.sin(i*Math.PI/3.5)*4,r:1.7,fill:"#fff0b0"}));
  svg.appendChild(g);
 }
 function holly(svg,x,y,scale=1){
  const g=svgEl("g",{transform:`translate(${x} ${y}) scale(${scale})`});
  g.appendChild(svgEl("path",{d:"M0 0 C-25 -30 -48 -20 -38 -3 C-32 8 -16 10 0 0 C16 10 32 8 38 -3 C48 -20 25 -30 0 0Z",fill:"#285d3b",stroke:"#173e2b","stroke-width":2}));
  g.appendChild(svgEl("path",{d:"M0 0 L-29 -14 M0 0 L29 -14",stroke:"#a4c18a","stroke-width":1.5,fill:"none"}));
  [[-7,7],[5,8],[0,16]].forEach(([bx,by],i)=>g.appendChild(svgEl("circle",{cx:bx,cy:by,r:5.5,fill:i===1?"#e94d58":"#bb243d",stroke:"#f5b5a9","stroke-width":1.2})));
  svg.appendChild(g);
 }
 function makeGarland(){
  if(garland)return;
  const header=document.querySelector("header.site-header");if(!header)return;
  garland=document.createElement("div");garland.className="sc-xmas-garland";garland.setAttribute("aria-hidden","true");
  const svg=svgEl("svg",{viewBox:"0 0 1440 230",role:"presentation",focusable:"false","aria-hidden":"true"});
  // Doble cordón dorado con una caída central suave.
  svg.appendChild(svgEl("path",{d:"M0 30 C220 48 330 125 520 132 C700 142 740 142 920 132 C1110 125 1220 48 1440 30",fill:"none",stroke:"#49352f","stroke-width":7,"stroke-linecap":"round"}));
  svg.appendChild(svgEl("path",{d:"M0 27 C220 45 330 122 520 129 C700 139 740 139 920 129 C1110 122 1220 45 1440 27",fill:"none",stroke:"#d8b86e","stroke-width":2.5,"stroke-linecap":"round"}));
  // Ramas de abeto a ambos lados de cada tramo: agujas finas y densas.
  for(let x=8;x<1440;x+=17){
   const t=x/1440,y=30+112*Math.sin(Math.PI*t),direction=(Math.floor(x/17)%2?1:-1);
   const g=svgEl("g",{transform:`translate(${x} ${y}) rotate(${direction*10})`,fill:"none","stroke-linecap":"round"});
   for(let j=0;j<4;j++){
    const yy=(j-1.5)*3;
    g.appendChild(svgEl("path",{d:`M0 ${yy} l${-direction*(13+j%2*4)} ${-11-j%2*2} M0 ${yy} l${-direction*(17+j%2*3)} 1 M0 ${yy} l${-direction*(12+j%2*4)} ${12+j%2*2}`,stroke:j%2?"#3f8150":"#285b3c","stroke-width":2.8}));
   }
   svg.appendChild(g);
  }
  // Luces cálidas y pastel colgantes a lo largo de toda la guirnalda.
  const bulbs=["#ffd56b","#ef5968","#9ed7b0","#c6a3e6","#f3a8c6"];
  for(let i=0;i<29;i++){
   const x=22+i*49.8,t=x/1440,y=30+112*Math.sin(Math.PI*t),drop=15+(i%3)*3;
   svg.appendChild(svgEl("path",{d:`M${x} ${y} q${i%2?2:-2} 8 0 ${drop+8}`,stroke:"#384d39","stroke-width":2,fill:"none"}));
   const timing=`--delay:${-(i%9)*.39}s;--duration:${3.4+(i%6)*.47}s`;
   const halo=svgEl("circle",{cx:x,cy:y+drop+23,r:17,fill:bulbs[i%bulbs.length],opacity:.1,class:"sc-xmas-bulb-halo",style:timing});
   const haloAnim=svgEl("animate",{attributeName:"opacity",values:"0.06;0.19;0.09;0.28;0.12;0.06",keyTimes:"0;0.2;0.42;0.58;0.8;1",dur:`${2.7+(i%7)*.43}s`,begin:`-${(i%8)*.31}s`,repeatCount:"indefinite",calcMode:"spline",keySplines:".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"});
   halo.appendChild(haloAnim);svg.appendChild(halo);
   const b=svgEl("g",{class:"sc-xmas-garland-bulb",style:timing});
   // SVG SMIL anima la intensidad de la bombilla independientemente de CSS/GPU.
   b.appendChild(svgEl("animate",{attributeName:"opacity",values:".68;1;.76;.96;.7;1;.68",keyTimes:"0;.16;.34;.52;.7;.86;1",dur:`${2.9+(i%6)*.51}s`,begin:`-${(i%9)*.27}s`,repeatCount:"indefinite",calcMode:"spline",keySplines:".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"}));
   b.appendChild(svgEl("rect",{x:x-4,y:y+drop+4,width:8,height:5,rx:2,fill:"#526447"}));
   b.appendChild(svgEl("path",{d:`M${x} ${y+drop+8} C${x-12} ${y+drop+17} ${x-7} ${y+drop+34} ${x} ${y+drop+34} C${x+8} ${y+drop+34} ${x+12} ${y+drop+17} ${x} ${y+drop+8}Z`,fill:bulbs[i%bulbs.length],stroke:"#fff4d8","stroke-width":1.6}));
   b.appendChild(svgEl("ellipse",{cx:x-3,cy:y+drop+20,rx:2,ry:5,fill:"#fff",opacity:.65}));svg.appendChild(b);
  }
  // Bolas esmaltadas, corazones y campanas colgantes.
  for(let i=0;i<11;i++){
   const x=80+i*128,t=x/1440,y=30+112*Math.sin(Math.PI*t),len=35+(i%3)*8,cy=y+len;
   svg.appendChild(svgEl("path",{d:`M${x} ${y+4} v${len-3}`,stroke:"#a9824c","stroke-width":2,fill:"none"}));
   if(i%3===1){
    svg.appendChild(svgEl("path",{d:`M${x-10} ${cy-6} q10 -8 20 0 l-3 19 q-7 9 -14 0Z`,fill:"#e8c66f",stroke:"#9b713c","stroke-width":1.5}));
    svg.appendChild(svgEl("path",{d:`M${x-5} ${cy+1} q5 5 10 0`,stroke:"#fff1c8","stroke-width":2,fill:"none"}));
   }else{
    const c=i%2?"#d94c61":"#b89ad9";
    svg.appendChild(svgEl("circle",{cx:x,cy:cy+4,r:12,fill:c,stroke:"#fff0dc","stroke-width":2}));
    svg.appendChild(svgEl("path",{d:`M${x-5} ${cy+1} q3 -5 7 -1`,stroke:"#fff","stroke-width":2,fill:"none","stroke-linecap":"round"}));
    svg.appendChild(svgEl("rect",{x:x-4,y:cy-10,width:8,height:5,rx:1,fill:"#d4b36b"}));
   }
  }
  // Flores de pascua y acebo, inspiradas directamente en el logotipo.
  flower(svg,165,94,.95);holly(svg,340,104,.82);flower(svg,720,154,.72);holly(svg,1090,104,.82);flower(svg,1275,90,.95);
  // Lazos de cinta rosa y morada.
  for(const [x,y,c] of [[470,130,"#d98cae"],[960,130,"#a77acb"]]){
   const g=svgEl("g",{fill:"none",stroke:c,"stroke-width":7,"stroke-linecap":"round","stroke-linejoin":"round"});
   g.appendChild(svgEl("path",{d:`M${x} ${y} C${x-38} ${y-35} ${x-64} ${y-4} ${x} ${y+2} C${x+64} ${y-4} ${x+38} ${y-35} ${x} ${y} M${x} ${y+2} l-18 29 M${x} ${y+2} l19 29`}));
   g.appendChild(svgEl("circle",{cx:x,cy:y,r:7,fill:"#f4d7e6",stroke:c,"stroke-width":2}));svg.appendChild(g);
  }
  // Copos y destellos pequeños, distribuidos sin invadir el contenido.
  for(let i=0;i<25;i++){
   const x=25+i*57,y=12+(i%4)*8;
   svg.appendChild(svgEl("path",{d:`M${x} ${y-5}v10 M${x-4.3} ${y-2.5}l8.6 5 M${x-4.3} ${y+2.5}l8.6 -5`,stroke:"#fff7e8","stroke-width":1.8,"stroke-linecap":"round",opacity:.9}));
  }
  // En escritorio se repite el mismo adorno clásico de V82 en tres tramos
  // para cubrir todo el ancho sin aumentar su altura. En móvil se muestra uno.
  svg.classList.add("sc-xmas-garland-panel");
  garland.appendChild(svg);
  for(let i=1;i<3;i++){
   const panel=svg.cloneNode(true);
   panel.classList.add("sc-xmas-garland-panel");
   garland.appendChild(panel);
  }
  header.insertAdjacentElement("afterend",garland);
 }
 function removeGarland(){if(garland){garland.remove();garland=null;}}

 function decoratePages(){
  // Detalles estáticos y ligeros: no crean capas sobre los controles ni el contenido.
  document.querySelectorAll(".page-hero, .hero, .detail-layout").forEach(el=>{
   if(el.querySelector(":scope > .sc-xmas-page-sprig"))return;
   const sprig=document.createElement("span");
   sprig.className="sc-xmas-page-sprig";
   sprig.setAttribute("aria-hidden","true");
   sprig.innerHTML='<span class="sc-xmas-sprig-left">❧</span><span class="sc-xmas-sprig-right">❧</span>';
   el.appendChild(sprig);
  });
  document.querySelectorAll(".section-heading").forEach(el=>{
   if(el.querySelector(":scope > .sc-xmas-heading-flourish"))return;
   const flourish=document.createElement("span");
   flourish.className="sc-xmas-heading-flourish";
   flourish.setAttribute("aria-hidden","true");
   flourish.textContent="✦  ·  ❄  ·  ✦";
   el.insertBefore(flourish,el.firstChild);
  });
  const footer=document.querySelector(".site-footer");
  if(footer&&!footer.querySelector(":scope > .sc-xmas-footer-flourish")){
   const ornament=document.createElement("div");
   ornament.className="sc-xmas-footer-flourish";
   ornament.setAttribute("aria-hidden","true");
   ornament.textContent="✧  ❄  ✧  ❄  ✧";
   footer.insertBefore(ornament,footer.firstChild);
  }
 }
 function clearPageDecorations(){
  document.querySelectorAll(".sc-xmas-page-sprig,.sc-xmas-heading-flourish,.sc-xmas-footer-flourish").forEach(el=>el.remove());
 }

 // Copo SVG de seis brazos con ramificaciones. El movimiento se calcula
 // con un temporizador JS y cambios de top/left: no depende de CSS animations,
 // Canvas, WebGL, requestAnimationFrame ni de la aceleración por hardware.
 let snowTimer=null,lastSnowTime=0,flakes=[];
 function snowflakeSvg(){
  const s=svgEl("svg",{viewBox:"-24 -24 48 48",focusable:"false","aria-hidden":"true"});
  const g=svgEl("g",{fill:"none",stroke:"#fff","stroke-width":2.15,"stroke-linecap":"round","stroke-linejoin":"round"});
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,dx=Math.sin(a),dy=-Math.cos(a),px=Math.cos(a),py=Math.sin(a);
   const x=dx*19,y=dy*19,bx=dx*11,by=dy*11;
   g.appendChild(svgEl("path",{d:`M0 0 L${x} ${y} M${bx} ${by} l${-px*6-dx} ${-py*6-dy} M${bx} ${by} l${px*6-dx} ${py*6-dy}`}));
  }
  s.appendChild(g);s.appendChild(svgEl("circle",{cx:0,cy:0,r:2.1,fill:"#fff"}));return s;
 }
 function paintSnow(now){
  if(!snowLayer||document.hidden)return;
  const dt=Math.min(.35,Math.max(.016,(now-lastSnowTime)/1000));lastSnowTime=now;
  const width=Math.max(1,innerWidth);
  for(const f of flakes){
   f.y+=f.speed*dt;f.phase+=f.sway*dt;f.angle+=f.spin*dt;
   if(f.y>110){f.y=-rand(8,28);f.x=rand(-3,103);f.phase=rand(0,Math.PI*2);}
   const x=f.x+Math.sin(f.phase)*f.drift;
   f.el.style.top=f.y.toFixed(2)+"vh";
   f.el.style.left=(x/100*width).toFixed(1)+"px";
   f.el.style.transform=`rotate(${f.angle.toFixed(1)}deg)`;
  }
 }
 function startSnowClock(){
  if(snowTimer||document.hidden||!snowLayer)return;
  lastSnowTime=performance.now();
  snowTimer=window.setInterval(()=>paintSnow(performance.now()),50);
 }
 function stopSnowClock(){if(snowTimer){clearInterval(snowTimer);snowTimer=null;}}
 function makeSnow(){
  if(snowLayer)return;
  snowLayer=document.createElement("div");snowLayer.className="sc-xmas-snow-layer";snowLayer.setAttribute("aria-hidden","true");
  const count=innerWidth<600?14:24;
  for(let i=0;i<count;i++){
   const el=document.createElement("span");el.className="sc-xmas-flake";
   const size=rand(13,31),duration=rand(22,39);
   el.style.width=size+"px";el.style.height=size+"px";el.style.opacity=rand(.52,.92).toFixed(2);
   el.appendChild(snowflakeSvg());snowLayer.appendChild(el);
   flakes.push({el,x:rand(0,100),y:rand(-100,100),speed:100/duration,drift:rand(.4,2.4),phase:rand(0,Math.PI*2),sway:rand(.45,1.15),angle:rand(0,360),spin:rand(-24,24)});
  }
  document.body.appendChild(snowLayer);startSnowClock();
 }
 function removeSnow(){stopSnowClock();flakes=[];if(snowLayer){snowLayer.remove();snowLayer=null;}}
 function activate(value){
  value=!!value;if(value===enabled)return;enabled=value;document.documentElement.classList.toggle("sc-navidad",value);
  if(value){makeGarland();makeSnow();decoratePages();}else{removeGarland();removeSnow();clearPageDecorations();}
 }
 async function refresh(){
  if(document.hidden)return;
  try{const r=await fetch(DATA_URL+"?navidad="+Date.now(),{cache:"no-store"});if(!r.ok)return;const d=await r.json();activate(d.navidad===true);}
  catch(e){/* Se conserva el último estado conocido si no hay conexión. */}
 }
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stopSnowClock();else{startSnowClock();refresh();}});
 refresh();
 // Mantiene la cadencia existente: H4 publica datos y la web consulta cada 5 minutos.
 window.setInterval(refresh,300000);
})();
