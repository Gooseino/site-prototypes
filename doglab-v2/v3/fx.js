(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var c=document.createElement("canvas"); host.appendChild(c); var ctx=c.getContext("2d");
  var dots=[];
  function rebuild(){ c.width=innerWidth; c.height=innerHeight; c.style.cssText="width:100%;height:100%"; dots=[]; var gap=innerWidth<700?36:28; for(var y=gap;y<c.height;y+=gap) for(var x=gap;x<c.width;x+=gap) dots.push({x:x,y:y}); }
  rebuild(); addEventListener("resize", rebuild);
  function frame(){
    ctx.clearRect(0,0,c.width,c.height);
    var beyond=document.documentElement.classList.contains("beyond");
    dots.forEach(function(d){
      var ox=0,oy=0;
      if(P.on){ var dx=P.x-d.x, dy=P.y-d.y, dist=Math.hypot(dx,dy)||1; var pull=Math.max(0, 90-dist)/90; ox=dx/dist*pull*16; oy=dy/dist*pull*16; }
      ctx.fillStyle=beyond?"rgba(190,255,80,.45)":"rgba(60,120,160,.35)";
      ctx.beginPath(); ctx.arc(d.x+ox,d.y+oy,2.2,0,7); ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
