(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var c=document.createElement("canvas"); host.appendChild(c); var ctx=c.getContext("2d");
  function fit(){ c.width=innerWidth; c.height=innerHeight; c.style.cssText="width:100%;height:100%"; }
  fit(); addEventListener("resize", fit);
  var ripples=[];
  addEventListener("pointerdown", function(e){ ripples.push({x:e.clientX,y:e.clientY,r:8,a:0.45}); });
  var dots=[]; var gap=42;
  function grid(){ dots=[]; for(var y=30;y<innerHeight;y+=gap) for(var x=30;x<innerWidth;x+=gap) dots.push({x:x,y:y}); }
  grid(); addEventListener("resize", function(){ fit(); grid(); });
  function frame(){
    ctx.clearRect(0,0,c.width,c.height);
    dots.forEach(function(d){
      var ox=0,oy=0; if(P.on){ var dx=P.x-d.x, dy=P.y-d.y, dist=Math.hypot(dx,dy)||1; var m=Math.max(0,70-dist)/70; ox=dx/dist*m*10; oy=dy/dist*m*10; }
      ctx.fillStyle="rgba(36,95,134,.28)"; ctx.fillRect(d.x+ox, d.y+oy, 3, 3);
    });
    ripples=ripples.filter(function(r){ r.r+=3.2; r.a*=0.96; return r.a>0.03; });
    ripples.forEach(function(r){ ctx.beginPath(); ctx.arc(r.x,r.y,r.r,0,7); ctx.strokeStyle="rgba(36,95,134,"+r.a+")"; ctx.lineWidth=2; ctx.stroke(); });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
