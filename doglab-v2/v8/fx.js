(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("width","0"); svg.setAttribute("height","0");
  svg.innerHTML='<filter id="goo8"><feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"/></filter>';
  host.appendChild(svg);
  var wrap=document.createElement("div"); wrap.style.cssText="position:absolute;inset:0;filter:url(#goo8)"; host.appendChild(wrap);
  var blobs=[];
  for(var i=0;i<4;i++){
    var el=document.createElement("div");
    el.style.cssText="position:absolute;width:70px;height:54px;border-radius:50%;background:#7dff45;opacity:.55;left:"+(i%2? "8%":"auto")+";right:"+(i%2?"auto":"8%")+";top:"+(18+i*16)+"%";
    wrap.appendChild(el);
    blobs.push({el:el,x:i%2?40:innerWidth-80,y:140+i*90,vx:0,vy:0});
  }
  function frame(){
    blobs.forEach(function(b){
      var tx=b.x, ty=b.y;
      if(P.on){ var dx=P.x-b.x, dy=P.y-b.y, d=Math.hypot(dx,dy)||1; if(d<220){ tx=b.x+dx*0.15; ty=b.y+dy*0.15; } }
      b.vx+=(tx-b.x)*0.04; b.vy+=(ty-b.y)*0.04; b.vx*=0.86; b.vy*=0.86; b.x+=b.vx; b.y+=b.vy;
      var m=70; b.x=Math.max(m, Math.min(innerWidth-m, b.x)); b.y=Math.max(m, Math.min(innerHeight-m, b.y));
      b.el.style.left=b.x+"px"; b.el.style.top=b.y+"px";
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
