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
      var grow=smooth(p), R=lerp(Math.min(w,h)*0.14, Math.max(w,h)*0.48, grow);
      var cx=w/2,cy=h/2, n=s.mobile?24:48;
      ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.strokeStyle="#eaffb0"; ctx.lineWidth=3; ctx.setLineDash([6,10]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle="rgba(255,255,210,.9)"; ctx.lineWidth=2;
      for(var i=0;i<n;i++){
        var a=s.spin*2.2+i*(Math.PI*2/n);
        var len=8+ (i%5)*6 + grow*18;
        ctx.beginPath();
        ctx.moveTo(cx+Math.cos(a)*R, cy+Math.sin(a)*R);
        ctx.lineTo(cx+Math.cos(a)*(R+len), cy+Math.sin(a)*(R+len));
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx,cy,R*0.22,0,7); ctx.fillStyle="#fffde8"; ctx.fill();
    }
  });

})();
