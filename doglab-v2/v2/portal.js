(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  var layer=document.getElementById("portalLayer");
  layer.innerHTML='<svg id="svgPortal" viewBox="-110 -110 220 220" width="80vmin" height="80vmin"><defs><radialGradient id="lg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fffff0"/><stop offset="22%" stop-color="#d6ff55"/><stop offset="70%" stop-color="#2fbf30"/><stop offset="100%" stop-color="#0a4a16"/></radialGradient></defs><circle r="96" fill="#06210e"/><circle r="84" fill="url(#lg)"/><g id="arms"><path d="M0,0 C40,-10 70,-40 78,-70" fill="none" stroke="#083010" stroke-width="10" stroke-linecap="round"/><path d="M0,0 C-30,20 -60,30 -80,10" fill="none" stroke="#145018" stroke-width="8" stroke-linecap="round"/><path d="M0,0 C20,40 10,70 -20,82" fill="none" stroke="#0c4014" stroke-width="9" stroke-linecap="round"/><path d="M0,0 C-10,-40 20,-70 50,-60" fill="none" stroke="#1a7020" stroke-width="7" stroke-linecap="round"/></g><circle r="18" fill="#fffce8"/></svg>';
  var svg=document.getElementById("svgPortal");
  var arms=document.getElementById("arms");
  DoglabGate({ mode:"layer", onFrame:function(s){
    var sc=0.28+s.p*1.55;
    svg.style.transform="scale("+sc.toFixed(3)+")";
    arms.setAttribute("transform","rotate("+(s.spin*57).toFixed(1)+")");
  }});

})();
