(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var c=document.createElement("canvas"); host.appendChild(c); var ctx=c.getContext("2d");
  function fit(){ c.width=innerWidth; c.height=innerHeight; c.style.cssText="width:100%;height:100%"; }
  fit(); addEventListener("resize", fit);
  var n=innerWidth<700?28:50, ps=[];
  for(var i=0;i<n;i++) ps.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,vx:0,vy:0});
  function frame(){
    ctx.clearRect(0,0,c.width,c.height);
    ps.forEach(function(p){
      if(P.on){ var dx=P.x-p.x, dy=P.y-p.y, d=Math.hypot(dx,dy)||1; p.vx+=dx/d*0.25; p.vy+=dy/d*0.25; }
      p.vx*=0.96; p.vy*=0.96; p.x+=p.vx; p.y+=p.vy;
      if(p.x<0||p.x>c.width) p.vx*=-1; if(p.y<0||p.y>c.height) p.vy*=-1;
      ctx.fillStyle="rgba(14,110,138,.35)"; ctx.beginPath(); ctx.arc(p.x,p.y,3,0,7); ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
