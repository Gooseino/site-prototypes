(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  var layer=document.getElementById("portalLayer");
  layer.innerHTML='<svg id="ell" viewBox="-100 -100 200 200" width="70vmin" height="70vmin"><ellipse id="e1" cx="0" cy="0" rx="78" ry="48" fill="none" stroke="#07160c" stroke-width="8"/><ellipse id="e2" cx="0" cy="0" rx="78" ry="48" fill="none" stroke="#d6ff4a" stroke-width="3"/><circle r="22" fill="#f7ffd2"/></svg>';
  DoglabGate({ mode:"layer", onFrame:function(s){
    var sc=0.3+s.p*1.7;
    var el=document.getElementById("ell");
    el.style.transform="scale("+sc.toFixed(3)+")";
    document.getElementById("e1").setAttribute("transform","rotate("+(s.spin*50).toFixed(1)+")");
    document.getElementById("e2").setAttribute("transform","rotate("+(-s.spin*70).toFixed(1)+")");
  }});

})();
