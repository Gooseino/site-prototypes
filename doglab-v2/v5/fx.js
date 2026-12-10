(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var c=document.createElement("canvas"); host.appendChild(c); var ctx=c.getContext("2d");
  var stars=[];
  function fit(){ c.width=innerWidth; c.height=innerHeight; c.style.cssText="width:100%;height:100%"; stars=[]; var count=innerWidth<700?40:80; for(var i=0;i<count;i++) stars.push({x:Math.random(),y:Math.random(),s:Math.random()*1.4+0.4}); }
  fit(); addEventListener("resize", fit);
  function frame(){
    ctx.clearRect(0,0,c.width,c.height);
    stars.forEach(function(st){
      var x=st.x*c.width, y=st.y*c.height;
      if(P.on){ var dx=x-P.x, dy=y-P.y, d=Math.hypot(dx,dy)||1; var bend=Math.min(28, 1800/d); x+=dx/d*bend; y+=dy/d*bend; }
      ctx.fillStyle="rgba(40,80,120,.45)"; ctx.fillRect(x,y,st.s,st.s);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
