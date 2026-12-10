(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var paws=["M12 18c2 3 6 3 8 0","M4 10c0 2 2 3 3 1","M10 8c0 2 2 3 3 1","M16 8c0 2 2 3 3 1","M22 10c0 2 2 3 3 1"];
  for(var i=0;i<5;i++){
    var el=document.createElement("div"); el.className="fx-item";
    el.style.cssText="left:"+(12+i*8)+"px;top:"+(120+i*70)+"px;width:54px;height:54px;opacity:.55";
    el.innerHTML='<svg viewBox="0 0 32 28" width="54" height="54"><path fill="#3c7eb0" d="M6 16c0 4 4 8 10 8s10-4 10-8-4-6-10-6-10 2-10 6z"/><circle cx="8" cy="8" r="3" fill="#3c7eb0"/><circle cx="14" cy="5" r="3" fill="#3c7eb0"/><circle cx="20" cy="6" r="3" fill="#3c7eb0"/><circle cx="25" cy="10" r="2.6" fill="#3c7eb0"/></svg>';
    host.appendChild(el);
    (function(node, home){
      var dx=0,dy=0,hold=false,ox=0,oy=0;
      node.addEventListener("pointerdown", function(e){ hold=true; node.setPointerCapture(e.pointerId); ox=e.clientX-dx; oy=e.clientY-dy; });
      node.addEventListener("pointermove", function(e){ if(!hold) return; dx=e.clientX-ox; dy=e.clientY-oy; node.style.transform="translate("+dx+"px,"+dy+"px)"; });
      function release(){ hold=false; }
      node.addEventListener("pointerup", release);
      node.addEventListener("pointercancel", release);
      function spring(){ if(!hold){ dx*=0.86; dy*=0.86; node.style.transform="translate("+dx+"px,"+dy+"px)"; } requestAnimationFrame(spring); }
      spring();
    })(el);
  }

})();
