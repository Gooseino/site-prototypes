(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  DoglabGate({
    onFrame: function(s){
      var ctx=s.ctx,w=s.w,h=s.h,p=s.p,spin=s.spin,clock=s.clock,mobile=s.mobile;
      if(!ctx||!ctx.fillRect) return;
      ctx.setTransform(s.dpr,0,0,s.dpr,0,0);
      ctx.clearRect(0,0,w,h);
      var grow=smooth(p);
      var minS=Math.min(w,h), maxS=Math.max(w,h);
      var outer=lerp(minS*0.16, maxS*0.7, grow);
      var inner=lerp(outer*0.28, outer*0.58, grow);
      var cx=w/2, cy=h/2;
      var steps=mobile?48:72;
      function disc(rad, wob){
        ctx.beginPath();
        for(var i=0;i<=steps;i++){
          var a=i/steps*Math.PI*2;
          var r=rad+Math.sin(a*5+clock*2.2)*wob+Math.sin(a*9-clock*3)*wob*0.4;
          var x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r*0.98;
          i?ctx.lineTo(x,y):ctx.moveTo(x,y);
        }
        ctx.closePath();
      }
      disc(outer, outer*0.04); ctx.fillStyle="#06210e"; ctx.fill();
      var g=ctx.createRadialGradient(cx,cy,inner*0.1,cx,cy,outer);
      g.addColorStop(0,"#fffff0"); g.addColorStop(.2,"#d8ff6a"); g.addColorStop(.5,"#3ad628"); g.addColorStop(1,"#0c5a18");
      disc(outer*0.9, outer*0.03); ctx.fillStyle=g; ctx.fill();
      var arms=mobile?3:4, turns=lerp(Math.PI*2.2, Math.PI*4.2, grow);
      for(var a=0;a<arms;a++){
        ctx.beginPath();
        for(var i=0;i<=40;i++){
          var t=i/40, ang=spin+a*(Math.PI*2/arms)+turns*t;
          var r=inner+(outer*0.86-inner)*t;
          var x=cx+Math.cos(ang)*r, y=cy+Math.sin(ang)*r;
          i?ctx.lineTo(x,y):ctx.moveTo(x,y);
        }
        ctx.strokeStyle=a%2?"rgba(8,70,16,.85)":"rgba(20,140,30,.7)";
        ctx.lineWidth=outer*(mobile?0.07:0.055); ctx.lineCap="round"; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx,cy,inner*0.55,0,Math.PI*2); ctx.fillStyle="rgba(255,255,240,.85)"; ctx.fill();
      disc(outer, outer*0.04); ctx.lineWidth=mobile?8:12; ctx.strokeStyle="#07160c"; ctx.stroke();
      disc(outer*0.93, outer*0.025); ctx.lineWidth=3; ctx.strokeStyle="rgba(236,255,170,.95)"; ctx.stroke();
      var n=mobile?8:14;
      for(var i=0;i<n;i++){
        var life=(clock*0.45+i*0.17)%1;
        var ang=spin*0.8+i*(Math.PI*2/n);
        var dist=outer*(1+life*0.22);
        ctx.fillStyle="rgba(190,255,70,"+(1-life)+")";
        ctx.beginPath();
        ctx.ellipse(cx+Math.cos(ang)*dist, cy+Math.sin(ang)*dist, 4*(1-life)+1, 8*(1-life)+2, ang, 0, Math.PI*2);
        ctx.fill();
      }
    }
  });

})();
