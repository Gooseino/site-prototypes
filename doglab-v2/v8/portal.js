(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  DoglabGate({
    onFrame:function(s){
      var ctx=s.ctx,w=s.w,h=s.h,p=s.p; if(!ctx||!ctx.moveTo) return;
      ctx.setTransform(s.dpr,0,0,s.dpr,0,0); ctx.clearRect(0,0,w,h);
      var grow=smooth(p), R=lerp(Math.min(w,h)*0.2, Math.max(w,h)*0.62, grow);
      var hole=R*lerp(0.15,0.72,grow), cx=w/2, cy=h/2, blades=8;
      var g=ctx.createRadialGradient(cx,cy,0,cx,cy,hole);
      g.addColorStop(0,"#fffde8"); g.addColorStop(1,"#3ad020");
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,hole,0,7); ctx.fill();
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(s.spin*0.25);
      for(var i=0;i<blades;i++){
        var a0=i/blades*Math.PI*2, a1=(i+0.82)/blades*Math.PI*2;
        ctx.beginPath();
        ctx.arc(0,0,R,a0,a1);
        ctx.arc(0,0,hole,a1,a0,true);
        ctx.closePath();
        ctx.fillStyle=i%2?"#0a3a12":"#145018";
        ctx.fill(); ctx.strokeStyle="#07160c"; ctx.lineWidth=3; ctx.stroke();
      }
      ctx.restore();
    }
  });

})();
