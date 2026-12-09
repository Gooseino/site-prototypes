(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  for(var i=0;i<4;i++){
    var el=document.createElement("div"); el.className="fx-item";
    el.style.cssText="right:10px;top:"+(100+i*90)+"px;width:28px;height:70px;border-radius:10px 10px 8px 8px;background:linear-gradient(#d8fff0,#7fd0ea);border:2px solid #2f6f8f;opacity:.8";
    el.innerHTML='<div style="height:16px;margin:6px;border-radius:6px;background:#2f6f8f"></div>';
    host.appendChild(el);
    (function(node){
      var dx=0,dy=0,hold=false,ox=0,oy=0;
      node.addEventListener("pointerdown", function(e){ hold=true; node.setPointerCapture(e.pointerId); ox=e.clientX-dx; oy=e.clientY-dy; });
      node.addEventListener("pointermove", function(e){ if(!hold) return; dx=e.clientX-ox; dy=e.clientY-oy; node.style.transform="translate("+dx+"px,"+dy+"px) rotate("+(dx*0.05)+"deg)"; });
      node.addEventListener("pointerup", function(){ hold=false; });
      node.addEventListener("pointercancel", function(){ hold=false; });
    })(el);
  }

})();
