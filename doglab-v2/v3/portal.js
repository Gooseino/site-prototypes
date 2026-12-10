(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  var layer=document.getElementById("portalLayer");
  layer.innerHTML='<div class="rings" aria-hidden="true"><b></b><b></b><b></b><b></b></div>';
  var css=document.createElement("style");
  css.textContent=".rings{width:calc(16vmin + var(--open)*78vmin);aspect-ratio:1;position:relative;filter:drop-shadow(0 0 12px rgba(80,255,40,.35))}.rings b{position:absolute;border-radius:50%;border:8px solid #07160c;background:conic-gradient(#f4ffc0,#7dff32,#0d6a1c,#d8ff55,#f4ffc0)}.rings b:nth-child(1){inset:0;animation:rsp 7s linear infinite}.rings b:nth-child(2){inset:16%;animation:rsp 5s linear infinite reverse}.rings b:nth-child(3){inset:32%;animation:rsp 3.5s linear infinite}.rings b:nth-child(4){inset:46%;background:#f7ffd8;border-width:4px}@keyframes rsp{to{transform:rotate(1turn)}}";
  document.head.appendChild(css);
  DoglabGate({ mode:"layer", onFrame:function(){} });

})();
