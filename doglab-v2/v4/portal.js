(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  DoglabGate({
    onFrame:function(s){
      var ctx=s.ctx,w=s.w,h=s.h,p=s.p,spin=s.spin; if(!ctx||!ctx.arc) return;
      ctx.setTransform(s.dpr,0,0,s.dpr,0,0); ctx.clearRect(0,0,w,h);
      var grow=smooth(p), minS=Math.min(w,h), maxS=Math.max(w,h);
      var outer=lerp(minS*0.18,maxS*0.66,grow), inner=outer*lerp(0.25,0.5,grow);
      var cx=w/2,cy=h/2, arms=3, count=s.mobile?70:140;
      ctx.beginPath(); ctx.arc(cx,cy,inner*0.45,0,7); ctx.fillStyle="rgba(255,255,230,.9)"; ctx.fill();
      for(var i=0;i<count;i++){
        var arm=i%arms, t=(i/count);
        var ang=spin*(1.2+arm*0.05)+arm*(Math.PI*2/arms)+t*Math.PI*5.5;
        var r=inner+(outer-inner)*Math.pow(t,0.85);
        var x=cx+Math.cos(ang)*r, y=cy+Math.sin(ang)*r;
        ctx.fillStyle=t<0.3?"#f4ffc8":"#39e030";
        ctx.globalAlpha=0.45+(1-t)*0.55;
        ctx.beginPath(); ctx.arc(x,y, lerp(5,1.4,t), 0, 7); ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.beginPath(); ctx.arc(cx,cy,outer,0,7); ctx.lineWidth=8; ctx.strokeStyle="#06210c"; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx,cy,outer*0.96,0,7); ctx.lineWidth=2; ctx.strokeStyle="#e9ffb0"; ctx.stroke();
    }
  });

})();
