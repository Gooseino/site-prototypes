(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var bones=[];
  for(var i=0;i<6;i++){
    var el=document.createElement("div"); el.className="fx-item"; el.textContent="🦴";
    el.style.cssText="left:"+(20+i*50)+"px;top:"+(80+ (i%3)*40)+"px;font-size:28px;opacity:.7";
    host.appendChild(el);
    bones.push({el:el,x:40+i*60,y:100+(i%3)*50,vx:0,vy:0,hold:false});
    (function(b){
      b.el.addEventListener("pointerdown", function(e){ b.hold=true; b.el.setPointerCapture(e.pointerId); b.vx=0; b.vy=0; b._lx=e.clientX; b._ly=e.clientY; });
      b.el.addEventListener("pointermove", function(e){ if(!b.hold) return; b.vx=e.clientX-b._lx; b.vy=e.clientY-b._ly; b.x=e.clientX-14; b.y=e.clientY-14; b._lx=e.clientX; b._ly=e.clientY; });
      b.el.addEventListener("pointerup", function(){ b.hold=false; });
      b.el.addEventListener("pointercancel", function(){ b.hold=false; });
    })(bones[i]);
  }
  function frame(){
    bones.forEach(function(b){
      if(!b.hold){ b.vy+=0.15; b.x+=b.vx; b.y+=b.vy; b.vx*=0.99; b.vy*=0.99;
        if(b.x<0||b.x>innerWidth-28){ b.vx*=-0.7; b.x=Math.max(0,Math.min(innerWidth-28,b.x)); }
        if(b.y>innerHeight-40){ b.y=innerHeight-40; b.vy*=-0.55; }
        if(b.y<60){ b.y=60; b.vy*=-0.5; }
      }
      b.el.style.left=b.x+"px"; b.el.style.top=b.y+"px";
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
