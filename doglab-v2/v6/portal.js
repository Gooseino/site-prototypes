(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  DoglabGate({
    onFrame:function(s){
      var ctx=s.ctx,w=s.w,h=s.h,p=s.p; if(!ctx||!ctx.arc) return;
      ctx.setTransform(s.dpr,0,0,s.dpr,0,0); ctx.clearRect(0,0,w,h);
      var grow=smooth(p), R=lerp(Math.min(w,h)*0.12, Math.max(w,h)*0.42, grow);
      var cx=w/2, cy=h/2, n=s.mobile?10:16;
      ctx.beginPath(); ctx.arc(cx,cy,R*0.28,0,7); ctx.fillStyle="rgba(255,255,235,.92)"; ctx.fill();
      for(var i=0;i<n;i++){
        var a=s.spin*0.9+i*(Math.PI*2/n);
        var rad=R*(0.55+0.4*Math.sin(s.clock*1.5+i));
        var rr=(R*0.16)*(0.7+0.5*Math.sin(s.clock*2+i));
        var g=ctx.createRadialGradient(cx+Math.cos(a)*rad, cy+Math.sin(a)*rad, 1, cx+Math.cos(a)*rad, cy+Math.sin(a)*rad, rr);
        g.addColorStop(0,"rgba(230,255,160,.95)"); g.addColorStop(1,"rgba(20,140,30,0)");
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*rad, cy+Math.sin(a)*rad, rr, 0, 7); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.lineWidth=10; ctx.strokeStyle="#06210e"; ctx.stroke();
    }
  });

})();
