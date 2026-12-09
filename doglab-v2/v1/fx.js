(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var c=document.createElement("canvas"); c.width=innerWidth; c.height=innerHeight; c.style.cssText="width:100%;height:100%";
  host.appendChild(c); var ctx=c.getContext("2d");
  var balls=[]; for(var i=0;i<18;i++) balls.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:10+Math.random()*18,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4});
  function resize(){ c.width=innerWidth; c.height=innerHeight; }
  addEventListener("resize", resize);
  function frame(){
    ctx.clearRect(0,0,c.width,c.height);
    var beyond=document.documentElement.classList.contains("beyond");
    balls.forEach(function(b){
      if(P.on){ var dx=b.x-P.x, dy=b.y-P.y, d=Math.hypot(dx,dy)||1; if(d<140){ b.vx+=dx/d*0.35; b.vy+=dy/d*0.35; } }
      b.vx*=0.98; b.vy*=0.98; b.x+=b.vx; b.y+=b.vy;
      if(b.x<0||b.x>c.width) b.vx*=-1; if(b.y<0||b.y>c.height) b.vy*=-1;
      b.x=Math.max(0,Math.min(c.width,b.x)); b.y=Math.max(0,Math.min(c.height,b.y));
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,7);
      ctx.fillStyle=beyond?"rgba(170,255,70,.22)":"rgba(70,150,190,.16)"; ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
